import React, { useState } from 'react';

export interface ScatterPoint {
  id?: string;
  x: number;
  y: number;
  label: string;
  category?: string;
  color?: string;
  subtext?: string;
}

export interface ScatterPlotProps {
  data: ScatterPoint[];
  title?: string;
  subtitle?: string;
  xLabel?: string;
  yLabel?: string;
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  onPointClick?: (point: ScatterPoint) => void;
  emptyMessage?: string;
}

export const ScatterPlot: React.FC<ScatterPlotProps> = ({
  data,
  title,
  subtitle,
  xLabel = 'X Metric',
  yLabel = 'Y Metric',
  height = 200,
  valuePrefix = '',
  valueSuffix = '',
  onPointClick,
  emptyMessage = 'No multidimensional scatter records'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const xVals = data.map(d => d.x);
  const yVals = data.map(d => d.y);

  const minX = Math.min(...xVals) * 0.9;
  const maxX = Math.max(...xVals) * 1.1 || 1;
  const minY = Math.min(...yVals) * 0.9;
  const maxY = Math.max(...yVals) * 1.1 || 1;

  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  const svgWidth = 520;
  const svgHeight = height;
  const paddingTop = 20;
  const paddingBottom = 32;
  const paddingLeft = 45;
  const paddingRight = 20;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const formatVal = (v: number) => {
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
    return Math.round(v).toString();
  };

  return (
    <div className="space-y-3 w-full">
      {(title || subtitle) && (
        <div className="flex items-center justify-between">
          <div>
            {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            {data.length} Observations
          </span>
        </div>
      )}

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible font-mono text-[10px]">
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
                <text x={paddingLeft - 6} y={y + 3} textAnchor="end" className="fill-slate-400 text-[9px]">
                  {formatVal(minY + rangeY * pct)}
                </text>
              </g>
            );
          })}

          {/* Scatter Points */}
          {data.map((pt, idx) => {
            const cx = paddingLeft + ((pt.x - minX) / rangeX) * chartWidth;
            const cy = paddingTop + chartHeight - ((pt.y - minY) / rangeY) * chartHeight;
            const isHovered = hoveredIdx === idx;
            const color = pt.color || '#0284c7';

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onPointClick && onPointClick(pt)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <>
                    <line x1={cx} y1={paddingTop} x2={cx} y2={paddingTop + chartHeight} stroke={color} strokeDasharray="2 2" strokeOpacity={0.5} />
                    <line x1={paddingLeft} y1={cy} x2={svgWidth - paddingRight} y2={cy} stroke={color} strokeDasharray="2 2" strokeOpacity={0.5} />
                  </>
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 8 : 5}
                  fill={color}
                  fillOpacity={isHovered ? 0.9 : 0.75}
                  stroke="#ffffff"
                  strokeWidth={2}
                  className="transition-all duration-150"
                />
              </g>
            );
          })}

          {/* X-Axis Label */}
          <text
            x={paddingLeft + chartWidth / 2}
            y={svgHeight - 4}
            textAnchor="middle"
            className="fill-slate-400 text-[10px] font-sans"
          >
            {xLabel}
          </text>
        </svg>

        {/* Callout */}
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div
            className="absolute z-20 pointer-events-none p-2 rounded-lg bg-slate-900 text-white text-xs font-mono shadow-xl border border-slate-700 -translate-x-1/2 -translate-y-full mb-3"
            style={{
              left: `${((paddingLeft + ((data[hoveredIdx].x - minX) / rangeX) * chartWidth) / svgWidth) * 100}%`,
              top: `${((paddingTop + chartHeight - ((data[hoveredIdx].y - minY) / rangeY) * chartHeight) / svgHeight) * 100}%`
            }}
          >
            <div className="font-bold text-[11px] text-sky-400">{data[hoveredIdx].label}</div>
            <div className="text-white text-xs mt-0.5">
              X: {data[hoveredIdx].x.toLocaleString('en-IN')} · Y: {valuePrefix}{data[hoveredIdx].y.toLocaleString('en-IN')}{valueSuffix}
            </div>
            {data[hoveredIdx].subtext && (
              <div className="text-[10px] text-slate-400 mt-0.5">{data[hoveredIdx].subtext}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
