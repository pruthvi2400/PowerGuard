import React from 'react';
import { TrendingUp, TrendingDown, Target, Activity } from 'lucide-react';

export interface KPICardVisualProps {
  title: string;
  subtitle?: string;
  value: number | string;
  previousValue?: number;
  target?: number;
  targetLabel?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  color?: string;
  statusBadge?: string;
  sparklineData?: number[];
  onClick?: () => void;
}

export const KPICardVisual: React.FC<KPICardVisualProps> = ({
  title,
  subtitle,
  value,
  previousValue,
  target,
  targetLabel = 'Target',
  valuePrefix = '',
  valueSuffix = '',
  color = '#0284c7',
  statusBadge,
  sparklineData = [65, 72, 68, 74, 82, 85, 90, 88, 94],
  onClick
}) => {
  const numVal = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.-]+/g, '')) || 0;

  const pctChange = previousValue !== undefined && previousValue !== 0
    ? ((numVal - previousValue) / previousValue) * 100
    : undefined;

  const isPositive = pctChange !== undefined ? pctChange >= 0 : true;

  const formatDisplay = (v: number | string) => {
    if (typeof v === 'string') return v;
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(2)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(2)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  // Sparkline SVG path
  const sparkMin = Math.min(...sparklineData);
  const sparkMax = Math.max(...sparklineData);
  const sparkRange = sparkMax - sparkMin || 1;
  const sparkWidth = 110;
  const sparkHeight = 36;

  const sparkPoints = sparklineData.map((d, i) => {
    const x = (i / Math.max(1, sparklineData.length - 1)) * sparkWidth;
    const y = sparkHeight - ((d - sparkMin) / sparkRange) * (sparkHeight - 6) - 3;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div
      onClick={onClick}
      className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-4 transition-all ${
        onClick ? 'cursor-pointer hover:border-sky-300 dark:hover:border-sky-700 hover:shadow-xs' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase font-bold text-slate-400 block tracking-wider">
            {title}
          </span>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        {statusBadge && (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800 shrink-0">
            {statusBadge}
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-4">
        <div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-slate-100 tracking-tight tabular-nums">
            {formatDisplay(value)}
          </div>

          <div className="flex items-center gap-2 mt-1.5 text-xs font-mono">
            {pctChange !== undefined && (
              <span className={`flex items-center gap-0.5 font-bold ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {isPositive ? '+' : ''}{pctChange.toFixed(1)}% MoM
              </span>
            )}
            {target !== undefined && (
              <span className="text-slate-400 flex items-center gap-1">
                <Target className="w-3 h-3 text-amber-500" />
                {targetLabel}: {formatDisplay(target)}
              </span>
            )}
          </div>
        </div>

        {/* Mini Sparkline */}
        <div className="shrink-0">
          <svg width={sparkWidth} height={sparkHeight} className="overflow-visible">
            <polyline
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={sparkPoints}
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
