import React, { useState, useEffect, useRef } from 'react';
import VoxelCanvas from './components/VoxelCanvas';

// Audio URL from the user provided code
const AUDIO_URL = 'https://ruoke12138.github.io/M5000048fYO949XLYM(1).mp3';

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Initialize Audio
    audioRef.current = new Audio(AUDIO_URL);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.6;

    // Mobile Check
    const checkMobile = () => {
        setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
        if(audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        window.removeEventListener('resize', checkMobile);
    }
  }, []);

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        setShowHint(false);
      }).catch(e => console.error("Audio play failed:", e));
    }
  };

  const handleGlobalClick = () => {
      // Auto-play on first interaction if not playing
      if (showHint && !isPlaying) {
          toggleMusic();
      }
  };

  return (
    <div 
      className="relative w-screen h-screen overflow-hidden" 
      onClick={handleGlobalClick}
    >
      {/* 3D Voxel Background */}
      <VoxelCanvas isMobile={isMobile} />

      {/* Music Control Button */}
      <button
        onClick={(e) => {
            e.stopPropagation();
            toggleMusic();
        }}
        className={`absolute top-5 right-5 z-50 w-12 h-12 flex items-center justify-center rounded-full 
          bg-white/10 border border-yellow-400/50 text-yellow-100 text-2xl transition-all duration-300
          hover:bg-white/20 active:scale-95 backdrop-blur-sm
          ${isPlaying ? 'animate-[spin_3s_linear_infinite] opacity-100' : 'opacity-60'}
        `}
      >
        {isPlaying ? '🎵' : '🔇'}
      </button>

      {/* Click Hint */}
      {showHint && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-4/5 text-center pointer-events-none animate-pulse">
            <div className="bg-black/40 backdrop-blur-md text-yellow-100 px-6 py-3 rounded-xl border border-white/10 shadow-lg">
               🎄 点击屏幕开启圣诞祝福 🎄
            </div>
        </div>
      )}

      {/* Text Overlay - Recreating the artistic text from the HTML */}
      <div 
        className={`
          absolute z-10 transition-all duration-700 pointer-events-none
          ${isMobile 
            ? 'top-[82%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full' 
            : 'top-1/2 left-[15%] -translate-y-1/2 text-left min-w-[300px]'
          }
        `}
      >
        {/* Animated Reveal Container */}
        <div className="animate-[slideIn_3s_ease-out_forwards] opacity-0">
            {/* English Text */}
            <div 
                className="text-[#fffae0] font-bold leading-tight"
                style={{
                    fontFamily: '"Brush Script MT", "Comic Sans MS", cursive',
                    fontSize: isMobile ? '2.8rem' : '4.5rem',
                    textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 140, 0, 0.6)'
                }}
            >
                Merry Christmas
            </div>
            
            {/* Chinese Text */}
            <div 
                className="text-[#fffae0] font-bold mt-2"
                style={{
                    fontFamily: '"KaiTi", "STKaiti", "SimSun", serif',
                    fontSize: isMobile ? '2.2rem' : '3.5rem',
                    textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 140, 0, 0.6)',
                    animationDelay: '0.5s'
                }}
            >
                出现
            </div>
        </div>
      </div>
      
      {/* Keyframe Styles for Animation defined in JSX just for this specific slideIn effect */}
      <style>{`
        @keyframes slideIn {
            0% { opacity: 0; transform: translateY(20px) scale(0.9); filter: blur(5px); }
            100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
      `}</style>
    </div>
  );
};

export default App;