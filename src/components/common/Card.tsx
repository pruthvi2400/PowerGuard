import React from 'react';
import { InfoTooltip } from './Tooltip';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: React.ReactNode;
  action?: React.ReactNode;
  subtitle?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  infoTooltip?: string | React.ReactNode;
  infoTitle?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  action,
  subtitle,
  padding = 'md',
  infoTooltip,
  infoTitle,
  onClick
}) => {
  let pStyle = 'p-5';
  if (padding === 'none') pStyle = 'p-0';
  if (padding === 'sm') pStyle = 'p-3.5';
  if (padding === 'lg') pStyle = 'p-6';

  const isClickable = Boolean(onClick);

  return (
    <div 
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } } : undefined}
      className={`bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden transition-all ${
        isClickable 
          ? 'cursor-pointer hover:shadow-xs hover:border-sky-300 dark:hover:border-sky-700/80 focus:outline-none focus:ring-2 focus:ring-sky-500/20' 
          : ''
      } ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center">
              <span>{title}</span>
              {infoTooltip && (
                <InfoTooltip
                  content={infoTooltip}
                  title={infoTitle || (typeof title === 'string' ? title : undefined)}
                  size="xs"
                />
              )}
            </div>
            {subtitle && <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</div>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={pStyle}>{children}</div>
    </div>
  );
};
