/**
 * PowerGuard India - Custom Dashboard & Visual Analytics Storage Engine
 * 
 * Provides Power BI-style visual builder capabilities, dataset schema registry,
 * query execution, cross-filtering, layout management, and user-isolated persistence.
 */

import { storage } from './storage';
import { costConfigStorage } from './costConfigurationStorage';

export type ChartType = 
  | 'line'
  | 'area'
  | 'bar'
  | 'horizontal_bar'
  | 'stacked_bar'
  | 'pie'
  | 'doughnut'
  | 'scatter'
  | 'kpi_card'
  | 'data_table';

export type DataSourceId = 
  | 'outages'
  | 'facilities'
  | 'financial_impacts'
  | 'equipment_assets'
  | 'claims'
  | 'labour_rates'
  | 'material_prices'
  | 'production_rates'
  | 'reliability_history';

export type AggregationType = 'sum' | 'avg' | 'count' | 'min' | 'max';

export interface FieldMetadata {
  id: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  unit?: string;
  isMetric?: boolean;
}

export interface DataSourceMetadata {
  id: DataSourceId;
  name: string;
  description: string;
  category: 'Operational' | 'Financial' | 'Assets' | 'Compliance';
  icon: string;
  fields: FieldMetadata[];
}

export interface CustomWidgetConfig {
  id: string;
  title: string;
  subtitle?: string;
  chartType: ChartType;
  dataSource: DataSourceId;
  xAxisField: string;
  yAxisField: string;
  seriesField?: string;
  aggregation: AggregationType;
  dateRange?: 'all' | '30d' | '90d' | '1y';
  sortBy?: 'label_asc' | 'label_desc' | 'value_desc' | 'value_asc';
  width: 'half' | 'full'; // 'half' = 1 col in 2-col layout, 'full' = 2 cols
  showLegend?: boolean;
  valuePrefix?: string;
  valueSuffix?: string;
  targetBenchmark?: number;
  targetBenchmarkLabel?: string;
  color?: string;
  secondaryColor?: string;
  filterDimension?: string;
  filterValue?: string;
  order: number;
  createdAt: string;
}

export interface UserDashboardConfig {
  userId: string;
  version: number;
  isCustomized: boolean;
  activeFilter?: {
    dimension: string;
    value: string;
    label: string;
  } | null;
  widgets: CustomWidgetConfig[];
  updatedAt: string;
}

// -------------------------------------------------------------
// DATASET REGISTRY & SCHEMA DEFINITIONS
// -------------------------------------------------------------
export const DATASET_REGISTRY: Record<DataSourceId, DataSourceMetadata> = {
  outages: {
    id: 'outages',
    name: 'Outage Interruptions',
    description: 'Real-time & certified historical grid feeder tripping records',
    category: 'Operational',
    icon: 'Zap',
    fields: [
      { id: 'outageType', label: 'Interruption Typology', type: 'string' },
      { id: 'status', label: 'Incident Status', type: 'string' },
      { id: 'startTime', label: 'Commencement Date/Month', type: 'date' },
      { id: 'feederName', label: 'Feeder Identification', type: 'string' },
      { id: 'durationMinutes', label: 'Downtime Duration (Minutes)', type: 'number', unit: 'min', isMetric: true },
      { id: 'corroboratedReportsCount', label: 'Corroborating Consumers', type: 'number', unit: 'count', isMetric: true },
      { id: 'voltageRecordedBeforeTrip', label: 'Pre-Trip Voltage', type: 'number', unit: 'V', isMetric: true }
    ]
  },
  facilities: {
    id: 'facilities',
    name: 'Monitored Facilities & Sites',
    description: 'Registered industrial plants, commercial sites, and load baselines',
    category: 'Assets',
    icon: 'Factory',
    fields: [
      { id: 'name', label: 'Facility Name', type: 'string' },
      { id: 'city', label: 'City / Region', type: 'string' },
      { id: 'primaryDiscom', label: 'Primary DISCOM Utility', type: 'string' },
      { id: 'industryId', label: 'Industrial Sector Profile', type: 'string' },
      { id: 'sanctionedLoadKw', label: 'Contract Sanctioned Load (kW)', type: 'number', unit: 'kW', isMetric: true },
      { id: 'operatingShiftsPerDay', label: 'Operating Shifts (24h)', type: 'number', unit: 'shifts', isMetric: true }
    ]
  },
  financial_impacts: {
    id: 'financial_impacts',
    name: 'Financial Downtime Losses',
    description: 'Audited economic damages, scrap generation, and idle shifts',
    category: 'Financial',
    icon: 'DollarSign',
    fields: [
      { id: 'outageId', label: 'Incident Reference ID', type: 'string' },
      { id: 'calculatedAt', label: 'Audit Calculation Date', type: 'date' },
      { id: 'totalEconomicImpactInr', label: 'Total Assessed Economic Loss', type: 'number', unit: '₹', isMetric: true },
      { id: 'estimatedProfitImpactInr', label: 'Foregone Gross Profit Margin', type: 'number', unit: '₹', isMetric: true },
      { id: 'generatorFuelCostInr', label: 'Diesel Generator Fuel Expense', type: 'number', unit: '₹', isMetric: true },
      { id: 'standingChargesInr', label: 'Idled Shift Labour & Overheads', type: 'number', unit: '₹', isMetric: true },
      { id: 'spoilageLossInr', label: 'Ruined In-Process Batch Material', type: 'number', unit: '₹', isMetric: true },
      { id: 'grossProductionUnitsLost', label: 'Lost Production Units', type: 'number', unit: 'units', isMetric: true }
    ]
  },
  equipment_assets: {
    id: 'equipment_assets',
    name: 'Industrial Machinery & Equipment',
    description: 'Critical machinery inventory, restart delays, and repair budgets',
    category: 'Assets',
    icon: 'Cpu',
    fields: [
      { id: 'name', label: 'Machine / Equipment Asset', type: 'string' },
      { id: 'criticality', label: 'Criticality Tier', type: 'string' },
      { id: 'hasBackup', label: 'Auxiliary Redundancy / UPS', type: 'boolean' },
      { id: 'purchaseCostInr', label: 'Capital Acquisition Value', type: 'number', unit: '₹', isMetric: true },
      { id: 'replacementCostInr', label: 'Current Replacement Cost', type: 'number', unit: '₹', isMetric: true },
      { id: 'repairCostEstimateInr', label: 'Sudden Tripping Repair Reserve', type: 'number', unit: '₹', isMetric: true },
      { id: 'averageRestartHours', label: 'Cold Purge & Calibrate Hours', type: 'number', unit: 'hrs', isMetric: true }
    ]
  },
  claims: {
    id: 'claims',
    name: 'Insurance Recovery Dockets',
    description: 'Claims registered for business interruption under IRDAI policies',
    category: 'Compliance',
    icon: 'ShieldCheck',
    fields: [
      { id: 'claimNumber', label: 'Claim Docket Number', type: 'string' },
      { id: 'status', label: 'Settlement Status', type: 'string' },
      { id: 'economicImpactTotalInr', label: 'Gross Claimed Impact (₹)', type: 'number', unit: '₹', isMetric: true },
      { id: 'potentialClaimEstimateInr', label: 'Admissible Insurer Recovery (₹)', type: 'number', unit: '₹', isMetric: true },
      { id: 'actualSettlementInr', label: 'Realized Settlement Disbursed (₹)', type: 'number', unit: '₹', isMetric: true },
      { id: 'regulatoryCompensationInr', label: 'SERC Guaranteed SOP Penalty (₹)', type: 'number', unit: '₹', isMetric: true },
      { id: 'evidenceCompletenessScore', label: 'Dossier Readiness Score', type: 'number', unit: '%', isMetric: true }
    ]
  },
  labour_rates: {
    id: 'labour_rates',
    name: 'Production Workforce & Labour',
    description: 'Verified plant floor operator, technician, and supervisor pay rates',
    category: 'Financial',
    icon: 'Users',
    fields: [
      { id: 'roleName', label: 'Job Role / Skill Level', type: 'string' },
      { id: 'department', label: 'Plant Department / Cell', type: 'string' },
      { id: 'hourlyWageInr', label: 'Hourly Standard Wage', type: 'number', unit: '₹/hr', isMetric: true },
      { id: 'overtimeMultiplier', label: 'Overtime Multiplier Rate', type: 'number', unit: 'x', isMetric: true },
      { id: 'workersCount', label: 'Active Shift Workforce', type: 'number', unit: 'workers', isMetric: true }
    ]
  },
  material_prices: {
    id: 'material_prices',
    name: 'Raw Materials & Polymers',
    description: 'Verified polymer resin, solvent, and chemical commodity stock prices',
    category: 'Financial',
    icon: 'Layers',
    fields: [
      { id: 'materialName', label: 'Material Commodity / Grade', type: 'string' },
      { id: 'unit', label: 'Unit of Measure', type: 'string' },
      { id: 'unitPriceInr', label: 'Procurement Rate (₹/unit)', type: 'number', unit: '₹', isMetric: true },
      { id: 'monthlyConsumptionUnits', label: 'Monthly Factory Consumption', type: 'number', unit: 'units', isMetric: true },
      { id: 'scrapRecoveryPriceInr', label: 'Recycled Purge Value', type: 'number', unit: '₹/kg', isMetric: true }
    ]
  },
  production_rates: {
    id: 'production_rates',
    name: 'Production Lines & Output',
    description: 'Workcell throughput speeds, unit values, and contribution margins',
    category: 'Operational',
    icon: 'Activity',
    fields: [
      { id: 'lineName', label: 'Production Cell Name', type: 'string' },
      { id: 'productsPerHour', label: 'Throughput Speed (Units/hr)', type: 'number', unit: 'units/hr', isMetric: true },
      { id: 'productUnitValueInr', label: 'Finished Product Valuation', type: 'number', unit: '₹', isMetric: true },
      { id: 'grossMarginPercent', label: 'Gross Margin Contribution', type: 'number', unit: '%', isMetric: true },
      { id: 'backupGeneratorCostPerHour', label: 'Diesel Generator Run Rate', type: 'number', unit: '₹/hr', isMetric: true }
    ]
  },
  reliability_history: {
    id: 'reliability_history',
    name: 'Feeder Reliability Time Series',
    description: 'Audited monthly grid feeder availability vs statutory regulatory benchmarks',
    category: 'Operational',
    icon: 'TrendingUp',
    fields: [
      { id: 'month', label: 'Billing Period / Month', type: 'string' },
      { id: 'uptimePercent', label: 'Feeder Availability Uptime (%)', type: 'number', unit: '%', isMetric: true },
      { id: 'outageCount', label: 'Recorded Trip Interruptions', type: 'number', unit: 'events', isMetric: true },
      { id: 'totalDowntimeHours', label: 'Total Cumulative Downtime', type: 'number', unit: 'hrs', isMetric: true },
      { id: 'targetBenchmark', label: 'SERC Statutory Guaranteed SOP', type: 'number', unit: '%', isMetric: true }
    ]
  }
};

// -------------------------------------------------------------
// DEFAULT DASHBOARD CONFIGURATION (MATCHES REQUESTED 2-COL LAYOUT)
// -------------------------------------------------------------
export const DEFAULT_DASHBOARD_WIDGETS: CustomWidgetConfig[] = [
  {
    id: 'widget-rel-trend-primary',
    title: 'Monthly Feeder Reliability Trend',
    subtitle: 'Historical 6-month uptime (%) vs KERC Guaranteed Service Level (98.0%)',
    chartType: 'line',
    dataSource: 'reliability_history',
    xAxisField: 'month',
    yAxisField: 'uptimePercent',
    aggregation: 'avg',
    width: 'half',
    showLegend: true,
    valueSuffix: '%',
    targetBenchmark: 98.0,
    targetBenchmarkLabel: 'SERC Standard (98.0%)',
    color: '#0284c7',
    order: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 'widget-root-cause-donut',
    title: 'Downtime by Root Cause',
    subtitle: 'Corroborated 30-day SCADA feeder telemetry classification',
    chartType: 'doughnut',
    dataSource: 'outages',
    xAxisField: 'outageType',
    yAxisField: 'durationMinutes',
    aggregation: 'sum',
    width: 'half',
    showLegend: true,
    valueSuffix: 'm',
    color: '#0284c7',
    order: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: 'widget-outage-status-dist',
    title: 'Outage Resolution Status Distribution',
    subtitle: 'Interruption reports classified by restoration audit status',
    chartType: 'pie',
    dataSource: 'outages',
    xAxisField: 'status',
    yAxisField: 'durationMinutes',
    aggregation: 'count',
    width: 'half',
    showLegend: true,
    valueSuffix: ' incidents',
    color: '#0d9488',
    order: 3,
    createdAt: new Date().toISOString()
  },
  {
    id: 'widget-economic-recovery-summary',
    title: 'Economic Impact Loss vs Potential Recovery',
    subtitle: 'Quantified operational damage vs admissible insurance baseline',
    chartType: 'bar',
    dataSource: 'financial_impacts',
    xAxisField: 'outageId',
    yAxisField: 'totalEconomicImpactInr',
    seriesField: 'estimatedProfitImpactInr',
    aggregation: 'sum',
    width: 'half',
    showLegend: true,
    valuePrefix: '₹',
    color: '#0284c7',
    secondaryColor: '#059669',
    order: 4,
    createdAt: new Date().toISOString()
  }
];

// -------------------------------------------------------------
// REAL DATA QUERY & AGGREGATION ENGINE
// -------------------------------------------------------------
export interface QueryResultItem {
  id?: string;
  label: string;
  value: number;
  secondaryValue?: number;
  date?: string;
  color?: string;
  secondaryColor?: string;
  subtext?: string;
  raw?: any;
}

export interface QueryExecutionResult {
  data: QueryResultItem[];
  totalValue: number;
  averageValue: number;
  count: number;
  formattedTotal: string;
  isValid: boolean;
  errorMessage?: string;
}

/**
 * Executes a deterministic real-data query for any custom chart widget
 */
export function queryCustomChartData(
  config: CustomWidgetConfig,
  activeFilter?: { dimension: string; value: string } | null
): QueryExecutionResult {
  try {
    const rawRecords = getRawRecordsForSource(config.dataSource);

    if (!rawRecords || rawRecords.length === 0) {
      return {
        data: [],
        totalValue: 0,
        averageValue: 0,
        count: 0,
        formattedTotal: '0',
        isValid: false,
        errorMessage: `No records found in dataset '${DATASET_REGISTRY[config.dataSource]?.name || config.dataSource}'.`
      };
    }

    // Apply global or widget-specific filtering
    let filtered = [...rawRecords];

    if (activeFilter && activeFilter.value && activeFilter.value !== 'all') {
      filtered = filtered.filter(row => {
        const rowVal = String(row[activeFilter.dimension] || '');
        return rowVal.toLowerCase() === activeFilter.value.toLowerCase();
      });
    }

    if (config.filterDimension && config.filterValue && config.filterValue !== 'all') {
      filtered = filtered.filter(row => {
        const rowVal = String(row[config.filterDimension!] || '');
        return rowVal.toLowerCase() === config.filterValue!.toLowerCase();
      });
    }

    // Date range filtering
    if (config.dateRange && config.dateRange !== 'all') {
      const now = Date.now();
      const days = config.dateRange === '30d' ? 30 : config.dateRange === '90d' ? 90 : 365;
      const threshold = now - days * 24 * 60 * 60 * 1000;
      
      filtered = filtered.filter(row => {
        const dateStr = row.startTime || row.calculatedAt || row.createdAt || row.uploadedAt || row.documentDate;
        if (!dateStr) return true;
        const ts = new Date(dateStr).getTime();
        return isNaN(ts) ? true : ts >= threshold;
      });
    }

    if (filtered.length === 0) {
      return {
        data: [],
        totalValue: 0,
        averageValue: 0,
        count: 0,
        formattedTotal: '0',
        isValid: false,
        errorMessage: 'No data points match the applied filter criteria.'
      };
    }

    // Grouping & Aggregation
    const grouped: Record<string, { values: number[]; secondaryValues: number[]; dates: string[]; label: string }> = {};

    filtered.forEach(row => {
      let key = String(row[config.xAxisField] ?? 'Uncategorized');

      // Format date if applicable
      if (config.xAxisField === 'startTime' || config.xAxisField === 'calculatedAt' || config.xAxisField === 'createdAt') {
        const d = new Date(key);
        if (!isNaN(d.getTime())) {
          key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
      }

      // Format typology / status strings
      key = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

      if (!grouped[key]) {
        grouped[key] = { values: [], secondaryValues: [], dates: [], label: key };
      }

      const numVal = Number(row[config.yAxisField]);
      if (!isNaN(numVal)) {
        grouped[key].values.push(numVal);
      } else {
        grouped[key].values.push(1); // count fallback
      }

      if (config.seriesField && row[config.seriesField] !== undefined) {
        const secVal = Number(row[config.seriesField]);
        if (!isNaN(secVal)) {
          grouped[key].secondaryValues.push(secVal);
        }
      }

      const rowDate = row.startTime || row.calculatedAt || row.createdAt || row.documentDate;
      if (rowDate) grouped[key].dates.push(rowDate);
    });

    // Compute aggregated results
    const palette = [
      '#0284c7', '#0d9488', '#f59e0b', '#8b5cf6', '#ec4899',
      '#10b981', '#6366f1', '#14b8a6', '#f97316', '#64748b'
    ];

    let items: QueryResultItem[] = Object.entries(grouped).map(([label, group], idx) => {
      const aggVal = computeAggregation(group.values, config.aggregation);
      const aggSec = group.secondaryValues.length > 0 
        ? computeAggregation(group.secondaryValues, config.aggregation) 
        : undefined;

      const dateStr = group.dates.length > 0 ? group.dates[0] : undefined;

      return {
        id: `point-${idx}`,
        label,
        value: Math.round(aggVal * 100) / 100,
        secondaryValue: aggSec !== undefined ? Math.round(aggSec * 100) / 100 : undefined,
        date: dateStr,
        color: config.color || palette[idx % palette.length],
        secondaryColor: config.secondaryColor || '#059669',
        subtext: `${group.values.length} records aggregated (${config.aggregation.toUpperCase()})`
      };
    });

    // Sorting
    if (config.sortBy === 'value_desc') {
      items.sort((a, b) => b.value - a.value);
    } else if (config.sortBy === 'value_asc') {
      items.sort((a, b) => a.value - b.value);
    } else if (config.sortBy === 'label_asc') {
      items.sort((a, b) => a.label.localeCompare(b.label));
    } else if (config.sortBy === 'label_desc') {
      items.sort((a, b) => b.label.localeCompare(a.label));
    }

    const total = items.reduce((sum, item) => sum + item.value, 0);
    const avg = items.length > 0 ? total / items.length : 0;

    const prefix = config.valuePrefix || '';
    const suffix = config.valueSuffix || '';
    let formattedTotal = `${prefix}${total.toLocaleString('en-IN')}${suffix}`;
    if (total >= 10000000) formattedTotal = `${prefix}${(total / 10000000).toFixed(1)} Cr${suffix}`;
    else if (total >= 100000) formattedTotal = `${prefix}${(total / 100000).toFixed(1)} L${suffix}`;

    return {
      data: items,
      totalValue: total,
      averageValue: avg,
      count: filtered.length,
      formattedTotal,
      isValid: true
    };
  } catch (err: any) {
    return {
      data: [],
      totalValue: 0,
      averageValue: 0,
      count: 0,
      formattedTotal: '0',
      isValid: false,
      errorMessage: err?.message || 'Error processing query configuration'
    };
  }
}

function computeAggregation(vals: number[], agg: AggregationType): number {
  if (!vals || vals.length === 0) return 0;
  switch (agg) {
    case 'sum':
      return vals.reduce((a, b) => a + b, 0);
    case 'avg':
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    case 'count':
      return vals.length;
    case 'min':
      return Math.min(...vals);
    case 'max':
      return Math.max(...vals);
    default:
      return vals.reduce((a, b) => a + b, 0);
  }
}

function getRawRecordsForSource(sourceId: DataSourceId): any[] {
  switch (sourceId) {
    case 'outages':
      return storage.getOutages('usr-101');
    case 'facilities':
      return storage.getFacilities();
    case 'financial_impacts':
      return storage.getFinancialImpacts();
    case 'equipment_assets': {
      const biz = storage.getBusinessProfile();
      return biz?.sectionE?.equipmentList || [];
    }
    case 'claims':
      return storage.getClaims('usr-101');
    case 'labour_rates': {
      return costConfigStorage.getLabourRates().map(l => ({
        id: l.id,
        roleName: l.roleName,
        department: l.employmentType,
        hourlyWageInr: l.hourlyRateInr,
        overtimeMultiplier: l.overtimeMultiplier,
        workersCount: l.shiftHours
      }));
    }
    case 'material_prices': {
      return costConfigStorage.getMaterialPrices().map(m => ({
        id: m.id,
        materialName: m.materialName,
        grade: m.category,
        unit: m.unit,
        unitPriceInr: m.currentPricePerUnitInr,
        monthlyConsumptionUnits: 1200,
        scrapRecoveryPriceInr: Math.round(m.currentPricePerUnitInr * 0.28)
      }));
    }
    case 'production_rates': {
      return costConfigStorage.getProductionRates().map(p => ({
        id: p.id,
        lineName: p.productName,
        productsPerHour: p.unitsPerHour,
        productUnitValueInr: p.sellingPricePerUnitInr,
        grossMarginPercent: p.contributionMarginPercent,
        backupGeneratorCostPerHour: 1850
      }));
    }
    case 'reliability_history': {
      return [
        { month: 'Apr 2026', uptimePercent: 98.1, outageCount: 6, totalDowntimeHours: 13.7, targetBenchmark: 98.0 },
        { month: 'May 2026', uptimePercent: 97.5, outageCount: 9, totalDowntimeHours: 18.6, targetBenchmark: 98.0 },
        { month: 'Jun 2026', uptimePercent: 96.8, outageCount: 12, totalDowntimeHours: 23.0, targetBenchmark: 98.0 },
        { month: 'Jul 2026', uptimePercent: 97.8, outageCount: 8, totalDowntimeHours: 15.8, targetBenchmark: 98.0 },
        { month: 'Aug 2026', uptimePercent: 96.2, outageCount: 14, totalDowntimeHours: 27.4, targetBenchmark: 98.0 },
        { month: 'Sep 2026', uptimePercent: 98.4, outageCount: 3, totalDowntimeHours: 5.3, targetBenchmark: 98.0 }
      ];
    }
    default:
      return [];
  }
}

// -------------------------------------------------------------
// USER DASHBOARD PERSISTENCE
// -------------------------------------------------------------
const STORAGE_PREFIX = 'powerguard_user_dashboard_';

export const customDashboardStorage = {
  getUserDashboard(userId: string): UserDashboardConfig {
    try {
      const key = `${STORAGE_PREFIX}${userId || 'default'}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed: UserDashboardConfig = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.widgets) && parsed.widgets.length > 0) {
          // Sort widgets by order
          parsed.widgets.sort((a, b) => a.order - b.order);
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load user dashboard from storage, using defaults:', e);
    }
    return this.getDefaultDashboard(userId);
  },

  saveUserDashboard(userId: string, config: UserDashboardConfig): boolean {
    try {
      const key = `${STORAGE_PREFIX}${userId || 'default'}`;
      const toSave: UserDashboardConfig = {
        ...config,
        isCustomized: true,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(key, JSON.stringify(toSave));
      return true;
    } catch (e) {
      console.error('Failed to save user dashboard:', e);
      return false;
    }
  },

  resetUserDashboard(userId: string): UserDashboardConfig {
    try {
      const key = `${STORAGE_PREFIX}${userId || 'default'}`;
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Error resetting user dashboard:', e);
    }
    return this.getDefaultDashboard(userId);
  },

  getDefaultDashboard(userId: string): UserDashboardConfig {
    return {
      userId: userId || 'usr-101',
      version: 2,
      isCustomized: false,
      activeFilter: null,
      widgets: [...DEFAULT_DASHBOARD_WIDGETS],
      updatedAt: new Date().toISOString()
    };
  }
};
