import React, { useEffect, useRef } from 'react';
import { Particle, ParticleType, TreeSettings } from '../types';

interface VoxelCanvasProps {
  isMobile: boolean;
}

const VoxelCanvas: React.FC<VoxelCanvasProps> = ({ isMobile }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Settings derived from original code but adapted for React
  const settings: TreeSettings = {
    leafCount: isMobile ? 3500 : 9000,
    trunkCount: isMobile ? 150 : 300,
    snowCount: isMobile ? 200 : 600,
    rotationSpeed: 0.004,
    treeXOffset: isMobile ? 0 : 150,
    treeYOffset: isMobile ? 40 : 100,
    particleScale: isMobile ? 1.6 : 1.2, // Slightly larger for "Voxel" look
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: Particle[] = [];
    let animationFrameId: number;
    let angleY = 0;
    let time = 0;

    // Helper to generate HSLA color string
    const hsla = (h: number, s: number, l: number, a: number = 1) => `hsla(${h}, ${s}%, ${l}%, ${a})`;

    const initParticles = () => {
      particles = [];
      const treeHeight = isMobile ? 420 : 500;
      const treeTop = isMobile ? -240 : -280;
      const baseSize = settings.particleScale;

      // 1. Tree Leaves (Cone shape)
      const layers = 80;
      for (let i = 0; i < layers; i++) {
        const yRel = i / layers;
        const y = treeTop + yRel * treeHeight;
        // Cone shape logic
        const maxRadius = 10 + Math.pow(yRel, 1.1) * 200;
        const count = Math.floor(settings.leafCount / layers * 2 * yRel) + 10;

        const branchCount = 6 + Math.floor(Math.random() * 3);
        const twist = i * 0.3;

        for (let j = 0; j < count; j++) {
          const angleBase = (j / count) * Math.PI * 2;
          const wave = Math.sin(angleBase * branchCount + twist);
          const radiusPercent = 0.3 + 0.7 * Math.pow(Math.random(), 0.8);
          const r = maxRadius * radiusPercent * (0.8 + 0.2 * wave);
          
          const x = Math.cos(angleBase) * r;
          const z = Math.sin(angleBase) * r;

          // Randomize particle types based on position
          let type = ParticleType.LEAF;
          let color = '';
          let size = (Math.random() * 2 + 1.5) * baseSize; // Square blocks need to be slightly chunky
          let alpha = 0.9;

          if (Math.random() < 0.03 && radiusPercent > 0.9) {
            type = ParticleType.LIGHT;
            const isGold = Math.random() > 0.3;
            color = hsla(isGold ? 45 : Math.random() * 360, 100, 70);
            size *= 1.5;
          } else if (Math.random() < 0.02 && radiusPercent > 0.8) {
            type = ParticleType.ORNAMENT;
            // Red or Blue ornaments
            color = hsla(Math.random() > 0.5 ? 350 : 210, 80, 60);
            size *= 1.8;
          } else {
            // Voxel Green variations
            const hue = 120 + Math.random() * 20; 
            const sat = 50 + Math.random() * 30;
            const light = 15 + (Math.sqrt(x*x + z*z)/200) * 20 + Math.random() * 10;
            color = hsla(hue, sat, light);
          }

          particles.push({
            type, x, y: y + (Math.random() - 0.5) * 10, z,
            ox: x, oz: z, oy: y,
            color, size, alphaBase: alpha,
            blinkOffset: Math.random() * 100
          });
        }
      }

      // 2. Garlands (Swirls)
      const garlandLoops = 4;
      for (let i = 0; i < 400; i++) {
        const p = i / 400;
        const y = treeTop + p * treeHeight;
        const r = (10 + Math.pow(p, 1.1) * 200) + 5; // Slightly outside leaves
        const angle = p * Math.PI * 2 * garlandLoops;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        
        particles.push({
            type: ParticleType.GARLAND,
            x, y, z, ox: x, oz: z, oy: y,
            color: hsla(45, 90, 60), // Gold
            size: 3 * baseSize,
            alphaBase: 1,
            blinkOffset: 0
        });
      }

      // 3. Trunk (Cylinder)
      for (let i = 0; i < settings.trunkCount; i++) {
        const h = Math.random() * treeHeight;
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * 15; // Thicker trunk
        particles.push({
          type: ParticleType.TRUNK,
          x: Math.cos(angle) * r, 
          y: treeTop + h, 
          z: Math.sin(angle) * r,
          ox: Math.cos(angle) * r, oz: Math.sin(angle) * r, oy: treeTop + h,
          color: hsla(30, 40, 20), // Dark Brown
          size: (Math.random() * 2 + 3) * baseSize,
          alphaBase: 1,
          blinkOffset: 0
        });
      }

      // 4. Star (Top) - Draw a star shape using voxels
      const starPoints = 50;
      for(let i=0; i<starPoints; i++) {
        // Simple sphere of gold pixels at top
        const r = Math.random() * 25;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        
        particles.push({
            type: ParticleType.STAR,
            x: r * Math.sin(phi) * Math.cos(theta),
            y: r * Math.sin(phi) * Math.sin(theta) + treeTop - 25,
            z: r * Math.cos(phi),
            ox: 0, oz: 0, oy: 0, // Placeholder, calculated below
            color: hsla(50, 100, 70),
            size: (Math.random() * 3 + 2) * baseSize,
            alphaBase: 1,
            blinkOffset: Math.random() * 100
        });
        // Fix original coords for star
        const last = particles[particles.length -1];
        last.ox = last.x;
        last.oz = last.z;
      }

      // 5. The Cat (White Voxels at base)
      // Represented by a few white blocks clustered together
      const catBaseX = 120;
      const catBaseY = treeTop + treeHeight;
      const catBaseZ = 50;
      
      for(let i=0; i<60; i++) {
         const isHead = i < 20;
         const offsetX = (Math.random() - 0.5) * (isHead ? 20 : 50);
         const offsetY = (Math.random()) * (isHead ? 25 : 20) - (isHead ? 25 : 0);
         const offsetZ = (Math.random() - 0.5) * 30;
         
         particles.push({
             type: ParticleType.CAT,
             x: catBaseX + offsetX,
             y: catBaseY + offsetY,
             z: catBaseZ + offsetZ,
             ox: catBaseX + offsetX, oz: catBaseZ + offsetZ, oy: catBaseY + offsetY,
             color: hsla(0, 0, 95),
             size: (Math.random() * 3 + 2) * baseSize,
             alphaBase: 1,
             blinkOffset: 0
         });
      }

      // 6. Snow
      for (let i = 0; i < settings.snowCount; i++) {
        particles.push({
          type: ParticleType.SNOW,
          x: (Math.random() - 0.5) * width,
          y: (Math.random() - 0.5) * height,
          z: (Math.random() - 0.5) * 600,
          ox: 0, oz: 0, oy: 0,
          color: hsla(0, 0, 100),
          size: (Math.random() * 2 + 1) * baseSize,
          alphaBase: 0.8,
          blinkOffset: 0,
          vx: (Math.random() - 0.5) * 0.8,
          vy: Math.random() * 2.0 + 1.5
        });
      }
      
      // 7. Ground
      for (let i = 0; i < (isMobile ? 200 : 500); i++) {
          const angle = Math.random() * Math.PI * 2;
          const r = 50 + Math.random() * 400;
          particles.push({
              type: ParticleType.GROUND,
              x: Math.cos(angle) * r,
              y: treeTop + treeHeight + 15,
              z: Math.sin(angle) * r,
              ox: Math.cos(angle) * r, oz: Math.sin(angle) * r, oy: treeTop + treeHeight + 15,
              color: hsla(210, 20, 90),
              size: (Math.random() * 4 + 2) * baseSize,
              alphaBase: 0.4,
              blinkOffset: 0
          });
      }
    };

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      // We don't re-init particles on resize to avoid jumps, just update width/height refs
    };

    window.addEventListener('resize', resize);
    resize();
    initParticles();

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Background Gradient (Night Sky)
      const gradient = ctx.createRadialGradient(
        width / 2 + settings.treeXOffset, height / 2, 0,
        width / 2 + settings.treeXOffset, height / 2, 900
      );
      gradient.addColorStop(0, '#1b2735');
      gradient.addColorStop(0.6, '#090a0f');
      gradient.addColorStop(1, '#000000');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      angleY += settings.rotationSpeed;
      time += 16;

      // Update positions
      particles.forEach(p => {
        if (p.type === ParticleType.SNOW) {
           p.y += p.vy || 1;
           p.x += p.vx || 0;
           if (p.y > height / 2 + 350) {
             p.y = -height / 2 - 350;
             p.x = (Math.random() - 0.5) * width;
           }
        } else {
            // Rotation logic
            const cos = Math.cos(angleY);
            const sin = Math.sin(angleY);
            p.x = p.ox * cos - p.oz * sin;
            p.z = p.oz * cos + p.ox * sin;
        }
      });

      // Z-Buffer sort (Painters algorithm)
      // Optimization: Sort less frequently or use a rough bucket sort if perf drops, 
      // but native JS sort is usually fine for <10k particles
      particles.sort((a, b) => b.z - a.z);

      const fov = isMobile ? 350 : 400;

      // Draw loop
      particles.forEach(p => {
          const scale = fov / (fov + p.z + 500);
          if (scale < 0) return;

          const x2d = p.x * scale + width / 2 + settings.treeXOffset;
          const y2d = p.y * scale + height / 2 + settings.treeYOffset;
          const size = p.size * scale;

          let alpha = p.alphaBase;
          if (p.type === ParticleType.LIGHT) {
             alpha = 0.5 + 0.5 * Math.sin(time * 0.005 + p.blinkOffset);
          } else if (p.type === ParticleType.STAR) {
             alpha = 0.6 + 0.4 * Math.sin(time * 0.01 + p.blinkOffset);
          }

          ctx.fillStyle = p.color.replace(/,[^,]+\)/, `,${alpha})`);
          
          // VOXEL EFFECT: Draw Rectangles instead of Arcs
          // To make it look "pixel art", we don't anti-alias implicitly by using rects
          ctx.fillRect(x2d - size / 2, y2d - size / 2, size, size);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isMobile]); // Re-run if isMobile changes

  return <canvas ref={canvasRef} className="block absolute top-0 left-0 w-full h-full" />;
};

export default VoxelCanvas;