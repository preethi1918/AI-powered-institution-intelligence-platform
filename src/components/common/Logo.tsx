import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true }) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  return (
    <div className="flex items-center gap-3">
      {/* Abstract connected node logo with deep blue & cyan gradients */}
      <div className={`${iconSizes[size]} relative flex items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-sky-400 p-0.5 shadow-md shadow-blue-500/20`}>
        <div className="w-full h-full bg-slate-900/10 rounded-[10px] flex items-center justify-center backdrop-blur-sm">
          <svg viewBox="0 0 32 32" fill="none" className="w-4/5 h-4/5 text-white">
            <path
              d="M16 4L4 10L16 16L28 10L16 4Z"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 12.5V20.5C8 23 11.5 25.5 16 25.5C20.5 25.5 24 23 24 20.5V12.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M28 10V21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* AI intelligence spark dot */}
            <circle cx="16" cy="16" r="2.5" fill="#38BDF8" className="animate-pulse" />
          </svg>
        </div>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span className={`font-bold tracking-tight bg-gradient-to-r from-sky-700 via-indigo-600 to-blue-900 bg-clip-text text-transparent ${textSizes[size]}`}>
            AI-IIP
          </span>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-500">
            Institutional Intelligence
          </span>
        </div>
      )}
    </div>
  );
};
