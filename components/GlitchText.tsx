"use client";

import { useEffect, useState } from "react";

export default function GlitchText() {
  const [isGlitching, setIsGlitching] = useState(true);
  const [displayText, setDisplayText] = useState("");

  const originalText = "Infinite Gold Glitch";
  const CHARACTERS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz[](){}アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";

  useEffect(() => {
    let glitchInterval: NodeJS.Timeout;
    let pauseTimeout: NodeJS.Timeout;
    let cycleTimeout: NodeJS.Timeout;

    const startGlitching = () => {
      setIsGlitching(true);
      glitchInterval = setInterval(() => {
        let glitchedText = "";
        for (let i = 0; i < originalText.length; i++) {
          if (Math.random() < 0.4) {
            // 40% chance to show glitch character - use Matrix characters
            glitchedText += CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
          } else {
            // 60% chance to show correct character
            glitchedText += originalText[i];
          }
        }
        setDisplayText(glitchedText);
      }, 80); // Update every 80ms for glitching
    };

    const pauseGlitching = () => {
      clearInterval(glitchInterval);
      setDisplayText(originalText);
      setIsGlitching(false);
    };

    const startCycle = () => {
      startGlitching();
      // Pause after 1 second
      cycleTimeout = setTimeout(() => {
        pauseGlitching();
        // Start again after 3 seconds
        pauseTimeout = setTimeout(startCycle, 3000);
      }, 1000);
    };

    // Start the first cycle
    startCycle();

    return () => {
      clearInterval(glitchInterval);
      clearTimeout(pauseTimeout);
      clearTimeout(cycleTimeout);
    };
  }, []);

  return (
    <span 
      className="text-4xl md:text-6xl lg:text-7xl font-bold"
      style={{
        fontFamily: '"Matrix", monospace',
        background: isGlitching 
          ? 'linear-gradient(180deg, #ffd24d 0%, #ffbf1a 10%, #e6a800 30%, #cc9900 50%, #b38600 70%, #996600 90%, #7d5200 100%)'
          : 'linear-gradient(180deg, #ffd24d 0%, #ffbf1a 10%, #e6a800 30%, #cc9900 50%, #b38600 70%, #996600 90%, #7d5200 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        textShadow: isGlitching 
          ? '2px 0 #ffffff, -2px 0 #b8d4f0, 0 2px #ffd700, 0 -2px #e6e6fa, 1px 1px #ffed4e, -1px -1px #c0c0c0, 0 0 8px #ffd24d' 
          : '0 0 8px #ffd24d, 0 0 15px #ffd24d',
        filter: isGlitching ? 'blur(0.5px)' : 'blur(0px)',
        transition: 'all 0.3s ease'
      }}
    >
      {displayText}
    </span>
  );
}
