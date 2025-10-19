"use client";

import { useEffect, useRef, useCallback } from "react";

// Tunables for authentic Matrix look
const FONT_SIZE = 18;
const CHAR_DENSITY = 0.95; // Increased from 0.8 to 0.95 for more coverage
const RAIN_SPEED = 8.0; // Much faster rain - increased from 3.0 to 8.0
const FADE_TRAIL = 0.05;

// Authentic Matrix characters - more variety like real Matrix
const CHARACTERS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+-=[]{}|;':\",./<>?~`";

interface Column {
  chars: string[];
  positions: number[];
  speeds: number[];
  lastUpdate: number;
  headIndex: number;
  isActive: boolean;
}

export default function GoldenMatrix() {
  const charsCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const columnsRef = useRef<Column[]>([]);
  const lastTimeRef = useRef<number>(0);

  const createGradient = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#ffd24d"); // Bright gold head
    gradient.addColorStop(0.1, "#ffbf1a"); // Slightly dimmer gold
    gradient.addColorStop(0.3, "#cb8b18"); // Medium gold
    gradient.addColorStop(0.6, "#a06c12"); // Darker gold
    gradient.addColorStop(1, "#8b5a00"); // Very dark gold tail
    return gradient;
  }, []);

  const createRadialVignette = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) / 2
    );
    gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
    gradient.addColorStop(0.7, "rgba(0, 0, 0, 0.3)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.8)");
    return gradient;
  }, []);

  const initColumns = useCallback((width: number, dpr: number) => {
    const charWidth = FONT_SIZE * dpr;
    const numColumns = Math.floor(width / charWidth);
    const columns: Column[] = [];

    for (let i = 0; i < numColumns; i++) {
      // Make columns longer to cover full screen
      const columnLength = Math.floor(Math.random() * 40) + 30;
      const chars: string[] = [];
      const positions: number[] = [];
      const speeds: number[] = [];

      // Initialize characters to start from 50% down the screen
      for (let j = 0; j < columnLength; j++) {
        chars.push(CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]);
        // Start from 50% down the screen instead of top
        positions.push((window.innerHeight * 0.5) - (j * FONT_SIZE * dpr));
        speeds.push((Math.random() * 0.2 + 0.9) * RAIN_SPEED * dpr); // Consistent speed
      }

      // Start head at different positions to avoid all starting at 0
      const randomHeadStart = Math.floor(Math.random() * columnLength * 0.3);

      columns.push({
        chars,
        positions,
        speeds,
        lastUpdate: 0,
        headIndex: randomHeadStart, // Start head at random position
        isActive: Math.random() < CHAR_DENSITY
      });
    }

    columnsRef.current = columns;
  }, []);

  // No longer needed since we're using video inside characters

  const drawCharacters = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, dpr: number, deltaTime: number) => {
    // Fade trail - very subtle for authentic Matrix look
    ctx.fillStyle = `rgba(0, 0, 0, ${FADE_TRAIL})`;
    ctx.fillRect(0, 0, width, height);

    // No more video drawing - just Matrix characters

    // Set Matrix font
    ctx.font = `${FONT_SIZE * dpr}px "Matrix", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    columnsRef.current.forEach((column, colIndex) => {
      if (!column.isActive) return;

      // Update head position (this is the key to Matrix effect)
      column.headIndex += deltaTime * 15; // How fast the head moves through the stream
      
      // Draw each character in the stream
      for (let charIndex = 0; charIndex < column.chars.length; charIndex++) {
        const x = colIndex * FONT_SIZE * dpr + (FONT_SIZE * dpr) / 2;
        const y = column.positions[charIndex];

        // Only draw if character is on screen
        if (y > -FONT_SIZE * dpr && y < height + FONT_SIZE * dpr) {
          // Calculate opacity and color based on position relative to head
          let opacity = 1;
          let color = "#ffd24d";

          if (charIndex === Math.floor(column.headIndex)) {
            // This is the head - bright white with glow
            color = "#ffffff";
            opacity = 1;
            ctx.shadowColor = "#ffd24d";
            ctx.shadowBlur = 20 * dpr;
          } else if (charIndex > column.headIndex) {
            // This is in the trail ABOVE the head - fade based on distance from head
            const distanceFromHead = charIndex - column.headIndex;
            opacity = Math.max(0.05, 1 - (distanceFromHead * 0.12));
            color = "#ffd24d";
            ctx.shadowBlur = 0;
          } else {
            // This is below the head - not visible yet (head hasn't reached here)
            opacity = 0;
            ctx.shadowBlur = 0;
          }

          if (opacity > 0) {
            // Draw the Matrix character
            ctx.globalAlpha = opacity;
            ctx.fillStyle = color;
            ctx.fillText(column.chars[charIndex], x, y);
            ctx.globalAlpha = 1;
          }
        }

        // Move character down
        column.positions[charIndex] += column.speeds[charIndex] * deltaTime;

        // Reset character when it goes off screen
        if (column.positions[charIndex] > height + FONT_SIZE * dpr) {
          // Reset to 50% down the screen
          column.positions[charIndex] = (height * 0.5) - (charIndex * FONT_SIZE * dpr);
          column.chars[charIndex] = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
        }
      }

      // Reset head when it reaches the end of the stream
      if (column.headIndex >= column.chars.length) {
        column.headIndex = 0;
        // Randomly restart column
        if (Math.random() < 0.01) {
          column.isActive = false;
        setTimeout(() => {
          column.isActive = true;
          column.headIndex = 0;
          // Reset all positions to start from 50% down the screen
          for (let i = 0; i < column.positions.length; i++) {
            column.positions[i] = (window.innerHeight * 0.5) - (i * FONT_SIZE * dpr);
          }
        }, Math.random() * 2000 + 500);
        }
      }
    });
  }, []);

  const drawSprites = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, dpr: number, deltaTime: number) => {
    // Clear canvas - we're not using separate sprites anymore since video is inside characters
    ctx.clearRect(0, 0, width, height);
  }, []);

  const animate = useCallback((currentTime: number) => {
    const deltaTime = (currentTime - lastTimeRef.current) / 1000;
    lastTimeRef.current = currentTime;

    const charsCanvas = charsCanvasRef.current;

    if (!charsCanvas) return;

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Set canvas size
    charsCanvas.width = width * dpr;
    charsCanvas.height = height * dpr;
    charsCanvas.style.width = `${width}px`;
    charsCanvas.style.height = `${height}px`;

    const charsCtx = charsCanvas.getContext("2d");

    if (!charsCtx) return;

    // Scale context for DPR
    charsCtx.scale(dpr, dpr);

    // Draw
    drawCharacters(charsCtx, width, height, dpr, deltaTime);

    animationRef.current = requestAnimationFrame(animate);
  }, [drawCharacters]);

  const handleResize = useCallback(() => {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    initColumns(width, dpr);
  }, [initColumns]);

  useEffect(() => {
    // No need to load video anymore - we're using WebP logo instead
    console.log("Matrix rain initialized with WebP logo");

    // Initialize
    handleResize();
    lastTimeRef.current = performance.now();
    animationRef.current = requestAnimationFrame(animate);

    // Add resize listener
    window.addEventListener("resize", handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener("resize", handleResize);
      
      // No video cleanup needed
    };
  }, [animate, handleResize]);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none select-none">
      <canvas
        ref={charsCanvasRef}
        className="absolute inset-0"
        style={{ imageRendering: "auto" }}
      />
    </div>
  );
}
