import React, { useState } from 'react';

export interface StackedBarItem {
  id?: string;
  label: string;
  subtext?: string;
  segments: {
    name: string;
    value: number;
    color: string;
  }[];
}

export interface StackedBarChartProps {
  data: StackedBarItem[];
  title?: string;
  subtitle?: string;
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  onBarClick?: (item: StackedBarItem) => void;
  emptyMessage?: string;
}

export const StackedBarChart: React.FC<StackedBarChartProps> = ({
  data,
  title,
  subtitle,
  height = 200,
  valuePrefix = '',
  valueSuffix = '',
  onBarClick,
  emptyMessage = 'No comparative stacked records'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const totals = data.map(d => d.segments.reduce((acc, s) => acc + s.value, 0));
  const maxTotal = Math.max(...totals, 1);

  const formatVal = (v: number) => {
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(1)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(1)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  const svgWidth = 520;
  const svgHeight = height;
  const paddingTop = 20;
  const paddingBottom = 30;
  const paddingLeft = 45;
  const paddingRight = 20;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;
  const barWidth = Math.min(48, (chartWidth / data.length) * 0.6);

  return (
    <div className="space-y-3 w-full">
      {(title || subtitle) && (
        <div>
          {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
          {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
      )}

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible font-mono text-[10px]">
          {/* Y-Axis lines */}
          {[0, 0.5, 1].map((pct, i) => {
            const y = paddingTop + chartHeight * (1 - pct);
            return (
              <g key={i}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-100 dark:text-slate-800"
                  strokeDasharray="3 3"
                />
                <text x={paddingLeft - 6} y={y + 3} textAnchor="end" className="fill-slate-400 text-[9px]">
                  {formatVal(maxTotal * pct)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((item, idx) => {
            const total = totals[idx];
            const x = paddingLeft + (idx + 0.5) * (chartWidth / data.length) - barWidth / 2;
            const isHovered = hoveredIdx === idx;

            let currentY = paddingTop + chartHeight;

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onBarClick && onBarClick(item)}
                className="cursor-pointer"
              >
                {item.segments.map((seg, sIdx) => {
                  const segHeight = (seg.value / maxTotal) * chartHeight;
                  currentY -= segHeight;
                  return (
                    <rect
                      key={sIdx}
                      x={x}
                      y={currentY}
                      width={barWidth}
                      height={Math.max(1, segHeight)}
                      fill={seg.color}
                      opacity={isHovered ? 1 : 0.88}
                      rx={sIdx === item.segments.length - 1 ? 4 : 0}
                      className="transition-all duration-200"
                    />
                  );
                })}

                {/* X-axis label */}
                <text
                  x={x + barWidth / 2}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  className={`text-[9px] ${isHovered ? 'fill-sky-600 font-bold' : 'fill-slate-400'}`}
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover callout */}
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div
            className="absolute z-20 pointer-events-none p-2.5 rounded-lg bg-slate-900 text-white text-xs font-mono shadow-xl border border-slate-700 -translate-x-1/2 -translate-y-full mb-3"
            style={{
              left: `${((paddingLeft + (hoveredIdx + 0.5) * (chartWidth / data.length)) / svgWidth) * 100}%`,
              top: '40%'
            }}
          >
            <div className="font-bold text-[11px] text-sky-400">{data[hoveredIdx].label}</div>
            <div className="text-sm font-extrabold pb-1 border-b border-slate-800">
              Total: {formatVal(totals[hoveredIdx])}
            </div>
            <div className="space-y-0.5 pt-1 text-[10px]">
              {data[hoveredIdx].segments.map((s, i) => (
                <div key={i} className="flex justify-between gap-3 text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.name}
                  </span>
                  <span className="font-bold text-white">{formatVal(s.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
