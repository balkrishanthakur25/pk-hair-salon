import React from 'react';

/**
 * Lightweight slowly rotating glowing circular background for Login & Create Account pages.
 * Strictly non-interactive (pointer-events-none) and layered behind form content.
 */
export default function AuthCircularBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#07152E] via-[#0F2A5F] to-[#1E3A8A]"
    >
      {/* Large Rotating Electric Blue + White + Subtle Red Ring (Top-Left) */}
      <div className="pk-bg-circle-spin absolute -top-44 -left-44 h-[520px] w-[520px] rounded-full bg-[conic-gradient(from_0deg,rgba(255,255,255,0.22),rgba(37,99,235,0.45),rgba(56,189,248,0.35),rgba(239,68,68,0.22),rgba(255,255,255,0.22))] opacity-65 blur-2xl" />

      {/* Large Counter-Rotating Circular Glow (Bottom-Right) */}
      <div className="pk-bg-circle-spin-reverse absolute -right-40 -bottom-44 h-[540px] w-[540px] rounded-full bg-[conic-gradient(from_180deg,rgba(56,189,248,0.38),rgba(255,255,255,0.2),rgba(239,68,68,0.24),rgba(37,99,235,0.45),rgba(56,189,248,0.38))] opacity-60 blur-2xl" />

      {/* Subtle Crisp Orbital Ring */}
      <div className="pk-bg-circle-spin absolute top-1/2 left-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[radial-gradient(circle,rgba(255,255,255,0.1)_0%,rgba(37,99,235,0.08)_45%,transparent_72%)]" />
    </div>
  );
}
