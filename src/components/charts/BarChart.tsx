import React, { useState } from 'react';

export interface BarChartItem {
  id?: string;
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
  secondaryColor?: string;
  tooltip?: string;
  subtext?: string;
}

interface BarChartProps {
  data: BarChartItem[];
  title?: string;
  subtitle?: string;
  height?: number;
  horizontal?: boolean;
  orientation?: 'vertical' | 'horizontal';
  showLegend?: boolean;
  valuePrefix?: string;
  valueSuffix?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onBarClick?: (item: BarChartItem) => void;
  emptyMessage?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  title,
  subtitle,
  height = 200,
  horizontal = false,
  orientation,
  showLegend = true,
  valuePrefix = '',
  valueSuffix = '',
  primaryLabel = 'Primary',
  secondaryLabel = 'Secondary',
  onBarClick,
  emptyMessage = 'No data available to display'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const isHorizontal = horizontal || orientation === 'horizontal';

  if (!data || data.length === 0) {
    return (
      <div className="w-full flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const hasSecondary = data.some(d => d.secondaryValue !== undefined);

  // Calculate max value for scaling
  const maxValue = Math.max(
    ...data.map(d => Math.max(d.value, d.secondaryValue || 0)),
    1
  );

  const formatVal = (v: number) => {
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(1)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(1)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  if (isHorizontal) {
    return (
      <div className="space-y-3 w-full">
        {(title || subtitle) && (
          <div>
            {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
          </div>
        )}

        <div className="space-y-2.5">
          {data.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            const pct = Math.max(4, Math.min(100, (item.value / maxValue) * 100));
            const secPct = item.secondaryValue !== undefined ? Math.max(4, Math.min(100, (item.secondaryValue / maxValue) * 100)) : 0;
            const barColor = item.color || '#0284c7';

            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onBarClick && onBarClick(item)}
                className={`p-2 rounded-xl transition-all ${
                  onBarClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50' : ''
                } ${isHovered ? 'ring-1 ring-sky-500/20 bg-sky-50/30 dark:bg-sky-950/20' : ''}`}
              >
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[200px]" title={item.label}>
                    {item.label}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="font-bold text-slate-900 dark:text-slate-100">{formatVal(item.value)}</span>
                    {item.secondaryValue !== undefined && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">({formatVal(item.secondaryValue)})</span>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  {/* Primary bar */}
                  <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: barColor
                      }}
                    />
                  </div>

                  {/* Secondary bar if present */}
                  {item.secondaryValue !== undefined && (
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${secPct}%` }}
                      />
                    </div>
                  )}
                </div>

                {item.subtext && (
                  <span className="text-[10px] text-slate-400 block mt-0.5">{item.subtext}</span>
                )}
              </div>
            );
          })}
        </div>

        {hasSecondary && (
          <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-600" />
              <span>{primaryLabel}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              <span>{secondaryLabel}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Vertical Bar Chart
  const svgWidth = 500;
  const svgHeight = height;
  const paddingBottom = 28;
  const paddingTop = 20;
  const chartHeight = svgHeight - paddingBottom - paddingTop;
  const barWidth = Math.max(14, Math.min(36, (svgWidth / (data.length * (hasSecondary ? 2.5 : 1.8)))));
  const step = svgWidth / data.length;

  return (
    <div className="space-y-2 w-full">
      {(title || subtitle) && (
        <div className="flex items-center justify-between">
          <div>
            {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
            {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
          </div>
          {hasSecondary && (
            <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm bg-sky-600" />
                <span>{primaryLabel}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm bg-emerald-500" />
                <span>{secondaryLabel}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto overflow-visible font-mono text-[10px]"
        >
          {/* Subtle grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = paddingTop + chartHeight * (1 - pct);
            return (
              <g key={i}>
                <line
                  x1={0}
                  y1={y}
                  x2={svgWidth}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-100 dark:text-slate-800"
                  strokeDasharray="3 3"
                />
              </g>
            );
          })}

          {/* Bars */}
          {data.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            const xCenter = idx * step + step / 2;
            const barH = Math.max(4, (item.value / maxValue) * chartHeight);
            const y = paddingTop + chartHeight - barH;
            const color = item.color || '#0284c7';

            if (hasSecondary && item.secondaryValue !== undefined) {
              const secBarH = Math.max(4, (item.secondaryValue / maxValue) * chartHeight);
              const secY = paddingTop + chartHeight - secBarH;
              const halfW = barWidth * 0.8;

              return (
                <g
                  key={idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => onBarClick && onBarClick(item)}
                  className={onBarClick ? 'cursor-pointer' : ''}
                >
                  {/* Primary bar */}
                  <rect
                    x={xCenter - halfW}
                    y={y}
                    width={halfW * 0.9}
                    height={barH}
                    rx={3}
                    fill={color}
                    opacity={isHovered ? 1 : 0.85}
                    className="transition-all duration-200"
                  />
                  {/* Secondary bar */}
                  <rect
                    x={xCenter + halfW * 0.1}
                    y={secY}
                    width={halfW * 0.9}
                    height={secBarH}
                    rx={3}
                    fill={item.secondaryColor || '#10b981'}
                    opacity={isHovered ? 1 : 0.85}
                    className="transition-all duration-200"
                  />
                  {/* Label */}
                  <text
                    x={xCenter}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    fill="currentColor"
                    className={`text-[9px] ${isHovered ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}
                  >
                    {item.label.length > 9 ? item.label.slice(0, 8) + '…' : item.label}
                  </text>
                </g>
              );
            }

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onBarClick && onBarClick(item)}
                className={onBarClick ? 'cursor-pointer' : ''}
              >
                <rect
                  x={xCenter - barWidth / 2}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx={4}
                  fill={color}
                  opacity={isHovered ? 1 : 0.85}
                  className="transition-all duration-200"
                />
                <text
                  x={xCenter}
                  y={svgHeight - 8}
                  textAnchor="middle"
                  fill="currentColor"
                  className={`text-[9px] ${isHovered ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}
                >
                  {item.label.length > 9 ? item.label.slice(0, 8) + '…' : item.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Floating Tooltip */}
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div
            className="absolute z-10 pointer-events-none p-2 rounded-lg bg-slate-900 text-white text-[11px] font-mono shadow-xl border border-slate-700 animate-in fade-in"
            style={{
              left: `${Math.min(80, Math.max(10, ((hoveredIdx * step + step / 2) / svgWidth) * 100))}%`,
              top: '10px',
              transform: 'translateX(-50%)'
            }}
          >
            <div className="font-bold text-sky-400">{data[hoveredIdx].label}</div>
            <div>
              {primaryLabel}: <span className="font-bold text-white">{formatVal(data[hoveredIdx].value)}</span>
            </div>
            {data[hoveredIdx].secondaryValue !== undefined && (
              <div className="text-emerald-300">
                {secondaryLabel}: <span className="font-bold">{formatVal(data[hoveredIdx].secondaryValue!)}</span>
              </div>
            )}
            {data[hoveredIdx].tooltip && (
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">{data[hoveredIdx].tooltip}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
