import React, { useState } from 'react';

export interface DonutSegment {
  id?: string;
  label: string;
  value: number;
  color: string;
  subtext?: string;
}

interface DonutChartProps {
  data: DonutSegment[];
  title?: string;
  subtitle?: string;
  size?: number;
  strokeWidth?: number;
  donutThickness?: number;
  centerLabel?: string;
  centerValue?: string | number;
  centerMetric?: string | number;
  valuePrefix?: string;
  valueSuffix?: string;
  onSliceClick?: (item: DonutSegment) => void;
  emptyMessage?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  title,
  subtitle,
  size = 180,
  strokeWidth,
  donutThickness = 26,
  centerLabel,
  centerValue,
  centerMetric,
  valuePrefix = '',
  valueSuffix = '',
  onSliceClick,
  emptyMessage = 'No distribution data'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const effectiveStrokeWidth = strokeWidth !== undefined ? strokeWidth : donutThickness;
  const effectiveCenterValue = centerValue !== undefined ? centerValue : centerMetric;

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  if (!data || data.length === 0 || total === 0) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const radius = (size - effectiveStrokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  const formatVal = (v: number) => {
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(1)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(1)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  const activeItem = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="space-y-3 w-full">
      {(title || subtitle) && (
        <div>
          {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
          {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        {/* SVG Donut */}
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="transform -rotate-90">
            {/* Background circle track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800"
              strokeWidth={effectiveStrokeWidth}
            />

            {/* Slices */}
            {data.map((item, idx) => {
              const percent = item.value / total;
              const strokeDasharray = `${percent * circumference} ${circumference}`;
              const strokeDashoffset = -accumulatedPercent * circumference;
              accumulatedPercent += percent;

              const isHovered = hoveredIdx === idx;

              return (
                <circle
                  key={idx}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth={isHovered ? effectiveStrokeWidth + 4 : effectiveStrokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-200 cursor-pointer"
                  opacity={hoveredIdx === null || isHovered ? 1 : 0.45}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => onSliceClick && onSliceClick(item)}
                />
              );
            })}
          </svg>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-2 font-mono">
            <span className="text-[10px] uppercase text-slate-400 block font-semibold truncate max-w-[100px]">
              {activeItem ? activeItem.label : centerLabel || 'Total'}
            </span>
            <span className="text-base font-extrabold text-slate-900 dark:text-slate-100 block">
              {activeItem ? formatVal(activeItem.value) : effectiveCenterValue || formatVal(total)}
            </span>
            {activeItem && (
              <span className="text-[10px] text-slate-500 font-bold">
                {((activeItem.value / total) * 100).toFixed(1)}%
              </span>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-1.5 w-full min-w-[160px] text-xs">
          {data.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            const pct = ((item.value / total) * 100).toFixed(1);

            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSliceClick && onSliceClick(item)}
                className={`flex items-center justify-between p-1.5 rounded-lg transition-all ${
                  onSliceClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60' : ''
                } ${isHovered ? 'bg-sky-50 dark:bg-sky-950/40 ring-1 ring-sky-500/20' : ''}`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className={`truncate text-xs ${isHovered ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}`}>
                    {item.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px] shrink-0 ml-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{formatVal(item.value)}</span>
                  <span className="text-slate-400 text-[10px]">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
