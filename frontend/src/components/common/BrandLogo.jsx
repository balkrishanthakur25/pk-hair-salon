import React from 'react';
import royalLogo from '../../assets/pk-royal-logo.jpg';

const SIZE_MAP = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

export default function BrandLogo({
  size = 'md',
  showText = true,
  subtitle = false,
  variant = 'dark',
  className = '',
}) {
  const dim = SIZE_MAP[size] || SIZE_MAP.md;
  const titleColor = variant === 'light' ? 'text-[#07152E]' : 'text-white';
  const subColor = variant === 'light' ? 'text-[#9E7B1C]' : 'text-[#D4AF37]';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`${dim} shrink-0 overflow-hidden rounded-full border-2 border-[#D4AF37]/80 bg-[#050505] shadow-md`}
      >
        <img
          src={royalLogo}
          alt="PK HAIR SALON Royal Logo"
          className="h-full w-full object-contain"
        />
      </div>
      {showText && (
        <div className="leading-tight">
          <span className={`block text-sm font-extrabold tracking-wide uppercase sm:text-base ${titleColor}`}>
            PK HAIR SALON
          </span>
          {subtitle && (
            <span className={`block text-[10px] font-bold tracking-[0.2em] uppercase ${subColor}`}>
              Royal Luxury • Estd 2027
            </span>
          )}
        </div>
      )}
    </div>
  );
}
