import React from 'react';

export interface ComparisonSegment {
  id?: string;
  label: string;
  value: number;
  color: string;
  tooltip?: string;
}

interface ComparisonBarProps {
  segments: ComparisonSegment[];
  title?: string;
  subtitle?: string;
  totalLabel?: string;
  totalValue?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  height?: number;
  showLegend?: boolean;
  onSegmentClick?: (segment: ComparisonSegment) => void;
}

export const ComparisonBar: React.FC<ComparisonBarProps> = ({
  segments,
  title,
  subtitle,
  totalLabel,
  totalValue,
  valuePrefix = '',
  valueSuffix = '',
  height = 14,
  showLegend = true,
  onSegmentClick
}) => {
  const sum = totalValue !== undefined ? totalValue : segments.reduce((acc, s) => acc + s.value, 0);

  const formatVal = (v: number) => {
    if (v >= 10000000) return `${valuePrefix}${(v / 10000000).toFixed(1)} Cr${valueSuffix}`;
    if (v >= 100000) return `${valuePrefix}${(v / 100000).toFixed(1)} L${valueSuffix}`;
    if (v >= 1000) return `${valuePrefix}${(v / 1000).toFixed(1)}k${valueSuffix}`;
    return `${valuePrefix}${v.toLocaleString('en-IN')}${valueSuffix}`;
  };

  if (!segments || segments.length === 0 || sum === 0) {
    return null;
  }

  return (
    <div className="space-y-2 w-full">
      {(title || subtitle) && (
        <div className="flex justify-between items-baseline">
          {title && <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">{title}</h4>}
          {subtitle && <span className="text-[11px] text-slate-400 font-mono">{subtitle}</span>}
        </div>
      )}

      {/* Segmented multi-color bar */}
      <div 
        className="w-full rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden shadow-2xs"
        style={{ height }}
      >
        {segments.map((seg, idx) => {
          const pct = Math.max(0, (seg.value / sum) * 100);
          if (pct === 0) return null;
          return (
            <div
              key={idx}
              title={`${seg.label}: ${formatVal(seg.value)} (${pct.toFixed(1)}%)`}
              onClick={() => onSegmentClick?.(seg)}
              style={{
                width: `${pct}%`,
                backgroundColor: seg.color
              }}
              className={`h-full transition-all duration-300 hover:opacity-90 relative group ${onSegmentClick ? 'cursor-pointer' : ''}`}
            />
          );
        })}
      </div>

      {/* Legend with percentages */}
      {showLegend && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-400 pt-1">
          {segments.map((seg, idx) => {
            const pct = ((seg.value / sum) * 100).toFixed(1);
            return (
              <div 
                key={idx} 
                onClick={() => onSegmentClick?.(seg)}
                className={`flex items-center gap-1.5 ${onSegmentClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-sans text-slate-700 dark:text-slate-300">{seg.label}:</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{formatVal(seg.value)}</span>
                <span className="text-slate-400 text-[10px]">({pct}%)</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
