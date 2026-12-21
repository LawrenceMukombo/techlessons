import React from 'react';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
  className?: string;
}

export const BrandLogo: React.FC<Props> = ({
  size = 'md',
  showWordmark = true,
  subtitle,
  className = '',
}) => {
  const iconDim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-base';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/icon-192.png"
        alt="DigiSpark logo"
        className={`${iconDim} shrink-0 rounded-xl object-cover shadow-md ring-1 ring-teal-900/15`}
      />
      {showWordmark && (
        <div className="leading-tight">
          <div className={`${titleSize} font-extrabold tracking-tight text-slate-900`}>
            Digi<span className="bg-gradient-to-r from-teal-700 via-emerald-600 to-indigo-700 bg-clip-text text-transparent">Spark</span>
          </div>
          {subtitle && (
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
