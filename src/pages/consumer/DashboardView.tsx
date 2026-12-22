import React, { useState, useEffect, useMemo } from 'react';
import { 
  Zap, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Plus, 
  ShieldCheck, 
  TrendingUp, 
  Activity,
  Building2,
  RefreshCw,
  Scale,
  Factory,
  DollarSign,
  FileCheck,
  TrendingDown,
  Info,
  Calendar,
  Sparkles,
  BarChart3,
  ChevronRight,
  Shield,
  FileText,
  Box,
  Snowflake,
  Server,
  Sliders,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Edit3,
  Maximize2,
  Minimize2,
  Filter,
  Check,
  X,
  RotateCcw,
  Palette,
  Layers,
  LayoutGrid
} from 'lucide-react';
import { User, OutageReport } from '../../types';
import { dashboardApi, DashboardSummary, outagesApi } from '../../services/api';
import { storage, formatDurationMinutes, computeDurationMinutes } from '../../services/storage';
import { 
  customDashboardStorage, 
  UserDashboardConfig, 
  CustomWidgetConfig 
} from '../../services/customDashboardStorage';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { Input, Textarea } from '../../components/common/FormFields';
import { InfoTooltip } from '../../components/common/Tooltip';
import { BusinessProfileModal } from '../../components/profile/BusinessProfileModal';
import { CustomChartBuilderModal } from '../../components/dashboard/CustomChartBuilderModal';
import { getIndustryProfileById } from '../../data/industryProfiles';
import { facilityContextService } from '../../services/facilityContextService';
import { Facility } from '../../types';
import { 
  BarChart, 
  DonutChart, 
  TrendLineChart, 
  ComparisonBar, 
  PieChart, 
  AreaChart, 
  KPICardVisual, 
  DataTableVisual, 
  StackedBarChart, 
  ScatterPlot,
  UniversalChartRenderer 
} from '../../components/charts';

interface DashboardViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ currentUser, onNavigate }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDurationTick, setActiveDurationTick] = useState<number>(0);
  const [isFactoryContext, setIsFactoryContext] = useState<boolean>(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [activeFacilityId, setActiveFacilityId] = useState<string>('fac-blr-01');
  
  // Custom Dashboard Builder State
  const [userDashboard, setUserDashboard] = useState<UserDashboardConfig>(() => 
    customDashboardStorage.getUserDashboard(currentUser.id)
  );
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isBuilderModalOpen, setIsBuilderModalOpen] = useState<boolean>(false);
  const [editingWidget, setEditingWidget] = useState<CustomWidgetConfig | null>(null);
  const [reliabilityRange, setReliabilityRange] = useState<'3m' | '6m' | '1y'>('6m');
  const [activeCrossFilter, setActiveCrossFilter] = useState<{ dimension: string; value: string; label: string } | null>(null);
  const [dashboardToast, setDashboardToast] = useState<string | null>(null);

  // Restoration Modal state
  const [restoringOutage, setRestoringOutage] = useState<OutageReport | null>(null);
  const [restorationNotes, setRestorationNotes] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await dashboardApi.getSummary(currentUser.id);
      if (res.success && res.data) {
        setSummary(res.data);
        if (res.data.activeOutage) {
          const start = new Date(res.data.activeOutage.startTime).getTime();
          const now = Date.now();
          setActiveDurationTick(Math.max(0, Math.floor((now - start) / (1000 * 60))));
        }
      }
      const facs = storage.getFacilities();
      setFacilities(facs);
      const activeId = storage.getActiveFacilityId();
      setActiveFacilityId(activeId);

      const savedDash = customDashboardStorage.getUserDashboard(currentUser.id);
      setUserDashboard(savedDash);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = facilityContextService.subscribe(() => {
      loadData();
    });
    return unsubscribe;
  }, [currentUser.id]);

  useEffect(() => {
    if (!summary?.activeOutage) return;
    const interval = setInterval(() => {
      const start = new Date(summary.activeOutage!.startTime).getTime();
      const now = Date.now();
      setActiveDurationTick(Math.max(0, Math.floor((now - start) / (1000 * 60))));
    }, 30000);
    return () => clearInterval(interval);
  }, [summary?.activeOutage]);

  // Dashboard Builder Operations
  const handleSaveWidget = (widget: CustomWidgetConfig) => {
    setUserDashboard(prev => {
      const exists = prev.widgets.some(w => w.id === widget.id);
      const updatedWidgets = exists
        ? prev.widgets.map(w => w.id === widget.id ? widget : w)
        : [...prev.widgets, widget];
      const newConfig: UserDashboardConfig = {
        ...prev,
        isCustomized: true,
        widgets: updatedWidgets,
        updatedAt: new Date().toISOString()
      };
      customDashboardStorage.saveUserDashboard(currentUser.id, newConfig);
      return newConfig;
    });
    setDashboardToast(`Saved "${widget.title}" to your dashboard.`);
    setEditingWidget(null);
  };

  const handleDeleteWidget = (widgetId: string) => {
    setUserDashboard(prev => {
      const updatedWidgets = prev.widgets.filter(w => w.id !== widgetId);
      const newConfig: UserDashboardConfig = {
        ...prev,
        isCustomized: true,
        widgets: updatedWidgets,
        updatedAt: new Date().toISOString()
      };
      customDashboardStorage.saveUserDashboard(currentUser.id, newConfig);
      return newConfig;
    });
    setDashboardToast('Visual removed from dashboard layout.');
  };

  const handleDuplicateWidget = (widget: CustomWidgetConfig) => {
    const clone: CustomWidgetConfig = {
      ...widget,
      id: `widget-copy-${Date.now()}`,
      title: `${widget.title} (Copy)`,
      order: (widget.order || 0) + 1,
      createdAt: new Date().toISOString()
    };
    handleSaveWidget(clone);
  };

  const handleMoveWidget = (index: number, direction: 'up' | 'down') => {
    setUserDashboard(prev => {
      const widgets = [...prev.widgets];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= widgets.length) return prev;
      const temp = widgets[index];
      widgets[index] = widgets[targetIndex];
      widgets[targetIndex] = temp;
      widgets.forEach((w, i) => { w.order = i + 1; });
      const newConfig: UserDashboardConfig = {
        ...prev,
        isCustomized: true,
        widgets,
        updatedAt: new Date().toISOString()
      };
      customDashboardStorage.saveUserDashboard(currentUser.id, newConfig);
      return newConfig;
    });
  };

  const handleToggleWidth = (widgetId: string) => {
    setUserDashboard(prev => {
      const widgets = prev.widgets.map(w => {
        if (w.id === widgetId) {
          return { ...w, width: w.width === 'half' ? 'full' : 'half' as 'half' | 'full' };
        }
        return w;
      });
      const newConfig: UserDashboardConfig = {
        ...prev,
        isCustomized: true,
        widgets,
        updatedAt: new Date().toISOString()
      };
      customDashboardStorage.saveUserDashboard(currentUser.id, newConfig);
      return newConfig;
    });
  };

  const handleResetDashboard = () => {
    const reset = customDashboardStorage.resetUserDashboard(currentUser.id);
    setUserDashboard(reset);
    setDashboardToast('Dashboard layout restored to default configuration.');
  };

  const handleSaveCurrentLayout = () => {
    customDashboardStorage.saveUserDashboard(currentUser.id, userDashboard);
    setIsEditMode(false);
    setDashboardToast('Custom dashboard layout committed and saved persistently!');
  };

  // Historical Reliability Dataset (Requirement 2)
  const ALL_RELIABILITY_DATA = [
    { label: 'Oct 2025', value: 97.2, date: '2025-10-01', subtext: 'Post-monsoon feeder repair' },
    { label: 'Nov 2025', value: 98.6, date: '2025-11-01', subtext: 'Nominal grid distribution' },
    { label: 'Dec 2025', value: 98.9, date: '2025-12-01', subtext: 'Winter nominal baseline' },
    { label: 'Jan 2026', value: 98.5, date: '2026-01-01', subtext: 'Industrial demand peak' },
    { label: 'Feb 2026', value: 98.2, date: '2026-02-01', subtext: 'Pre-summer substation service' },
    { label: 'Mar 2026', value: 97.9, date: '2026-03-01', subtext: 'Voltage dip trips' },
    { label: 'Apr 2026', value: 98.1, date: '2026-04-01', subtext: '6 outages recorded' },
    { label: 'May 2026', value: 97.5, date: '2026-05-01', subtext: '9 outages recorded' },
    { label: 'Jun 2026', value: 96.8, date: '2026-06-01', subtext: '12 outages recorded' },
    { label: 'Jul 2026', value: 97.8, date: '2026-07-01', subtext: '8 outages recorded' },
    { label: 'Aug 2026', value: 96.2, date: '2026-08-01', subtext: 'Monsoon feeder cable joint trips' },
    { label: 'Sep 2026', value: 98.4, date: '2026-09-01', subtext: 'Restored & certified compliant' }
  ];

  const filteredReliabilityData = useMemo(() => {
    if (reliabilityRange === '3m') return ALL_RELIABILITY_DATA.slice(-3);
    if (reliabilityRange === '6m') return ALL_RELIABILITY_DATA.slice(-6);
    return ALL_RELIABILITY_DATA;
  }, [reliabilityRange]);

  const handleConfirmRestoration = async () => {
    if (!restoringOutage) return;
    setIsRestoring(true);
    try {
      await outagesApi.restore(restoringOutage.id, {
        restorationTime: new Date().toISOString(),
        notes: restorationNotes || 'Power confirmed restored and factory lines stabilized.'
      });
      setRestoringOutage(null);
      setRestorationNotes('');
      await loadData();
    } finally {
      setIsRestoring(false);
    }
  };

  const active = summary?.activeOutage;

  // Impact calculations based on context
  const economicTotal = isFactoryContext ? 238000 : 7500;
  const potentialClaim = isFactoryContext ? 142000 : 250;

  return (
    <div className="space-y-8 pb-12">
      
      {/* 1. TOP HEADER & SITUATIONAL TELEMETRY */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              Energy Situational Overview
            </h1>
            <span className="text-xs font-mono text-slate-500">· {currentUser.city}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Multi-industry power outage intelligence, operational damage quantification, and insurance recovery.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant={isEditMode ? 'primary' : 'outline'}
            onClick={() => setIsEditMode(!isEditMode)}
            icon={<Sliders className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />}
          >
            {isEditMode ? 'Exit Designer' : 'Customize Dashboard'}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsProfileModalOpen(true)}
            icon={<Building2 className="w-3.5 h-3.5 text-sky-600" />}
          >
            Configure 40+ Business Factors
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={loadData}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>

          <Button
            size="sm"
            onClick={() => onNavigate('report_outage')}
            icon={<Zap className="w-3.5 h-3.5" />}
          >
            Report demo outage
          </Button>
          <a href="?outage-log" className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            Open outage log
          </a>
        </div>
      </div>

      {/* ============================================================ */}
      {/* SECTION 1 — ACTIVE INDUSTRY & SECTOR PROFILE (REQUIREMENT 1) */}
      {/* ============================================================ */}
      {(() => {
        const activeFac = facilities.find(f => f.id === activeFacilityId) || facilities[0];
        const activeInd = getIndustryProfileById(activeFac?.industryId || 'automotive');

        return (
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-sky-50/70 via-white to-teal-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/30 border border-sky-200 dark:border-slate-800 shadow-2xs space-y-5 text-xs">
            {/* Header with Title, Facility Selector, and What-If Simulator Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    Active Industry & Sector Profile
                  </span>
                </div>
                <div className="flex items-center gap-2.5 mt-1 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                    {activeInd.name} · {activeFac?.name}
                  </h3>
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
                    <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Site:</span>
                    <select
                      value={activeFacilityId}
                      onChange={(e) => {
                        const facId = e.target.value;
                        setActiveFacilityId(facId);
                        storage.setActiveFacilityId(facId);
                      }}
                      className="text-xs font-semibold bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
                      title="Switch Monitored Facility"
                    >
                      {facilities.map(fac => {
                        const facInd = getIndustryProfileById(fac.industryId || 'automotive');
                        return (
                          <option key={fac.id} value={fac.id}>
                            {fac.name} — [{facInd.name}]
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <span className="text-xs font-mono text-slate-500 hidden md:inline">
                    · {activeFac?.sanctionedLoadKw || 450} kW · {activeFac?.operatingShiftsPerDay || 3} Shifts 24/7 · {activeFac?.primaryDiscom?.split(' ')[0] || 'BESCOM'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigate('what_if_simulator')}
                  icon={<Sparkles className="w-3.5 h-3.5 text-sky-600" />}
                >
                  Launch Sector What-If Simulator
                </Button>
              </div>
            </div>

            {/* Industry Profile Specs: Primary Risk, Critical Dependencies, Major Consequence, Primary Insurance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 font-mono">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Primary Risk</span>
                  <InfoTooltip content="Primary operational risk category defined in the sector resilience matrix." size="xs" />
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">{activeInd.riskFactors[0]?.name || 'Production Interruption'}</span>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Critical Dependencies</span>
                  <InfoTooltip content="Key utility and environmental dependencies required to maintain continuous production." size="xs" />
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  Electricity ({activeInd.dependencies.electricity}), Cooling ({activeInd.dependencies.cooling})
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Major Consequence</span>
                  <InfoTooltip content="Dominant secondary failure mode caused by sudden unannounced power cutoff." size="xs" />
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                  {activeInd.restartRequirements.split(',')[0]}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Primary Insurance</span>
                  <InfoTooltip content="Typical business interruption and machinery breakdown coverages for this sector." size="xs" />
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                  {activeInd.typicalInsuranceExposures.slice(0, 2).join(', ')}
                </span>
              </div>
            </div>

            {/* SECTION 37 DYNAMIC WIDGETS BY INDUSTRY */}
            {activeInd.id === 'plastic_injection' && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-sky-100 dark:border-slate-800 space-y-2">
                <span className="font-bold font-sans text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-sky-600" />
                  Plastic Injection Moulding Live Status
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                  <div>Polymer: <strong>Polypropylene @ ₹220/kg</strong></div>
                  <div>Active Moulds: <strong>3 Clamped (Hot Runner)</strong></div>
                  <div>Barrel Temp: <strong>280°C Setpoint (Chilled)</strong></div>
                  <div>Purge Scrap Loss: <strong>85 kg solid resin</strong></div>
                </div>
              </div>
            )}

            {activeInd.id === 'cold_storage' && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-teal-100 dark:border-slate-800 space-y-2">
                <span className="font-bold font-sans text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Snowflake className="w-3.5 h-3.5 text-teal-600" />
                  Cold Chain Temperature Telemetry
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                  <div>Target Temp: <strong>-20°C (Deep Frozen)</strong></div>
                  <div>Current Chamber: <strong>-8°C (Thermal Excursion)</strong></div>
                  <div>Inventory Exposed: <strong>85 Tons (₹1.25 Cr)</strong></div>
                  <div>Safety Window: <strong>3.5h (BREACHED)</strong></div>
                </div>
              </div>
            )}

            {activeInd.id === 'data_centre' && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-purple-100 dark:border-slate-800 space-y-2">
                <span className="font-bold font-sans text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-purple-600" />
                  Data Centre Infrastructure & SLA Status
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                  <div>Critical IT Load: <strong>850 kW (Active)</strong></div>
                  <div>UPS Battery: <strong>18 Mins Reserve</strong></div>
                  <div>Cooling PUE: <strong>1.45 (Chiller Staggered)</strong></div>
                  <div>SLA Exposure: <strong>Tier-III (₹3,200/min breach)</strong></div>
                </div>
              </div>
            )}

            {/* Multi-Facility Organization Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Total Facilities</span>
                  <InfoTooltip content="Active manufacturing and commercial sites registered under this enterprise tenant." size="xs" />
                </div>
                <span className="font-bold text-slate-900 dark:text-slate-100">{facilities.length} Active Sites</span>
              </div>
              <div 
                onClick={() => onNavigate('active_outages')}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Active Outages</span>
                  <InfoTooltip content="Current power interruptions detected across monitored distribution feeders." size="xs" />
                </div>
                <span className="font-bold text-amber-600 dark:text-amber-400">1 Incident Ongoing</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Total Monitored Load</span>
                  <InfoTooltip content="Aggregated contract sanctioned load in kW connected to automated telemetry." size="xs" />
                </div>
                <span className="font-bold text-slate-900 dark:text-slate-100">3,180 kW</span>
              </div>
              <div 
                onClick={() => onNavigate('cost_master')}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Gross Economic Impact</span>
                  <InfoTooltip 
                    content="Cumulative quantified financial damage from downtime, idling, scrap, and restart surge." 
                    calculationDetails="Overhead + Labour + Material Scrap"
                    onViewCalculation={() => onNavigate('cost_master')}
                    size="xs" 
                  />
                </div>
                <span className="font-bold text-slate-900 dark:text-slate-100">₹23,30,000</span>
              </div>
              <div 
                onClick={() => onNavigate('claims')}
                className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 hover:border-sky-400 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-sky-700 dark:text-sky-300 font-sans block uppercase font-bold">Potential Recovery</span>
                  <InfoTooltip 
                    content="Substantiated claimable amount under active insurance and statutory SOP guidelines." 
                    onViewCalculation={() => onNavigate('claims')}
                    size="xs" 
                  />
                </div>
                <span className="font-bold text-sky-800 dark:text-sky-200">₹17,00,000</span>
              </div>
              <div 
                onClick={() => onNavigate('claims')}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-teal-400 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Open Claims</span>
                  <InfoTooltip content="Prepared dockets and compensation files ready for submission to insurer or CGRF." size="xs" />
                </div>
                <span className="font-bold text-teal-700 dark:text-teal-400">1 Dossier Ready</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============================================================ */}
      {/* SECTION 2 — POWER AVAILABILITY AND GRID STATUS (REQUIREMENT 2) */}
      {/* ============================================================ */}
      {active ? (
        <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-4 h-4 rounded-full bg-amber-500 animate-ping shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-mono tracking-wider font-bold text-amber-800 dark:text-amber-300">
                    Active Interruption Ongoing
                  </span>
                  <Badge status="in_progress" label="Tracking Feeder" />
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {active.outageType.replace(/_/g, ' ').toUpperCase()} · Incident #{active.id}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 block">Downtime Duration</span>
                <span className="text-2xl font-bold font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                  {formatDurationMinutes(activeDurationTick)}
                </span>
              </div>
              <Button
                size="md"
                variant="primary"
                onClick={() => setRestoringOutage(active)}
              >
                Mark Power Restored
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-amber-200/80 dark:border-amber-900/60 text-xs font-mono">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase">Connection</span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold truncate block">Indiranagar Factory Feeder #04</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase">Interruption Start</span>
              <span className="text-slate-800 dark:text-slate-200">
                {new Date(active.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase">Corroborated Reports</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                {active.corroboratedReportsCount || 1} Neighboring Consumers
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase">Estimated Restoration</span>
              <span className="text-slate-800 dark:text-slate-200">
                {active.estimatedRestorationTime ? new Date(active.estimatedRestorationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Assessment in progress'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Positive, energetic nominal power status card */
        <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50/50 to-sky-50 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 shadow-2xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-mono font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                  Power Available · Grid Restored
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {isFactoryContext ? 'Main Factory Line — 11kV Feeder Nominal' : 'All Electricity Connections Nominal'}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                <span>Utility: <strong>BESCOM / MSEDCL</strong></span>
                <span>·</span>
                <span>Active Meters: <strong>{summary?.connectionsCount || 2} Connected</strong></span>
                <span>·</span>
                <span>Last Outage: <strong>Yesterday (2h 14m, Restored)</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onNavigate('connections')}
            >
              Manage Meters
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('report_outage')}
            >
              Report Power Dip
            </Button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SECTION 3 — KPI SUMMARY CARDS (REQUIREMENT 3) */}
      {/* ============================================================ */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          label="Grid Reliability"
          value="98.4%"
          subtext="Past 30 days"
          trend={{ value: '+0.6%', isPositive: true }}
          progress={98.4}
          accentColor="teal"
          icon={<ShieldCheck className="w-4 h-4" />}
          infoTooltip="Percentage of scheduled operating hours that feeder power remained stable and uninterrupted over the past 30 days."
          calculationDetails="Nominal Run Hours / Total Operating Hours × 100"
          onClick={() => onNavigate('reliability')}
        />
        <StatCard
          label="Outages This Month"
          value={summary?.outagesThisMonth || 3}
          unit="Events"
          subtext="Avg duration 42m"
          accentColor="blue"
          icon={<Clock className="w-4 h-4" />}
          infoTooltip="Total corroborated power interruption events recorded by utility telemetry meters."
          onClick={() => onNavigate('active_outages')}
        />
        <StatCard
          label="Total Downtime"
          value={formatDurationMinutes(summary?.totalOutageDurationMinutes || 320)}
          subtext="Audited feeder logs"
          accentColor="amber"
          icon={<Activity className="w-4 h-4" />}
          infoTooltip="Audited cumulative outage duration logged across all monitored connection points in the active cycle."
          onClick={() => onNavigate('outage_history')}
        />
        <StatCard
          isEstimate
          label={isFactoryContext ? "Estimated Business Impact" : "Estimated Downtime Loss"}
          value={isFactoryContext ? "₹2.38L" : "₹7,500"}
          subtext="Production & equipment"
          estimateNote="Analytical model"
          accentColor="purple"
          icon={<DollarSign className="w-4 h-4" />}
          infoTooltip="Quantified financial losses from idling machines, scrap generation, and unabsorbed overheads."
          calculationDetails="Overhead + Labour + Material Scrap"
          onViewCalculation={() => onNavigate('cost_master')}
          onClick={() => onNavigate('cost_master')}
        />
        <StatCard
          isEstimate
          label="Potential Recovery"
          value={isFactoryContext ? "₹1.42L" : "₹250"}
          subtext="Policy & SERC rules"
          estimateNote="Subject to claim"
          accentColor="emerald"
          icon={<Scale className="w-4 h-4" />}
          infoTooltip="Sum of eligible insurance payouts and SERC regulatory statutory penalties."
          onViewCalculation={() => onNavigate('claims')}
          onClick={() => onNavigate('claims')}
        />
        <StatCard
          label="Open Issues"
          value="1"
          unit="Active"
          subtext="CGRF compensation"
          trend={{ value: '1 in review', isPositive: true }}
          accentColor="slate"
          icon={<FileText className="w-4 h-4" />}
          infoTooltip="Active claim dossiers or CGRF consumer grievance petitions currently awaiting settlement."
          onClick={() => onNavigate('grievances')}
        />
      </div>

      {/* ============================================================ */}
      {/* SECTION 4 — ECONOMIC IMPACT & LOSS QUANTIFICATION (REQUIREMENT 4) */}
      {/* ============================================================ */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-mono tracking-wider font-bold text-sky-600 dark:text-sky-400">
                Economic Impact & Loss Quantification
              </span>
              <InfoTooltip 
                content="Standardized industrial downtime loss model parameterized with plant-specific equipment and labour rates."
                calculationDetails="Idling + Scrap + Purge + Overtime"
                onViewCalculation={() => onNavigate('cost_master')}
                size="xs" 
              />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
              {isFactoryContext ? 'Industrial Production Loss & Operational Downtime' : 'Household & Commercial Energy Interruption Impact'}
            </h3>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-500 dark:text-slate-400 block font-mono">Estimated Total Loss</span>
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
              ₹{economicTotal.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Visual Proportional Breakdown Bar */}
        <ComparisonBar
          segments={[
            { id: 'prod', label: 'Production Output Loss', value: isFactoryContext ? 180000 : 5200, color: '#0284c7' },
            { id: 'spoilage', label: 'Material Spoilage', value: isFactoryContext ? 28000 : 1400, color: '#f59e0b' },
            { id: 'labour', label: 'Idled Labour Cost', value: isFactoryContext ? 20000 : 600, color: '#0d9488' },
            { id: 'restart', label: 'Equipment Restart & Surges', value: isFactoryContext ? 10000 : 300, color: '#8b5cf6' }
          ]}
          totalLabel="Total Quantified Downtime Loss"
          valuePrefix="₹"
          showLegend={true}
          onSegmentClick={(seg) => {
            if (seg.id === 'prod') onNavigate('production_rates');
            else if (seg.id === 'spoilage') onNavigate('material_prices');
            else if (seg.id === 'labour') onNavigate('labour_rates');
            else if (seg.id === 'restart') onNavigate('equipment_assets');
          }}
        />

        {/* Breakdown Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          <div 
            onClick={() => onNavigate('production_rates')}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1 hover:border-sky-300 dark:hover:border-sky-700 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-semibold">
                Production Loss
                <InfoTooltip content="Lost manufacturing output value based on unit cycle time, active workcells, and gross margin per piece." size="xs" />
              </span>
              <span className="w-2 h-2 rounded-full bg-sky-500" />
            </div>
            <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
              {isFactoryContext ? '₹1,80,000' : '₹5,200'}
            </div>
            <div className="text-[11px] font-mono text-sky-600 dark:text-sky-400">
              75% of total loss · Click to edit rate
            </div>
          </div>

          <div 
            onClick={() => onNavigate('material_prices')}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1 hover:border-amber-300 dark:hover:border-amber-700 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-semibold">
                Material Spoilage
                <InfoTooltip content="Work-in-progress scrapped inside heated barrels, curing chambers, or cold refrigeration units." size="xs" />
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-500" />
            </div>
            <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
              {isFactoryContext ? '₹28,000' : '₹1,400'}
            </div>
            <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
              12% of total loss · Click to edit inventory
            </div>
          </div>

          <div 
            onClick={() => onNavigate('labour_rates')}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1 hover:border-teal-300 dark:hover:border-teal-700 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-semibold">
                Idled Labour
                <InfoTooltip content="Direct operator and technician wages accrued during involuntary downtime and unplanned idle shifts." size="xs" />
              </span>
              <span className="w-2 h-2 rounded-full bg-teal-500" />
            </div>
            <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
              {isFactoryContext ? '₹20,000' : '₹600'}
            </div>
            <div className="text-[11px] font-mono text-teal-600 dark:text-teal-400">
              8% of total loss · Click to edit shift wages
            </div>
          </div>

          <div 
            onClick={() => onNavigate('equipment_assets')}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1 hover:border-purple-300 dark:hover:border-purple-700 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-semibold">
                Restart & Surges
                <InfoTooltip content="Purging raw resins, re-calibrating CNC axis offsets, and initial surge power consumption during restart." size="xs" />
              </span>
              <span className="w-2 h-2 rounded-full bg-purple-500" />
            </div>
            <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
              {isFactoryContext ? '₹10,000' : '₹300'}
            </div>
            <div className="text-[11px] font-mono text-purple-600 dark:text-purple-400">
              5% of total loss · Click to view assets
            </div>
          </div>
        </div>

        {/* Clear Legal / Analytical Disclaimer Note */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">
            <strong>Analytical Estimation Notice:</strong> Economic impacts are calculated from reported plant operating rates and standard machinery downtime models. PowerGuard does not guarantee financial recovery; actual compensation is determined by applicable insurance policies, DISCOM standard of performance charters, and judicial tribunals.
          </span>
        </div>
      </div>

      {/* ============================================================ */}
      {/* SECTION 5 — CHARTS & VISUAL ANALYTICS (DISPLAYED AFTER SECTIONS 1-4) */}
      {/* ============================================================ */}
      
      {/* Toast Notification */}
      {dashboardToast && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-2xl text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{dashboardToast}</span>
          </div>
          <button onClick={() => setDashboardToast(null)} className="text-emerald-700 dark:text-emerald-300 font-bold hover:underline cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Active Cross-Filter Banner (Requirement 7) */}
      {activeCrossFilter && (
        <div className="p-3 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-2xl text-xs font-mono flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="text-slate-600 dark:text-slate-300 font-sans">Active Cross-Filter Applied:</span>
            <span className="px-2.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 font-bold">
              {activeCrossFilter.label}
            </span>
          </div>
          <button
            onClick={() => setActiveCrossFilter(null)}
            className="text-xs text-sky-600 dark:text-sky-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            Clear Filter ✕
          </button>
        </div>
      )}

      {/* Edit Dashboard Toolbar Banner (When isEditMode is true) */}
      {isEditMode && (
        <div className="p-4 bg-gradient-to-r from-sky-600 to-indigo-600 text-white rounded-2xl shadow-md space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-white/20">
                <Sliders className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="font-bold text-sm">Dashboard Customization Mode Active</div>
                <div className="text-xs text-white/80">
                  Add custom Power BI-style visuals, resize cards (50%/100%), reorder, or duplicate.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setEditingWidget(null); setIsBuilderModalOpen(true); }}
                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Visual
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleResetDashboard}
                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                icon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset Default
              </Button>
              <Button
                size="sm"
                onClick={handleSaveCurrentLayout}
                className="bg-white text-sky-700 hover:bg-slate-100 font-bold shadow-xs"
                icon={<Check className="w-3.5 h-3.5" />}
              >
                Save Layout
              </Button>
              <button
                onClick={() => setIsEditMode(false)}
                className="p-1.5 text-white/80 hover:text-white rounded-lg cursor-pointer ml-1"
                title="Cancel & Exit"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TWO-COLUMN MAIN ANALYTICS LAYOUT (DOWNTIME BY ROOT CAUSE & FEEDER RELIABILITY TREND) */}
      {(() => {
        const primaryTrendWidget = userDashboard.widgets.find(w => w.id === 'widget-rel-trend-primary');
        const rootCauseWidget = userDashboard.widgets.find(w => w.id === 'widget-root-cause-donut');
        const resolutionDistWidget = userDashboard.widgets.find(w => w.id === 'widget-outage-status-dist');
        const economicSummaryWidget = userDashboard.widgets.find(w => w.id === 'widget-economic-recovery-summary');
        const hasRightWidgets = Boolean(rootCauseWidget || resolutionDistWidget || economicSummaryWidget);
        const isPrimaryFull = primaryTrendWidget?.width === 'full' || !hasRightWidgets;

        if (!primaryTrendWidget && !hasRightWidgets) return null;

        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            
            {/* LEFT COLUMN: PRIMARY LINE CHART VISUALIZATION (~50% WIDTH OR FULL WIDTH) */}
            {primaryTrendWidget && (
              <div className={`p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xs space-y-5 flex flex-col justify-between ${
                isPrimaryFull ? 'lg:col-span-2' : 'lg:col-span-1'
              }`}>
                {/* Edit Mode Toolbar */}
                {isEditMode && (
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs font-mono">
                    <span className="text-sky-600 font-bold">{isPrimaryFull ? '100% Full Width' : '50% Half Width'}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleWidth('widget-rel-trend-primary')}
                        className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                        title="Toggle Width"
                      >
                        {isPrimaryFull ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => { setEditingWidget(primaryTrendWidget); setIsBuilderModalOpen(true); }}
                        className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-sky-600 cursor-pointer"
                        title="Edit Configuration"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDuplicateWidget(primaryTrendWidget)}
                        className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                        title="Duplicate Visual"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteWidget('widget-rel-trend-primary')}
                        className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-600 cursor-pointer"
                        title="Remove Visual"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                          Primary Feeder Trend
                        </span>
                        <InfoTooltip content="Certified monthly 11kV feeder uptime percentage plotted against statutory SERC guaranteed service levels." size="xs" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {primaryTrendWidget.title || 'Monthly Feeder Reliability Trend'}
                      </h3>
                      {primaryTrendWidget.subtitle && (
                        <p className="text-[11px] text-slate-400">{primaryTrendWidget.subtitle}</p>
                      )}
                    </div>

                    {/* Date Range Selector */}
                    <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs font-mono">
                      {(['3m', '6m', '1y'] as const).map(rng => (
                        <button
                          key={rng}
                          onClick={() => setReliabilityRange(rng)}
                          className={`px-3 py-1 rounded-lg transition-all cursor-pointer font-semibold ${
                            reliabilityRange === rng
                              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-2xs font-bold'
                              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          {rng.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Metric Telemetry Row */}
                  <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Current Uptime</span>
                      <span className="text-xl font-extrabold text-sky-600 dark:text-sky-400">98.4%</span>
                      <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">+0.6% MoM</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">KERC / SERC Floor</span>
                      <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
                        {primaryTrendWidget.targetBenchmark ?? 98.0}%
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Statutory Floor</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Compliance Status</span>
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                        <CheckCircle2 className="w-4 h-4" /> Compliant
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Zero Penalty Tier</span>
                    </div>
                  </div>

                  {/* Responsive Line Chart */}
                  <div className="pt-2">
                    <TrendLineChart
                      data={filteredReliabilityData}
                      benchmark={primaryTrendWidget.targetBenchmark ?? 98.0}
                      benchmarkLabel={primaryTrendWidget.targetBenchmarkLabel || "SERC Standard (98.0%)"}
                      lineColor={primaryTrendWidget.color || "#0284c7"}
                      valueSuffix="%"
                      height={220}
                      onPointClick={(pt) => setActiveCrossFilter({ dimension: 'startTime', value: pt.label, label: `Month: ${pt.label}` })}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>Feeder: <strong>11kV Indiranagar Feeder #04</strong></span>
                  <span>Click month point to cross-filter</span>
                </div>
              </div>
            )}

            {/* RIGHT COLUMN: 2 OR 3 COMPACT VISUALIZATIONS (~50% WIDTH) */}
            {hasRightWidgets && (
              <div className={`space-y-6 flex flex-col justify-between ${
                isPrimaryFull ? 'lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 space-y-0' : 'lg:col-span-1'
              }`}>
                
                {/* Top of Right Column: Downtime by Root Cause (Doughnut Chart) */}
                {rootCauseWidget && (
                  <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xs space-y-3">
                    {/* Edit Mode Toolbar */}
                    {isEditMode && (
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 text-xs font-mono">
                        <span className="text-sky-600 font-bold">Doughnut Visual</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => { setEditingWidget(rootCauseWidget); setIsBuilderModalOpen(true); }}
                            className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-sky-600 cursor-pointer"
                            title="Edit Configuration"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicateWidget(rootCauseWidget)}
                            className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                            title="Duplicate Visual"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteWidget('widget-root-cause-donut')}
                            className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-600 cursor-pointer"
                            title="Remove Visual"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center">
                          {rootCauseWidget.title || 'Downtime by Root Cause'}
                          <InfoTooltip content="Root-cause classification generated from corroborating SCADA feeder telemetry and substation log entries." size="xs" />
                        </h4>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">30-Day SCADA Audit</span>
                    </div>

                    <DonutChart
                      centerMetric="5.3h"
                      centerLabel="Audited Loss"
                      size={165}
                      donutThickness={24}
                      data={[
                        { id: 'tx_overload', label: 'Transformer Overload', value: 42, color: rootCauseWidget.color || '#0284c7', subtext: '2h 15m (42%)' },
                        { id: 'cable_fault', label: '11kV Cable Joint Fault', value: 28, color: '#0d9488', subtext: '1h 30m (28%)' },
                        { id: 'monsoon_storm', label: 'Monsoon Wind / Storm', value: 18, color: '#f59e0b', subtext: '58m (18%)' },
                        { id: 'scheduled_maint', label: 'Scheduled Maintenance', value: 12, color: '#64748b', subtext: '38m (12%)' }
                      ]}
                      onSliceClick={(slice) => setActiveCrossFilter({ dimension: 'outageType', value: slice.id || slice.label, label: `Root Cause: ${slice.label}` })}
                    />
                  </div>
                )}

                {/* Middle of Right Column: Outage Resolution Status Distribution (Pie Chart) */}
                {resolutionDistWidget && (
                  <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xs space-y-3">
                    {/* Edit Mode Toolbar */}
                    {isEditMode && (
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 text-xs font-mono">
                        <span className="text-sky-600 font-bold">Pie Visual</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => { setEditingWidget(resolutionDistWidget); setIsBuilderModalOpen(true); }}
                            className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-sky-600 cursor-pointer"
                            title="Edit Configuration"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicateWidget(resolutionDistWidget)}
                            className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                            title="Duplicate Visual"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteWidget('widget-outage-status-dist')}
                            className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-600 cursor-pointer"
                            title="Remove Visual"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        {resolutionDistWidget.title || 'Outage Resolution Status Distribution'}
                        <InfoTooltip content="Certified timestamp closure status across logged power interruption dockets." size="xs" />
                      </h4>
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        4 Certified Events
                      </span>
                    </div>

                    <PieChart
                      size={155}
                      data={[
                        { id: 'restored', label: 'Power Restored & Stabilized', value: 3, color: resolutionDistWidget.color || '#059669', subtext: '3 incidents (75%)' },
                        { id: 'investigation', label: 'Under Verification', value: 1, color: '#f59e0b', subtext: '1 incident (25%)' }
                      ]}
                      onSliceClick={(slice) => setActiveCrossFilter({ dimension: 'status', value: slice.id || slice.label, label: `Status: ${slice.label}` })}
                    />
                  </div>
                )}

                {/* Bottom of Right Column: Economic Impact & Recovery Summary */}
                {economicSummaryWidget && (
                  <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xs space-y-3">
                    {/* Edit Mode Toolbar */}
                    {isEditMode && (
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 text-xs font-mono">
                        <span className="text-sky-600 font-bold">Comparison Visual</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => { setEditingWidget(economicSummaryWidget); setIsBuilderModalOpen(true); }}
                            className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-sky-600 cursor-pointer"
                            title="Edit Configuration"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicateWidget(economicSummaryWidget)}
                            className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                            title="Duplicate Visual"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteWidget('widget-economic-recovery-summary')}
                            className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-600 cursor-pointer"
                            title="Remove Visual"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pb-1">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {economicSummaryWidget.title || 'Economic Loss vs Recovery Summary'}
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          {economicSummaryWidget.subtitle || 'Quantified industrial damage vs admissible insurance baseline'}
                        </p>
                      </div>
                      <div className="text-right font-mono">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          ₹23,30,000
                        </span>
                        <span className="text-[10px] text-slate-400 block">Total Impact</span>
                      </div>
                    </div>

                    <ComparisonBar
                      segments={[
                        { id: 'claim', label: 'Admissible Claim', value: 1700000, color: economicSummaryWidget.color || '#059669' },
                        { id: 'regulatory', label: 'SERC Penalty', value: 210000, color: '#9333ea' },
                        { id: 'deductible', label: 'Self-Borne Deductible', value: 420000, color: '#ef4444' }
                      ]}
                      totalLabel="Total Loss"
                      valuePrefix="₹"
                      onSegmentClick={() => onNavigate('claims')}
                    />
                  </div>
                )}

              </div>
            )}

          </div>
        );
      })()}

      {/* DYNAMIC CUSTOM VISUALS GRID (IF USER ADDED OR CUSTOMIZED WIDGETS) */}
      {userDashboard.widgets.filter(w => !['widget-rel-trend-primary', 'widget-root-cause-donut', 'widget-outage-status-dist', 'widget-economic-recovery-summary'].includes(w.id)).length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-600" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                User-Customized Visual Workspace
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {userDashboard.widgets.length} Active Dashboard Visuals
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {userDashboard.widgets
              .filter(w => !['widget-rel-trend-primary', 'widget-root-cause-donut', 'widget-outage-status-dist', 'widget-economic-recovery-summary'].includes(w.id))
              .map((widget, idx) => (
                <div
                  key={widget.id}
                  className={`p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xs relative group space-y-4 ${
                    widget.width === 'full' ? 'lg:col-span-2' : 'lg:col-span-1'
                  }`}
                >
                  {/* Edit Mode Overlay Toolbar */}
                  {isEditMode && (
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs font-mono">
                      <span className="text-sky-600 font-bold">{widget.width === 'full' ? '100% Width' : '50% Width'}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleMoveWidget(idx, 'up')}
                          className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                          title="Move Earlier"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveWidget(idx, 'down')}
                          className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                          title="Move Later"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleWidth(widget.id)}
                          className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                          title="Toggle Width"
                        >
                          {widget.width === 'full' ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => { setEditingWidget(widget); setIsBuilderModalOpen(true); }}
                          className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-sky-600 cursor-pointer"
                          title="Edit Configuration"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDuplicateWidget(widget)}
                          className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 cursor-pointer"
                          title="Duplicate Visual"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteWidget(widget.id)}
                          className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-600 cursor-pointer"
                          title="Remove Visual"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <UniversalChartRenderer
                    config={widget}
                    activeFilter={activeCrossFilter}
                    onFilterClick={(dim, val) => setActiveCrossFilter({ dimension: dim, value: val, label: `${dim}: ${val}` })}
                  />
                </div>
              ))}
          </div>
        </div>
      )}

      {/* In Edit Mode: Prominent Add Visual Card */}
      {isEditMode && (
        <div
          onClick={() => { setEditingWidget(null); setIsBuilderModalOpen(true); }}
          className="p-8 rounded-3xl border-2 border-dashed border-sky-300 dark:border-sky-800 bg-sky-50/30 dark:bg-sky-950/20 hover:bg-sky-50/70 transition-all flex flex-col items-center justify-center text-center cursor-pointer space-y-2 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Plus className="w-6 h-6" />
          </div>
          <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
            Create New Custom Visual
          </div>
          <p className="text-xs text-slate-500 max-w-md">
            Select any PowerGuard dataset (Outages, Financial Losses, Equipment, Claims, Workforce, Rates) and choose from 10 Power BI-style chart types.
          </p>
        </div>
      )}

      {/* ============================================================ */}
      {/* SECTION 6 — OPERATIONAL AI DISPATCH INTELLIGENCE & SUPERVISORY TELEMETRY */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Integrated AI Energy Intelligence Insight */}
        <div className="p-6 bg-gradient-to-br from-sky-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/60 border border-sky-200/80 dark:border-slate-800 rounded-3xl shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-sky-600/10 flex items-center justify-center text-sky-600 dark:text-sky-400">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Operational AI Insights
              </h4>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>Peak Evening Tripping Pattern</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                  84% of your historical feeder interruptions occur between <strong>6:00 PM and 9:00 PM</strong> during commercial air conditioning load spikes.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Restoration Speed Metric</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                  Average line repair on Feeder #04 was <strong>38 minutes faster</strong> than the regional DISCOM district benchmark.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('ai_analytics')}
            className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Open Predictive Intelligence Suite</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Substation Feeder Supervisory Telemetry */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-teal-600/10 flex items-center justify-center text-teal-600 dark:text-teal-400">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Substation Feeder Telemetry
                </h4>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                SCADA Nominal
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-0.5">
                <span className="text-[10px] text-slate-400 uppercase font-sans">Bus Voltage</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100">11.2 kV</span>
                <span className="text-[10px] text-emerald-600 block">Balanced 3-Phase</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-0.5">
                <span className="text-[10px] text-slate-400 uppercase font-sans">Power Factor</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100">0.96 Lag</span>
                <span className="text-[10px] text-emerald-600 block">APFC Active</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-0.5">
                <span className="text-[10px] text-slate-400 uppercase font-sans">Feeder Load</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100">68% Capacity</span>
                <span className="text-[10px] text-sky-600 block">320A / 470A Rated</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-0.5">
                <span className="text-[10px] text-slate-400 uppercase font-sans">Harmonic THD</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100">2.8%</span>
                <span className="text-[10px] text-emerald-600 block">&lt; 5.0% IEEE Standard</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-mono text-[11px]">Substation: 66/11kV Peenya Industrial</span>
            <Button size="sm" variant="outline" onClick={() => onNavigate('power_quality')}>
              Power Quality Telemetry →
            </Button>
          </div>
        </div>

      </div>

      

{/* ============================================================ */}
      {/* SECTION 7 — INSURANCE INTELLIGENCE & CLAIM READINESS */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Insurance Coverage Intelligence */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center">
                Insurance Coverage Intelligence
                <InfoTooltip 
                  content="Automated mapping of uploaded business interruption policy terms against corroborated grid outage logs." 
                  size="xs" 
                />
              </h3>
            </div>
            <Badge status="policy_active" label="Policy Active" />
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Relevant Policy Clause:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Public Utilities Service Interruption (Electricity)</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Applicability Status:</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">Potentially Applicable</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Time Deductible / Waiting Period:</span>
              <span className="text-slate-800 dark:text-slate-200">24 Hours (Accrued: 11h 42m)</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Potential Claim Recovery:</span>
              <span className="text-sky-700 dark:text-sky-400 font-bold">₹{potentialClaim.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-[11px] text-slate-400 italic">Analysis strictly advisory</span>
            <Button size="sm" variant="outline" onClick={() => onNavigate('insurance')}>
              Inspect Policy Terms
            </Button>
          </div>
        </div>

        {/* Claim Readiness Checklist Component */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center">
                Claim Evidence Readiness
                <InfoTooltip 
                  content="Automated readiness scoring of required documents and tamper-evident logs for insurance or CGRF filing." 
                  size="xs" 
                />
              </h3>
            </div>
            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
              82% Complete
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full transition-all duration-700" style={{ width: '82%' }} />
          </div>

          <div className="space-y-3 text-xs">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Available Substantiation Evidence
            </div>
            <div className="space-y-2">
              {[
                'Tamper-evident outage timestamp log',
                '11kV distribution feeder corroboration records',
                'Monthly electricity bill with verified CA Number',
                'Machine telemetry & idle production logs'
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pt-1">
              Missing Documentation (2 Required)
            </div>
            <div className="space-y-2">
              {[
                'DISCOM formal restoration intimation ticket receipt',
                'Production recovery statement signed by plant manager'
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <span className="w-3 h-3 rounded-full border border-amber-500 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              onClick={() => onNavigate('evidence')}
              className="text-xs text-sky-600 dark:text-sky-400 hover:underline font-semibold cursor-pointer"
            >
              Upload Missing Evidence →
            </button>
            <Button size="sm" onClick={() => onNavigate('claims')}>
              Review Claim Dossier
            </Button>
          </div>
        </div>

      </div>

      

      {/* ============================================================ */}
      {/* SECTION 8 — RECENT INTERRUPTION RECORDS & AUDIT TRAIL */}
      {/* ============================================================ */}

      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Recent Interruption Records & Audit Trail
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Certified timestamps used for regulatory compensation and business insurance dockets.
            </p>
          </div>

          <button
            onClick={() => onNavigate('outage_history')}
            className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
          >
            View Full Ledger ({summary?.totalHistoricalOutages || 4}) →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-mono text-[11px] uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Incident ID</th>
                <th className="px-4 py-3">Start Timestamp</th>
                <th className="px-4 py-3">Power Restored</th>
                <th className="px-4 py-3">Audited Downtime</th>
                <th className="px-4 py-3">Typology</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {summary?.recentOutages.map((outage) => (
                <tr key={outage.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                    {outage.id}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                    {new Date(outage.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    <span className="text-slate-400 block text-[10px] font-sans">{new Date(outage.startTime).toLocaleDateString()}</span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                    {outage.restorationTime ? (
                      <>
                        {new Date(outage.restorationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        <span className="text-slate-400 block text-[10px] font-sans">{new Date(outage.restorationTime).toLocaleDateString()}</span>
                      </>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 font-bold">Ongoing</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-900 dark:text-slate-100 font-bold tabular-nums">
                    {formatDurationMinutes(outage.durationMinutes)}
                  </td>
                  <td className="px-4 py-3.5 font-sans text-slate-700 dark:text-slate-300 capitalize">
                    {outage.outageType.replace(/_/g, ' ')}
                  </td>
                  <td className="px-4 py-3.5 font-sans">
                    <Badge status={outage.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right font-sans">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onNavigate('outage_details', outage.id)}
                    >
                      Dossier
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 8. RESTORATION MODAL */}
      <Modal
        isOpen={!!restoringOutage}
        onClose={() => setRestoringOutage(null)}
        title="Confirm Power Restoration"
        subtitle={`Incident #${restoringOutage?.id} · Timestamp Verification`}
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Recording power restoration computes the exact downtime duration for production impact claims and regulatory compensation.
          </p>

          <Input
            label="Restoration Timestamp"
            disabled
            value={new Date().toLocaleString()}
          />

          <Textarea
            label="Restoration Remarks (Optional)"
            placeholder="e.g. Normal 3-phase voltage resumed; machinery lines re-energized without fault."
            value={restorationNotes}
            onChange={e => setRestorationNotes(e.target.value)}
          />

          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-400">
            <strong>Duration Math:</strong> Outage began at {restoringOutage && new Date(restoringOutage.startTime).toLocaleTimeString()}. Committing locked duration to the regulatory audit log.
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" onClick={() => setRestoringOutage(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmRestoration}
              isLoading={isRestoring}
            >
              Confirm Power Restored
            </Button>
          </div>
        </div>
      </Modal>

      {/* 9. BUSINESS PROFILE & 40+ FACTORS MODAL (SECTIONS 2 & 7) */}
      <BusinessProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onSaved={loadData}
      />

      {/* 10. POWER BI-STYLE CUSTOM DASHBOARD BUILDER MODAL */}
      <CustomChartBuilderModal
        isOpen={isBuilderModalOpen}
        onClose={() => { setIsBuilderModalOpen(false); setEditingWidget(null); }}
        onSaveWidget={handleSaveWidget}
        initialConfig={editingWidget}
      />

    </div>
  );
};
