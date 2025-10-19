"use client";

import { useState } from "react";
import GoldenMatrix from "@/components/GoldenMatrix";
import GlitchText from "@/components/GlitchText";
import GoldenButton from "@/components/GoldenButton";
import Dashboard from "@/components/Dashboard";

export default function Home() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleEnter = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setShowDashboard(true);
      setIsTransitioning(false);
    }, 1000); // 1 second transition
  };

  const handleBack = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setShowDashboard(false);
      setIsTransitioning(false);
    }, 1000); // 1 second transition
  };

  if (showDashboard) {
    return (
      <div 
        className={`min-h-screen transition-all duration-1000 ${
          isTransitioning ? 'opacity-0 transform scale-95' : 'opacity-100 transform scale-100'
        }`}
      >
        <Dashboard onBack={handleBack} />
      </div>
    );
  }

  return (
    <main 
      className={`relative w-full h-screen overflow-hidden transition-all duration-1000 ${
        isTransitioning ? 'opacity-0 transform scale-105' : 'opacity-100 transform scale-100'
      }`}
    >
      <GoldenMatrix />
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-auto">
        <GlitchText />
      </div>
      <GoldenButton onClick={handleEnter} />
    </main>
  );
}
