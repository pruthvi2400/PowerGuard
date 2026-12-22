import React, { useState } from 'react';

export interface TrendPoint {
  label: string;
  value: number;
  date?: string;
  tooltip?: string;
  subtext?: string;
}

interface TrendLineChartProps {
  data: TrendPoint[];
  title?: string;
  subtitle?: string;
  height?: number;
  color?: string;
  lineColor?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  targetLine?: number;
  targetLabel?: string;
  benchmark?: number;
  benchmarkLabel?: string;
  onPointClick?: (point: TrendPoint) => void;
  emptyMessage?: string;
}

export const TrendLineChart: React.FC<TrendLineChartProps> = ({
  data,
  title,
  subtitle,
  height = 180,
  color,
  lineColor = '#0284c7',
  valuePrefix = '',
  valueSuffix = '',
  targetLine,
  targetLabel,
  benchmark,
  benchmarkLabel,
  onPointClick,
  emptyMessage = 'No historical trend records'
}) => {
  const effectiveColor = color || lineColor;
  const effectiveTarget = targetLine !== undefined ? targetLine : benchmark;
  const effectiveTargetLabel = targetLabel || benchmarkLabel;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const svgWidth = 500;
  const svgHeight = height;
  const paddingTop = 20;
  const paddingBottom = 26;
  const paddingLeft = 10;
  const paddingRight = 10;
  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const values = data.map(d => d.value);
  if (targetLine !== undefined) values.push(targetLine);
  const minVal = Math.min(...values, 0);
  const maxVal = Math.max(...values, 1);
  const range = maxVal - minVal || 1;

  const formatVal = (v: number) => {
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(1)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(1)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  // Compute point coordinates
  const points = data.map((d, i) => {
    const x = paddingLeft + (i / Math.max(1, data.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - ((d.value - minVal) / range) * chartHeight;
    return { x, y, data: d };
  });

  // Construct SVG Path (polyline / smooth line)
  const linePath = points.reduce((acc, curr, idx) => {
    if (idx === 0) return `M ${curr.x} ${curr.y}`;
    return `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  // Construct Gradient Area Path
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  const targetY = effectiveTarget !== undefined
    ? paddingTop + chartHeight - ((effectiveTarget - minVal) / range) * chartHeight
    : null;

  const gradientId = `trend-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="space-y-2 w-full">
      {(title || subtitle) && (
        <div className="flex items-center justify-between">
          <div>
            {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
          </div>
          {effectiveTargetLabel && (
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
              <span className="w-3 border-b-2 border-dashed border-amber-500" />
              <span>{effectiveTargetLabel}</span>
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
              <stop offset="0%" stopColor={effectiveColor} stopOpacity="0.3" />
              <stop offset="100%" stopColor={effectiveColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.5, 1].map((pct, i) => {
            const y = paddingTop + chartHeight * (1 - pct);
            return (
              <line
                key={i}
                x1={paddingLeft}
                y1={y}
                x2={svgWidth - paddingRight}
                y2={y}
                stroke="currentColor"
                className="text-slate-100 dark:text-slate-800"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Target benchmark line if specified */}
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
                {effectiveTargetLabel || 'Target'}: {formatVal(effectiveTarget!)}
              </text>
            </g>
          )}

          {/* Gradient area under line */}
          <path d={areaPath} fill={`url(#${gradientId})`} />

          {/* The line itself */}
          <path
            d={linePath}
            fill="none"
            stroke={effectiveColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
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
                  r={isHovered ? 6 : 3.5}
                  fill={isHovered ? color : '#fff'}
                  stroke={color}
                  strokeWidth={2}
                  className="transition-all duration-150"
                />
                {/* X-axis label */}
                <text
                  x={pt.x}
                  y={svgHeight - 8}
                  textAnchor="middle"
                  fill="currentColor"
                  className={`text-[9px] ${isHovered ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}
                >
                  {pt.data.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip */}
        {hoveredIdx !== null && points[hoveredIdx] && (
          <div
            className="absolute z-10 pointer-events-none p-2 rounded-lg bg-slate-900 text-white text-[11px] font-mono shadow-xl border border-slate-700 animate-in fade-in"
            style={{
              left: `${Math.min(85, Math.max(10, (points[hoveredIdx].x / svgWidth) * 100))}%`,
              top: '5px',
              transform: 'translateX(-50%)'
            }}
          >
            <div className="font-bold text-sky-400">{points[hoveredIdx].data.label}</div>
            <div className="text-white font-bold">
              {formatVal(points[hoveredIdx].data.value)}
            </div>
            {points[hoveredIdx].data.date && (
              <div className="text-[10px] text-slate-400">{points[hoveredIdx].data.date}</div>
            )}
            {points[hoveredIdx].data.tooltip && (
              <div className="text-[10px] text-slate-300 font-sans mt-0.5">{points[hoveredIdx].data.tooltip}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
