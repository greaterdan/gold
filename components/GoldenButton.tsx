"use client";

interface GoldenButtonProps {
  onClick?: () => void;
}

export default function GoldenButton({ onClick }: GoldenButtonProps) {
  return (
    <button 
      onClick={onClick}
      className="absolute top-4 right-4 px-6 py-3 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 
                 text-black font-bold text-sm rounded-lg shadow-lg hover:shadow-xl 
                 transform hover:scale-105 transition-all duration-300 
                 border border-yellow-300 hover:border-yellow-200
                 pointer-events-auto z-50"
      style={{
        fontFamily: '"Matrix", monospace',
        textShadow: '0 0 5px rgba(255, 215, 0, 0.5)',
        boxShadow: '0 0 20px rgba(255, 215, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
      }}
    >
      ENTER
    </button>
  );
}
