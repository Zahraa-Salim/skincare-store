import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'dark' | 'light';
}

export function Logo({ className = '', variant = 'dark' }: LogoProps) {
  const isDark = variant === 'dark';

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width="28" height="32" viewBox="0 0 28 32" fill="none"
        className={`flex-shrink-0 ${isDark ? 'text-brand-rose' : 'text-white'}`}>
        <path
          d="M14 2C14 2 4 8 4 18C4 24.627 8.477 30 14 30C19.523 30 24 24.627 24 18C24 8 14 2 14 2Z"
          fill={isDark ? 'currentColor' : 'white'} opacity="0.9"
        />
        <path
          d="M14 30V18"
          stroke={isDark ? 'currentColor' : 'white'} strokeWidth="1.5" strokeLinecap="round"
        />
        <path
          d="M14 10C14 10 10 15 9 21"
          stroke="white" strokeWidth="1" strokeLinecap="round" opacity={isDark ? '0.6' : '0.4'}
        />
        <path
          d="M14 14C14 14 18 18 19 23"
          stroke="white" strokeWidth="1" strokeLinecap="round" opacity={isDark ? '0.4' : '0.3'}
        />
      </svg>
      <div className={`flex flex-col leading-none ${isDark ? 'text-brand-brown' : 'text-white'}`}>
        <span className="font-serif text-[18px] tracking-[0.12em] font-medium leading-tight">
          NATURALS
        </span>
        <span className={`font-sans text-[9px] tracking-[0.3em] uppercase font-light mt-0.5 ${isDark ? 'opacity-60 text-brand-taupe' : 'opacity-80 text-white'}`}>
          by earth
        </span>
      </div>
    </div>
  );
}
