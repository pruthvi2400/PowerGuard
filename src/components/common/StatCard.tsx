import React from 'react';
import { InfoTooltip } from './Tooltip';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  };
  accentColor?: 'blue' | 'teal' | 'emerald' | 'amber' | 'purple' | 'slate';
  progress?: number; // 0 to 100
  isEstimate?: boolean;
  estimateNote?: string;
  className?: string;
  infoTooltip?: string | React.ReactNode;
  infoTitle?: string;
  calculationDetails?: string;
  onViewCalculation?: () => void;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  unit,
  subtext,
  icon,
  trend,
  accentColor = 'blue',
  progress,
  isEstimate = false,
  estimateNote,
  className = '',
  infoTooltip,
  infoTitle,
  calculationDetails,
  onViewCalculation,
  onClick
}) => {
  let iconBg = 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400';
  let barColor = 'bg-sky-500';

  if (accentColor === 'teal') {
    iconBg = 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400';
    barColor = 'bg-teal-500';
  } else if (accentColor === 'emerald') {
    iconBg = 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400';
    barColor = 'bg-emerald-500';
  } else if (accentColor === 'amber') {
    iconBg = 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400';
    barColor = 'bg-amber-500';
  } else if (accentColor === 'purple') {
    iconBg = 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400';
    barColor = 'bg-purple-500';
  }

  const isClickable = Boolean(onClick);

  return (
    <div 
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } } : undefined}
      className={`p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs relative overflow-hidden transition-all ${
        isClickable 
          ? 'cursor-pointer hover:shadow-xs hover:border-sky-300 dark:hover:border-sky-700/80 hover:translate-y-[-1px] focus:outline-none focus:ring-2 focus:ring-sky-500/20' 
          : 'cursor-default'
      } ${className}`}
    >
      {isEstimate && (
        <div className="absolute top-2.5 right-2.5 text-[9px] tracking-wide font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          Analytical Estimate
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 min-w-0">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            {label}
          </span>
          {infoTooltip && (
            <InfoTooltip
              content={infoTooltip}
              title={infoTitle || label}
              calculationDetails={calculationDetails}
              onViewCalculation={onViewCalculation}
              size="xs"
            />
          )}
        </div>
        {icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono tabular-nums">
          {value}
        </span>
        {unit && <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{unit}</span>}
      </div>

      {progress !== undefined && (
        <div className="mt-2.5 w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${barColor}`} 
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} 
          />
        </div>
      )}

      {(subtext || trend || estimateNote) && (
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            {trend && (
              <span className={`font-mono font-semibold ${trend.isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {trend.value}
              </span>
            )}
            {subtext && <span className="truncate">{subtext}</span>}
          </div>
          {estimateNote && (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 italic shrink-0 ml-1 truncate">
              {estimateNote}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
