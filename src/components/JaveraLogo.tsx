import React from 'react';

interface JaveraLogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const JaveraLogo: React.FC<JaveraLogoProps> = ({
  variant = 'dark',
  showTagline = false,
  size = 'md',
}) => {
  const iconDim = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        {/* Outer soft droplet / Jakarta bay arc */}
        <path
          d="M20 4C11.716 4 5 10.716 5 19C5 27.284 11.716 34 20 34C28.284 34 35 27.284 35 19"
          stroke="url(#javeraArcBlue)"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.92"
        />
        {/* Left ocean blue leaf */}
        <path
          d="M19.5 32C12.5 30.5 8.5 24 9.5 16.5C15 17 19.2 21.5 19.5 32Z"
          fill="url(#javeraLeafBlue)"
        />
        {/* Center-right lush emerald green leaf */}
        <path
          d="M20 32.5C18.8 22.5 22.5 13 31 10.5C32.5 19.5 27.5 29.5 20 32.5Z"
          fill="url(#javeraLeafGreen)"
        />
        {/* Top bright accent sprout */}
        <path
          d="M19.5 19C17.2 14.5 17.8 9.2 21.5 6.5C23.8 10.5 22.8 15.8 19.5 19Z"
          fill="#22C55E"
        />
        <defs>
          <linearGradient id="javeraArcBlue" x1="5" y1="6" x2="35" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0EA5E9" />
            <stop offset="1" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id="javeraLeafBlue" x1="9" y1="16" x2="20" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="1" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="javeraLeafGreen" x1="20" y1="10" x2="31" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22C55E" />
            <stop offset="1" stopColor="#0F766E" />
          </linearGradient>
        </defs>
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-extrabold tracking-tight ${
            variant === 'light' ? 'text-white' : 'text-[#0B3B2E]'
          }`}
        >
          Javera
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wide mt-0.5 ${
              variant === 'light' ? 'text-emerald-200/90' : 'text-slate-500'
            }`}
          >
            Explore Jakarta, Explore More
          </span>
        )}
      </div>
    </div>
  );
};
