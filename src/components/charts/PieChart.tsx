import React, { useState } from 'react';

export interface PieSegment {
  id?: string;
  label: string;
  value: number;
  color: string;
  subtext?: string;
}

export interface PieChartProps {
  data: PieSegment[];
  title?: string;
  subtitle?: string;
  size?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  onSliceClick?: (item: PieSegment) => void;
  emptyMessage?: string;
}

export const PieChart: React.FC<PieChartProps> = ({
  data,
  title,
  subtitle,
  size = 200,
  valuePrefix = '',
  valueSuffix = '',
  onSliceClick,
  emptyMessage = 'No distribution data'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  if (!data || data.length === 0 || total === 0) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const formatVal = (v: number) => {
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(1)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(1)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  const center = size / 2;
  const radius = size * 0.44;

  let startAngle = 0;

  const slices = data.map((item, idx) => {
    const fraction = item.value / total;
    const angle = fraction * 2 * Math.PI;
    const endAngle = startAngle + angle;

    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);

    const largeArcFlag = angle > Math.PI ? 1 : 0;
    const pathData = fraction >= 0.999
      ? `M ${center} ${center - radius} A ${radius} ${radius} 0 1 0 ${center} ${center + radius} A ${radius} ${radius} 0 1 0 ${center} ${center - radius}`
      : `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

    const currentStart = startAngle;
    startAngle = endAngle;

    return {
      item,
      pathData,
      fraction,
      midAngle: currentStart + angle / 2,
      idx
    };
  });

  return (
    <div className="space-y-3 w-full">
      {(title || subtitle) && (
        <div>
          {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
          {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="overflow-visible">
            {slices.map(({ item, pathData, idx }) => {
              const isHovered = hoveredIdx === idx;
              return (
                <path
                  key={idx}
                  d={pathData}
                  fill={item.color}
                  stroke="#ffffff"
                  strokeWidth={2}
                  className="transition-transform duration-200 cursor-pointer hover:opacity-90"
                  style={{
                    transformOrigin: `${center}px ${center}px`,
                    transform: isHovered ? 'scale(1.04)' : 'scale(1)'
                  }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => onSliceClick && onSliceClick(item)}
                />
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-1.5 w-full min-w-[160px] text-xs font-mono">
          {data.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            const pct = ((item.value / total) * 100).toFixed(1);
            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSliceClick && onSliceClick(item)}
                className={`p-1.5 rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isHovered ? 'bg-slate-100 dark:bg-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="font-sans text-slate-700 dark:text-slate-300 truncate font-medium">
                    {item.label}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-bold text-slate-900 dark:text-slate-100">{formatVal(item.value)}</span>
                  <span className="text-slate-400 text-[10px] ml-1.5 font-bold">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
