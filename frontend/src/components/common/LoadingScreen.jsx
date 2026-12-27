import React from 'react';

export default function LoadingScreen({
  message = 'PREPARING YOUR EXPERIENCE',
  fullScreen = true,
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullScreen ? 'fixed inset-0 z-[100]' : 'relative min-h-[380px] w-full rounded-3xl'
      } flex flex-col items-center justify-center overflow-hidden bg-white/75 px-4 py-8 text-[#07152E] backdrop-blur-md`}
    >
      {/* Soft Champagne Gold & Blue Radial Glow on White Blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.22)_0%,rgba(37,99,235,0.1)_45%,rgba(255,255,255,0)_72%)]"
      />

      {/* Circular Globe + Dotted Orbit + Smoothly Rotating Golden Airplane (No Logo) */}
      <div className="relative z-10 h-52 w-52 sm:h-60 sm:w-60">
        <svg viewBox="0 0 280 280" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="pkGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4AF37" />
              <stop offset="50%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#07152E" />
            </linearGradient>
            <linearGradient id="pkPlaneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2C76B" />
              <stop offset="55%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9E7B1C" />
            </linearGradient>
            <filter id="pkGoldGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Soft Ring */}
          <circle
            cx="140"
            cy="140"
            r="128"
            fill="none"
            stroke="#07152E"
            strokeOpacity="0.12"
            strokeWidth="1.2"
          />

          {/* Dotted Circular Orbit */}
          <circle
            cx="140"
            cy="140"
            r="116"
            fill="none"
            stroke="#B45309"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="1.5 11"
            opacity="0.85"
          />

          {/* Subtle Golden Glowing Particles on Orbit */}
          {[35, 115, 205, 295].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const px = 140 + 116 * Math.cos(rad);
            const py = 140 + 116 * Math.sin(rad);
            return (
              <circle
                key={deg}
                cx={px}
                cy={py}
                r="2.8"
                fill="#D4AF37"
                filter="url(#pkGoldGlow)"
                opacity="0.9"
              />
            );
          })}

          {/* Centered Slowly Rotating Metallic Globe */}
          <g className="pk-animate-globe">
            <circle
              cx="140"
              cy="140"
              r="72"
              fill="#EFF6FF"
              fillOpacity="0.7"
              stroke="#07152E"
              strokeWidth="2.2"
            />
            <ellipse
              cx="140"
              cy="140"
              rx="34"
              ry="72"
              fill="none"
              stroke="#1D4ED8"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <ellipse
              cx="140"
              cy="140"
              rx="72"
              ry="28"
              fill="none"
              stroke="#1D4ED8"
              strokeOpacity="0.3"
              strokeWidth="1.2"
            />
            <line
              x1="68"
              y1="140"
              x2="212"
              y2="140"
              stroke="#1D4ED8"
              strokeOpacity="0.3"
              strokeWidth="1.2"
            />
            <line
              x1="140"
              y1="68"
              x2="140"
              y2="212"
              stroke="#1D4ED8"
              strokeOpacity="0.3"
              strokeWidth="1.2"
            />
            <path
              d="M96 114 C108 104, 122 108, 126 118 C130 128, 118 134, 122 146 C125 156, 114 170, 104 166 C96 162, 100 148, 94 138 C88 128, 88 120, 96 114 Z"
              fill="#D4AF37"
              fillOpacity="0.28"
              stroke="#B45309"
              strokeWidth="1.5"
            />
            <path
              d="M148 102 C164 98, 182 108, 184 122 C186 134, 174 142, 178 154 C180 164, 166 174, 156 166 C148 158, 154 144, 146 134 C140 126, 138 106, 148 102 Z"
              fill="#D4AF37"
              fillOpacity="0.28"
              stroke="#B45309"
              strokeWidth="1.5"
            />
          </g>

          {/* Continuously Orbiting Royal Gold Airplane (360°) */}
          <g className="pk-animate-orbit">
            <circle cx="122" cy="25" r="2.2" fill="#D4AF37" opacity="0.75" />
            <circle cx="113" cy="27" r="1.5" fill="#B45309" opacity="0.5" />
            <g transform="translate(140, 24)" filter="url(#pkGoldGlow)">
              <path
                d="M15 0 L3 -3.5 L-4 -13 L-8 -13 L-4 -3.2 L-11 -2.5 L-14 -7 L-17 -7 L-14.5 0 L-17 7 L-14 7 L-11 2.5 L-4 3.2 L-8 13 L-4 13 L3 3.5 Z"
                fill="url(#pkPlaneGrad)"
                stroke="#07152E"
                strokeWidth="0.9"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Loading Text */}
      <div className="relative z-10 mt-4 text-center">
        <h2 className="text-lg font-extrabold tracking-[0.26em] text-[#07152E] uppercase sm:text-xl">
          PK HAIR SALON
        </h2>
        <p className="mt-2 flex items-center justify-center gap-1 text-[11px] font-bold tracking-[0.22em] text-[#B45309] uppercase sm:text-xs">
          <span>{message}</span>
          <span className="inline-flex items-center gap-0.5 text-[#07152E]">
            <span className="pk-dot-1">.</span>
            <span className="pk-dot-2">.</span>
            <span className="pk-dot-3">.</span>
          </span>
        </p>
      </div>
    </div>
  );
}
