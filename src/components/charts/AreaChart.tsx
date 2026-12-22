import React, { useState } from 'react';

export interface AreaPoint {
  label: string;
  value: number;
  date?: string;
  tooltip?: string;
  subtext?: string;
}

export interface AreaChartProps {
  data: AreaPoint[];
  title?: string;
  subtitle?: string;
  height?: number;
  color?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  targetLine?: number;
  targetLabel?: string;
  onPointClick?: (point: AreaPoint) => void;
  emptyMessage?: string;
}

export const AreaChart: React.FC<AreaChartProps> = ({
  data,
  title,
  subtitle,
  height = 200,
  color = '#0284c7',
  valuePrefix = '',
  valueSuffix = '',
  targetLine,
  targetLabel,
  onPointClick,
  emptyMessage = 'No time-series area data'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const svgWidth = 520;
  const svgHeight = height;
  const paddingTop = 24;
  const paddingBottom = 28;
  const paddingLeft = 45;
  const paddingRight = 20;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const values = data.map(d => d.value);
  if (targetLine !== undefined) values.push(targetLine);

  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const minVal = Math.floor(rawMin * 0.96);
  const maxVal = Math.ceil(rawMax * 1.04);
  const range = maxVal - minVal || 1;

  const formatVal = (v: number) => {
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(1)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(1)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  const points = data.map((d, i) => {
    const x = paddingLeft + (i / Math.max(1, data.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - ((d.value - minVal) / range) * chartHeight;
    return { x, y, data: d };
  });

  const linePath = points.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1];
    const cpX1 = prev.x + (pt.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (pt.x - prev.x) / 2;
    const cpY2 = pt.y;
    return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  const targetY = targetLine !== undefined
    ? paddingTop + chartHeight - ((targetLine - minVal) / range) * chartHeight
    : null;

  const gradientId = `area-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="space-y-2 w-full">
      {(title || subtitle) && (
        <div className="flex items-center justify-between">
          <div>
            {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
          </div>
          {targetLabel && (
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
              <span className="w-3 border-b-2 border-dashed border-amber-500" />
              <span>{targetLabel}</span>
            </div>
          )}
        </div>
      )}

      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto overflow-visible font-mono text-[10px]"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.45" />
              <stop offset="70%" stopColor={color} stopOpacity="0.15" />
              <stop offset="100%" stopColor={color} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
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
                <text
                  x={paddingLeft - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[9px]"
                >
                  {formatVal(minVal + range * pct)}
                </text>
              </g>
            );
          })}

          {/* Target line */}
          {targetY !== null && (
            <g>
              <line
                x1={paddingLeft}
                y1={targetY}
                x2={svgWidth - paddingRight}
                y2={targetY}
                stroke="#f59e0b"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <text
                x={svgWidth - paddingRight}
                y={targetY - 4}
                textAnchor="end"
                fill="#f59e0b"
                className="text-[9px] font-bold"
              >
                {targetLabel || 'Target'}: {formatVal(targetLine!)}
              </text>
            </g>
          )}

          {/* Filled Area */}
          <path d={areaPath} fill={`url(#${gradientId})`} />

          {/* Outline Line */}
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points & Interactive Tooltips */}
          {points.map((pt, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onPointClick && onPointClick(pt.data)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <line
                    x1={pt.x}
                    y1={paddingTop}
                    x2={pt.x}
                    y2={paddingTop + chartHeight}
                    stroke="currentColor"
                    className="text-sky-400/60"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4}
                  fill="#ffffff"
                  stroke={color}
                  strokeWidth={2}
                  className="transition-all duration-150"
                />

                {/* X-axis label */}
                <text
                  x={pt.x}
                  y={svgHeight - 8}
                  textAnchor="middle"
                  className={`text-[9px] ${isHovered ? 'fill-sky-600 font-bold' : 'fill-slate-400'}`}
                >
                  {pt.data.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover callout box */}
        {hoveredIdx !== null && points[hoveredIdx] && (
          <div
            className="absolute z-20 pointer-events-none p-2 rounded-lg bg-slate-900 text-white text-xs font-mono shadow-xl border border-slate-700 -translate-x-1/2 -translate-y-full mb-2 transition-all"
            style={{
              left: `${(points[hoveredIdx].x / svgWidth) * 100}%`,
              top: `${(points[hoveredIdx].y / svgHeight) * 100}%`
            }}
          >
            <div className="font-bold text-[11px] text-sky-400">{points[hoveredIdx].data.label}</div>
            <div className="text-base font-extrabold">{formatVal(points[hoveredIdx].data.value)}</div>
            {points[hoveredIdx].data.subtext && (
              <div className="text-[10px] text-slate-400 mt-0.5">{points[hoveredIdx].data.subtext}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
