import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  TrendingUp, 
  BarChart3, 
  PieChart as PieIcon, 
  Layers, 
  DollarSign, 
  Zap, 
  Factory, 
  Cpu, 
  ShieldCheck, 
  Users, 
  Activity, 
  Sliders, 
  Table, 
  FileText,
  AlertCircle,
  HelpCircle,
  Eye,
  Settings2,
  CheckCircle2
} from 'lucide-react';
import { 
  CustomWidgetConfig, 
  ChartType, 
  DataSourceId, 
  AggregationType, 
  DATASET_REGISTRY, 
  queryCustomChartData 
} from '../../services/customDashboardStorage';
import { UniversalChartRenderer } from '../charts/UniversalChartRenderer';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export interface CustomChartBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveWidget: (widget: CustomWidgetConfig) => void;
  initialConfig?: CustomWidgetConfig | null;
}

const CHART_TYPES_CATALOG: Array<{
  id: ChartType;
  label: string;
  description: string;
  icon: any;
  suitableFor: string;
}> = [
  { id: 'line', label: 'Line Chart', description: 'Continuous time-series trend over days or months', icon: TrendingUp, suitableFor: 'Time trends, reliability %' },
  { id: 'area', label: 'Area Chart', description: 'Filled gradient trend showing cumulative volume', icon: Activity, suitableFor: 'Cumulative downtime, load' },
  { id: 'bar', label: 'Bar Chart (Vertical)', description: 'Discrete column comparison across categories', icon: BarChart3, suitableFor: 'Facilities, cost centers' },
  { id: 'horizontal_bar', label: 'Horizontal Bar', description: 'Ranked list with easy-to-read long labels', icon: Sliders, suitableFor: 'Rankings, machines, facilities' },
  { id: 'stacked_bar', label: 'Stacked Bar', description: 'Shows primary and secondary component composition', icon: Layers, suitableFor: 'Loss vs recovery, labour vs fuel' },
  { id: 'doughnut', label: 'Doughnut Chart', description: 'Ring visualization with total center metric', icon: PieIcon, suitableFor: 'Root causes, status shares' },
  { id: 'pie', label: 'Pie Chart', description: 'Full circular proportional breakdown', icon: PieIcon, suitableFor: 'Typology distribution' },
  { id: 'scatter', label: 'Scatter Plot', description: 'Bivariate correlation between two metrics', icon: Sliders, suitableFor: 'Duration vs economic damage' },
  { id: 'kpi_card', label: 'KPI Card', description: 'Single high-impact metric with trend indicator', icon: Sparkles, suitableFor: 'Key totals, averages' },
  { id: 'data_table', label: 'Data Table', description: 'Structured tabular rows with sortable columns', icon: Table, suitableFor: 'Detailed audits, ledgers' }
];

export const CustomChartBuilderModal: React.FC<CustomChartBuilderModalProps> = ({
  isOpen,
  onClose,
  onSaveWidget,
  initialConfig
}) => {
  const [step, setStep] = useState<number>(1);

  // Form State
  const [dataSource, setDataSource] = useState<DataSourceId>('outages');
  const [chartType, setChartType] = useState<ChartType>('line');
  const [xAxisField, setXAxisField] = useState<string>('outageType');
  const [yAxisField, setYAxisField] = useState<string>('durationMinutes');
  const [seriesField, setSeriesField] = useState<string>('');
  const [aggregation, setAggregation] = useState<AggregationType>('sum');
  const [dateRange, setDateRange] = useState<'all' | '30d' | '90d' | '1y'>('all');
  const [sortBy, setSortBy] = useState<'value_desc' | 'value_asc' | 'label_asc' | 'label_desc'>('value_desc');
  const [width, setWidth] = useState<'half' | 'full'>('half');
  const [title, setTitle] = useState<string>('Custom Outage Analytics Visual');
  const [subtitle, setSubtitle] = useState<string>('');
  const [showLegend, setShowLegend] = useState<boolean>(true);
  const [valuePrefix, setValuePrefix] = useState<string>('');
  const [valueSuffix, setValueSuffix] = useState<string>('');
  const [targetBenchmark, setTargetBenchmark] = useState<string>('');
  const [targetBenchmarkLabel, setTargetBenchmarkLabel] = useState<string>('');
  const [color, setColor] = useState<string>('#0284c7');

  // Initialize or reset form when modal opens
  useEffect(() => {
    if (initialConfig) {
      setDataSource(initialConfig.dataSource);
      setChartType(initialConfig.chartType);
      setXAxisField(initialConfig.xAxisField);
      setYAxisField(initialConfig.yAxisField);
      setSeriesField(initialConfig.seriesField || '');
      setAggregation(initialConfig.aggregation);
      setDateRange(initialConfig.dateRange || 'all');
      setSortBy(initialConfig.sortBy || 'value_desc');
      setWidth(initialConfig.width);
      setTitle(initialConfig.title);
      setSubtitle(initialConfig.subtitle || '');
      setShowLegend(initialConfig.showLegend ?? true);
      setValuePrefix(initialConfig.valuePrefix || '');
      setValueSuffix(initialConfig.valueSuffix || '');
      setTargetBenchmark(initialConfig.targetBenchmark ? String(initialConfig.targetBenchmark) : '');
      setTargetBenchmarkLabel(initialConfig.targetBenchmarkLabel || '');
      setColor(initialConfig.color || '#0284c7');
      setStep(3); // Go straight to config for editing
    } else {
      setStep(1);
      setDataSource('outages');
      setChartType('line');
      setXAxisField('outageType');
      setYAxisField('durationMinutes');
      setSeriesField('');
      setAggregation('sum');
      setDateRange('all');
      setSortBy('value_desc');
      setWidth('half');
      setTitle('Outage Interruption Analysis');
      setSubtitle('Visual analytics generated via Custom Builder');
      setShowLegend(true);
      setValuePrefix('');
      setValueSuffix('m');
      setTargetBenchmark('');
      setTargetBenchmarkLabel('');
      setColor('#0284c7');
    }
  }, [initialConfig, isOpen]);

  // Update default fields when datasource changes
  const handleSelectDataSource = (sourceId: DataSourceId) => {
    setDataSource(sourceId);
    const dsMeta = DATASET_REGISTRY[sourceId];
    if (dsMeta && dsMeta.fields.length > 0) {
      const catField = dsMeta.fields.find(f => !f.isMetric) || dsMeta.fields[0];
      const metField = dsMeta.fields.find(f => f.isMetric) || dsMeta.fields[1] || dsMeta.fields[0];
      setXAxisField(catField.id);
      setYAxisField(metField.id);
      setValueSuffix(metField.unit && metField.unit !== '₹' ? metField.unit : '');
      setValuePrefix(metField.unit === '₹' ? '₹' : '');
      setTitle(`${dsMeta.name} Overview`);
    }
    setStep(2);
  };

  const handleSelectChartType = (type: ChartType) => {
    setChartType(type);
    setStep(3);
  };

  const currentDatasetMeta = DATASET_REGISTRY[dataSource];

  // Construct draft widget config for preview
  const draftConfig: CustomWidgetConfig = {
    id: initialConfig?.id || `widget-custom-${Date.now()}`,
    title: title || 'Custom Visual',
    subtitle: subtitle || undefined,
    chartType,
    dataSource,
    xAxisField,
    yAxisField,
    seriesField: seriesField || undefined,
    aggregation,
    dateRange,
    sortBy,
    width,
    showLegend,
    valuePrefix: valuePrefix || undefined,
    valueSuffix: valueSuffix || undefined,
    targetBenchmark: targetBenchmark ? parseFloat(targetBenchmark) : undefined,
    targetBenchmarkLabel: targetBenchmarkLabel || undefined,
    color,
    order: initialConfig?.order ?? 99,
    createdAt: initialConfig?.createdAt || new Date().toISOString()
  };

  const queryCheck = queryCustomChartData(draftConfig);

  const handleSave = () => {
    onSaveWidget(draftConfig);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Modal Header & Power BI-Style Breadcrumbs */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                PowerGuard Visual Designer
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {initialConfig ? 'Edit Visual Configuration' : 'Custom Dashboard Builder'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* 5-Step Stepper Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono">
              {[
                { s: 1, label: 'Data Source' },
                { s: 2, label: 'Visual Type' },
                { s: 3, label: 'Fields & Layout' },
                { s: 4, label: 'Live Preview' }
              ].map(st => (
                <button
                  key={st.s}
                  onClick={() => setStep(st.s)}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                    step === st.s
                      ? 'bg-sky-600 text-white font-bold'
                      : step > st.s
                      ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  {step > st.s && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                  <span>{st.s}. {st.label}</span>
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Steps */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* STEP 1: SELECT DATA SOURCE */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Step 1: Select PowerGuard Data Source
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose from certified operational telemetry, financial losses, equipment assets, and insurance records.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.values(DATASET_REGISTRY).map(ds => {
                  const isSelected = dataSource === ds.id;
                  return (
                    <div
                      key={ds.id}
                      onClick={() => handleSelectDataSource(ds.id)}
                      className={`p-4 rounded-2xl border text-left cursor-pointer transition-all space-y-2.5 ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/50 ring-2 ring-sky-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {ds.category}
                        </span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-sky-600" />}
                      </div>

                      <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {ds.name}
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {ds.description}
                      </p>

                      <div className="text-[11px] font-mono text-sky-600 dark:text-sky-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                        {ds.fields.length} Available Fields →
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: CHOOSE CHART TYPE */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Step 2: Choose Chart Visualization
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Selected Source: <strong className="text-sky-600">{currentDatasetMeta?.name}</strong>. Choose visual presentation.
                  </p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-sky-600 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back to Data Source
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {CHART_TYPES_CATALOG.map(ct => {
                  const isSelected = chartType === ct.id;
                  const Icon = ct.icon;

                  return (
                    <div
                      key={ct.id}
                      onClick={() => handleSelectChartType(ct.id)}
                      className={`p-4 rounded-2xl border text-center cursor-pointer transition-all space-y-2 flex flex-col items-center justify-center ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/50 ring-2 ring-sky-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-sky-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                        {ct.label}
                      </div>

                      <p className="text-[10px] text-slate-400 line-clamp-2">
                        {ct.suitableFor}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: CONFIGURE FIELDS & PROPERTIES */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-sky-600" />
                    Step 3: Configure Fields & Visual Properties
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Dataset: <strong className="text-slate-800 dark:text-slate-200">{currentDatasetMeta?.name}</strong> · Visual: <strong className="text-sky-600 capitalize">{chartType.replace(/_/g, ' ')}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setStep(2)}
                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                  >
                    Change Type
                  </button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setStep(4)}
                    icon={<Eye className="w-3.5 h-3.5 text-sky-600" />}
                  >
                    Live Preview →
                  </Button>
                </div>
              </div>

              {/* Configuration Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                
                {/* Field Mapping Section */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="font-bold text-slate-900 dark:text-slate-100 font-mono uppercase text-[11px] pb-1 border-b border-slate-200 dark:border-slate-800">
                    Axis & Metric Mapping
                  </div>

                  {/* X-Axis Field */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      X-Axis / Category Field
                    </label>
                    <select
                      value={xAxisField}
                      onChange={e => setXAxisField(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs focus:ring-2 focus:ring-sky-500/20"
                    >
                      {currentDatasetMeta?.fields.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.label} ({f.type})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Y-Axis Metric */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Y-Axis / Target Metric
                    </label>
                    <select
                      value={yAxisField}
                      onChange={e => {
                        setYAxisField(e.target.value);
                        const f = currentDatasetMeta?.fields.find(field => field.id === e.target.value);
                        if (f?.unit === '₹') setValuePrefix('₹');
                        else if (f?.unit) setValueSuffix(` ${f.unit}`);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs focus:ring-2 focus:ring-sky-500/20"
                    >
                      {currentDatasetMeta?.fields.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.label} {f.unit ? `[${f.unit}]` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Secondary Series Field (Optional) */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Secondary Comparative Series (Optional)
                    </label>
                    <select
                      value={seriesField}
                      onChange={e => setSeriesField(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs focus:ring-2 focus:ring-sky-500/20"
                    >
                      <option value="">None (Single Metric)</option>
                      {currentDatasetMeta?.fields.filter(f => f.isMetric).map(f => (
                        <option key={f.id} value={f.id}>
                          {f.label} {f.unit ? `[${f.unit}]` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Aggregation Function */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Aggregation Function
                    </label>
                    <select
                      value={aggregation}
                      onChange={e => setAggregation(e.target.value as AggregationType)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs focus:ring-2 focus:ring-sky-500/20"
                    >
                      <option value="sum">Sum (Cumulative Total)</option>
                      <option value="avg">Average (Mean per Group)</option>
                      <option value="count">Count (Frequency of Records)</option>
                      <option value="min">Min (Lowest Observed)</option>
                      <option value="max">Max (Peak Peak Interruption)</option>
                    </select>
                  </div>
                </div>

                {/* Display & Layout Settings */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="font-bold text-slate-900 dark:text-slate-100 font-mono uppercase text-[11px] pb-1 border-b border-slate-200 dark:border-slate-800">
                    Visual Title, Units & Grid Width
                  </div>

                  {/* Title */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Visual Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="e.g. Monthly Feeder Reliability Trend"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  {/* Subtitle */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Subtitle / Context Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={e => setSubtitle(e.target.value)}
                      placeholder="e.g. 6-Month rolling average"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  {/* Width Grid Sizing (Half vs Full) */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">
                      Dashboard Grid Width
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setWidth('half')}
                        className={`p-2 rounded-xl border text-center font-mono text-xs cursor-pointer ${
                          width === 'half'
                            ? 'bg-sky-50 dark:bg-sky-950 border-sky-500 text-sky-800 dark:text-sky-300 font-bold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                        }`}
                      >
                        50% (Half Width)
                      </button>
                      <button
                        type="button"
                        onClick={() => setWidth('full')}
                        className={`p-2 rounded-xl border text-center font-mono text-xs cursor-pointer ${
                          width === 'full'
                            ? 'bg-sky-50 dark:bg-sky-950 border-sky-500 text-sky-800 dark:text-sky-300 font-bold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                        }`}
                      >
                        100% (Full Width)
                      </button>
                    </div>
                  </div>

                  {/* Benchmark & Target */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">
                        Target Line (Optional)
                      </label>
                      <input
                        type="number"
                        value={targetBenchmark}
                        onChange={e => setTargetBenchmark(e.target.value)}
                        placeholder="e.g. 98.0"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">
                        Target Label
                      </label>
                      <input
                        type="text"
                        value={targetBenchmarkLabel}
                        onChange={e => setTargetBenchmarkLabel(e.target.value)}
                        placeholder="e.g. SERC Standard"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  </div>

                  {/* Prefix & Suffix */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">
                        Value Prefix
                      </label>
                      <input
                        type="text"
                        value={valuePrefix}
                        onChange={e => setValuePrefix(e.target.value)}
                        placeholder="e.g. ₹"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">
                        Value Suffix
                      </label>
                      <input
                        type="text"
                        value={valueSuffix}
                        onChange={e => setValueSuffix(e.target.value)}
                        placeholder="e.g. %, kW, hrs"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* STEP 4: LIVE PREVIEW & VALIDATION */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-sky-600" />
                    Step 4: Live Data Preview & Validation
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live verification executing deterministic queries across PowerGuard verified records.
                  </p>
                </div>
                <button
                  onClick={() => setStep(3)}
                  className="text-xs text-sky-600 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Adjust Fields
                </button>
              </div>

              {/* Live Preview Card */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="font-bold text-slate-800 dark:text-slate-200">{title}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-500">
                    <span>{queryCheck.count} Records Queried</span>
                    <span>·</span>
                    <span>Total: <strong className="text-slate-900 dark:text-slate-100">{queryCheck.formattedTotal}</strong></span>
                  </div>
                </div>

                <div className="min-h-[220px]">
                  <UniversalChartRenderer
                    config={draftConfig}
                    height={210}
                  />
                </div>
              </div>

              {/* Data Verification Strip */}
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Deterministic PowerGuard Calculation Engine Validated
                </span>
                <span className="text-sky-600 font-bold">
                  Grid Width: {width === 'half' ? '50% (Half Width)' : '100% (Full Width)'}
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center justify-between">
          <div>
            {step > 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep(s => Math.max(1, s - 1))}
                icon={<ChevronLeft className="w-3.5 h-3.5" />}
              >
                Previous Step
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>

            {step < 4 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setStep(s => Math.min(4, s + 1))}
                icon={<ChevronRight className="w-3.5 h-3.5" />}
              >
                Next Step
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleSave}
                icon={<Check className="w-3.5 h-3.5" />}
              >
                Save Visual to Dashboard
              </Button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
