import React, { useMemo } from 'react';
import { 
  CustomWidgetConfig, 
  queryCustomChartData 
} from '../../services/customDashboardStorage';
import { TrendLineChart } from './TrendLineChart';
import { AreaChart } from './AreaChart';
import { BarChart } from './BarChart';
import { StackedBarChart } from './StackedBarChart';
import { PieChart } from './PieChart';
import { DonutChart } from './DonutChart';
import { ScatterPlot } from './ScatterPlot';
import { KPICardVisual } from './KPICardVisual';
import { DataTableVisual } from './DataTableVisual';
import { AlertCircle, HelpCircle } from 'lucide-react';

export interface UniversalChartRendererProps {
  config: CustomWidgetConfig;
  activeFilter?: { dimension: string; value: string } | null;
  height?: number;
  onFilterClick?: (category: string, value: any) => void;
  className?: string;
}

export const UniversalChartRenderer: React.FC<UniversalChartRendererProps> = ({
  config,
  activeFilter,
  height = 190,
  onFilterClick,
  className = ''
}) => {
  const queryResult = useMemo(() => {
    return queryCustomChartData(config, activeFilter);
  }, [config, activeFilter]);

  if (!queryResult.isValid) {
    return (
      <div className={`p-6 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 flex flex-col items-center justify-center text-center space-y-2 ${className}`}>
        <AlertCircle className="w-6 h-6 text-amber-500" />
        <div className="font-bold text-xs text-amber-900 dark:text-amber-200">
          Visual Configuration Notice
        </div>
        <p className="text-[11px] text-amber-700 dark:text-amber-300 max-w-sm">
          {queryResult.errorMessage || 'Unable to render chart with current field configuration.'}
        </p>
      </div>
    );
  }

  const { data, totalValue, averageValue } = queryResult;

  switch (config.chartType) {
    case 'line':
      return (
        <TrendLineChart
          title={config.title}
          subtitle={config.subtitle}
          data={data.map(d => ({
            label: d.label,
            value: d.value,
            date: d.date,
            subtext: d.subtext
          }))}
          height={height}
          lineColor={config.color || '#0284c7'}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          targetLine={config.targetBenchmark}
          targetLabel={config.targetBenchmarkLabel}
          onPointClick={(pt) => onFilterClick && onFilterClick(config.xAxisField, pt.label)}
        />
      );

    case 'area':
      return (
        <AreaChart
          title={config.title}
          subtitle={config.subtitle}
          data={data.map(d => ({
            label: d.label,
            value: d.value,
            date: d.date,
            subtext: d.subtext
          }))}
          height={height}
          color={config.color || '#0284c7'}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          targetLine={config.targetBenchmark}
          targetLabel={config.targetBenchmarkLabel}
          onPointClick={(pt) => onFilterClick && onFilterClick(config.xAxisField, pt.label)}
        />
      );

    case 'bar':
      return (
        <BarChart
          title={config.title}
          subtitle={config.subtitle}
          data={data.map(d => ({
            id: d.id,
            label: d.label,
            value: d.value,
            secondaryValue: d.secondaryValue,
            color: config.color || d.color,
            secondaryColor: config.secondaryColor || d.secondaryColor,
            subtext: d.subtext
          }))}
          height={height}
          horizontal={false}
          showLegend={config.showLegend}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          onBarClick={(item) => onFilterClick && onFilterClick(config.xAxisField, item.label)}
        />
      );

    case 'horizontal_bar':
      return (
        <BarChart
          title={config.title}
          subtitle={config.subtitle}
          data={data.map(d => ({
            id: d.id,
            label: d.label,
            value: d.value,
            secondaryValue: d.secondaryValue,
            color: config.color || d.color,
            secondaryColor: config.secondaryColor || d.secondaryColor,
            subtext: d.subtext
          }))}
          height={height}
          horizontal={true}
          showLegend={config.showLegend}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          onBarClick={(item) => onFilterClick && onFilterClick(config.xAxisField, item.label)}
        />
      );

    case 'stacked_bar':
      return (
        <StackedBarChart
          title={config.title}
          subtitle={config.subtitle}
          data={data.map(d => ({
            id: d.id,
            label: d.label,
            subtext: d.subtext,
            segments: [
              { name: 'Primary Metric', value: d.value, color: config.color || '#0284c7' },
              { name: 'Secondary / Overhead', value: d.secondaryValue || (d.value * 0.25), color: config.secondaryColor || '#0d9488' }
            ]
          }))}
          height={height}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          onBarClick={(item) => onFilterClick && onFilterClick(config.xAxisField, item.label)}
        />
      );

    case 'pie':
      return (
        <PieChart
          title={config.title}
          subtitle={config.subtitle}
          data={data.map(d => ({
            id: d.id,
            label: d.label,
            value: d.value,
            color: d.color || '#0284c7',
            subtext: d.subtext
          }))}
          size={180}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          onSliceClick={(item) => onFilterClick && onFilterClick(config.xAxisField, item.label)}
        />
      );

    case 'doughnut':
      return (
        <DonutChart
          title={config.title}
          subtitle={config.subtitle}
          data={data.map(d => ({
            id: d.id,
            label: d.label,
            value: d.value,
            color: d.color || '#0284c7',
            subtext: d.subtext
          }))}
          size={180}
          donutThickness={24}
          centerLabel={config.title?.split(' ')[0] || 'Total'}
          centerMetric={queryResult.formattedTotal}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          onSliceClick={(item) => onFilterClick && onFilterClick(config.xAxisField, item.label)}
        />
      );

    case 'scatter':
      return (
        <ScatterPlot
          title={config.title}
          subtitle={config.subtitle}
          data={data.map((d, i) => ({
            id: d.id,
            x: i * 15 + 10,
            y: d.value,
            label: d.label,
            color: d.color || '#0284c7',
            subtext: d.subtext
          }))}
          xLabel={config.xAxisField}
          yLabel={config.yAxisField}
          height={height}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          onPointClick={(pt) => onFilterClick && onFilterClick(config.xAxisField, pt.label)}
        />
      );

    case 'kpi_card':
      return (
        <KPICardVisual
          title={config.title}
          subtitle={config.subtitle}
          value={config.aggregation === 'avg' ? averageValue : totalValue}
          target={config.targetBenchmark}
          targetLabel={config.targetBenchmarkLabel}
          valuePrefix={config.valuePrefix}
          valueSuffix={config.valueSuffix}
          color={config.color || '#0284c7'}
          statusBadge={config.aggregation.toUpperCase()}
          sparklineData={data.map(d => d.value).slice(0, 10)}
        />
      );

    case 'data_table':
      return (
        <DataTableVisual
          title={config.title}
          subtitle={config.subtitle}
          rows={data.map(d => ({
            Category: d.label,
            Value: d.value,
            Secondary: d.secondaryValue ?? '—',
            SampleDate: d.date ?? '—'
          }))}
          pageSize={5}
        />
      );

    default:
      return (
        <div className="p-4 text-xs text-slate-400">
          Unsupported visual type: {config.chartType}
        </div>
      );
  }
};
