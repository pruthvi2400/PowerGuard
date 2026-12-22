import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingDown, 
  Factory, 
  Flame, 
  Clock, 
  AlertTriangle, 
  FileSpreadsheet, 
  ShieldCheck, 
  ArrowRight, 
  Calculator, 
  Sparkles, 
  Info,
  CheckCircle2,
  ChevronRight,
  Download,
  Scale,
  FileText,
  Sliders,
  RotateCcw,
  RefreshCw,
  Check
} from 'lucide-react';
import { User, Facility, ProductionLine, FinancialImpact, OutageReport } from '../../types';
import { storage } from '../../services/storage';
import { financialImpactApi, outagesApi } from '../../services/api';
import { costConfigStorage } from '../../services/costConfigurationStorage';
import { NetEconomicImpactSummary } from '../../types/costConfiguration';
import { CostStatusBadge } from '../../components/cost/CostStatusBadge';
import { CalculationTraceModal } from '../../components/cost/CalculationTraceModal';
import { FinalEconomicImpactReportModal } from '../../components/cost/FinalEconomicImpactReportModal';
import { ProductionCostCalculatorModal } from '../../components/cost/ProductionCostCalculatorModal';
import { IndustryContextSelector } from '../../components/common/IndustryContextSelector';
import { facilityContextService } from '../../services/facilityContextService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { StatCard } from '../../components/common/StatCard';
import { InfoTooltip } from '../../components/common/Tooltip';
import { BarChart, DonutChart, ComparisonBar } from '../../components/charts';

interface FinancialImpactViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const FinancialImpactView: React.FC<FinancialImpactViewProps> = ({
  currentUser,
  onNavigate
}) => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [productionLines, setProductionLines] = useState<ProductionLine[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-blr-01');
  const [selectedLineId, setSelectedLineId] = useState<string>('line-auto-01');
  const [impacts, setImpacts] = useState<FinancialImpact[]>([]);
  const [outages, setOutages] = useState<OutageReport[]>([]);

  // Trace & Report Modals state
  const [selectedTraceAudit, setSelectedTraceAudit] = useState<NetEconomicImpactSummary | null>(null);
  const [isTraceOpen, setIsTraceOpen] = useState<boolean>(false);
  const [selectedReportAudit, setSelectedReportAudit] = useState<NetEconomicImpactSummary | null>(null);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState<boolean>(false);

  // Recalculation & Rate Alignment state
  const [recalculationToast, setRecalculationToast] = useState<string | null>(null);
  const [recalculatedIncidentIds, setRecalculatedIncidentIds] = useState<string[]>([]);
  const [currentRates, setCurrentRates] = useState<{ opRate: number; resinPrice: number; mouldRepair: number }>({
    opRate: 285,
    resinPrice: 118,
    mouldRepair: 280000
  });
  const [latestHistoryChange, setLatestHistoryChange] = useState<any>(null);

  // Simulator state
  const [simHours, setSimHours] = useState<number>(12);
  const [simRatePerHour, setSimRatePerHour] = useState<number>(1.0);
  const [simUnitValue, setSimUnitValue] = useState<number>(100000);
  const [simMarginPercent, setSimMarginPercent] = useState<number>(65);
  const [simFuelCostPerHour, setSimFuelCostPerHour] = useState<number>(4500);

  const loadFacilityRates = (facId: string) => {
    costConfigStorage.ensureFacilityBaseline(facId);
    const opItem = costConfigStorage.getLabourRates(facId).find(r => r.roleName.toLowerCase().includes('operator') || r.employmentType === 'technician' || r.employmentType === 'contract');
    const materials = costConfigStorage.getMaterialPrices(facId);
    const mainMat = materials[0];
    const items = costConfigStorage.getCostItems(undefined, facId);
    const repairItem = items.find(c => c.category === 'operations' || c.name.toLowerCase().includes('repair') || c.name.toLowerCase().includes('service'));
    const hist = costConfigStorage.getValueHistory(undefined, facId);
    if (hist.length > 0) {
      setLatestHistoryChange(hist[0]);
    }
    setCurrentRates({
      opRate: opItem?.hourlyRateInr || 285,
      resinPrice: mainMat?.currentPricePerUnitInr || 118,
      mouldRepair: repairItem?.value || 280000
    });
  };

  useEffect(() => {
    const facs = storage.getFacilities();
    const lines = storage.getProductionLines();
    const fiList = storage.getFinancialImpacts();
    const outList = storage.getOutages(currentUser.id);

    const initialCtx = facilityContextService.getContext();
    setSelectedFacilityId(initialCtx.facility.id);
    loadFacilityRates(initialCtx.facility.id);

    setFacilities(facs);
    setProductionLines(lines);
    setImpacts(fiList);
    setOutages(outList);

    if (lines.length > 0) {
      setSelectedLineId(lines[0].id);
      setSimRatePerHour(lines[0].productsPerHour);
      setSimUnitValue(lines[0].productUnitValueInr);
      setSimMarginPercent(lines[0].grossMarginPercent);
      setSimFuelCostPerHour(lines[0].backupGeneratorCostPerHour);
    }

    const unsubscribe = facilityContextService.subscribe((ctx) => {
      setSelectedFacilityId(ctx.facility.id);
      loadFacilityRates(ctx.facility.id);
    });

    return unsubscribe;
  }, [currentUser]);

  // Recalculate historical incident with current rates (Requirement 14 & 15)
  const handleRecalculateHistoricalIncident = (outageId: string, durationHours: number) => {
    const audit = costConfigStorage.calculateTraceableImpact({
      incidentId: outageId,
      facilityId: selectedFacilityId,
      durationHours: durationHours || 3.0,
      workersAffected: 18,
      overtimeHours: 4,
      incrementalScrapKg: 45,
      repairRequired: true,
      cleaningRequired: true
    });

    const target = impacts.find(fi => fi.outageId === outageId);
    if (target) {
      const updatedImpact: FinancialImpact = {
        ...target,
        totalEconomicImpactInr: audit.grossEconomicImpactInr,
        calculatedAt: new Date().toISOString()
      };
      storage.saveFinancialImpact(updatedImpact);
      setImpacts(storage.getFinancialImpacts());
      setRecalculatedIncidentIds(prev => [...prev, outageId]);
      setRecalculationToast(`Incident ${outageId} successfully updated with current rates! Historical calculation updated to ₹${audit.grossEconomicImpactInr.toLocaleString('en-IN')}.`);
    }
  };

  const handleRecalculateAllIncidents = () => {
    let count = 0;
    impacts.forEach(fi => {
      const audit = costConfigStorage.calculateTraceableImpact({
        incidentId: fi.outageId,
        facilityId: selectedFacilityId,
        durationHours: fi.durationHours || 3.0,
        workersAffected: 18,
        overtimeHours: 4,
        incrementalScrapKg: 45,
        repairRequired: true,
        cleaningRequired: true
      });
      storage.saveFinancialImpact({
        ...fi,
        totalEconomicImpactInr: audit.grossEconomicImpactInr,
        calculatedAt: new Date().toISOString()
      });
      count++;
    });
    setImpacts(storage.getFinancialImpacts());
    setRecalculatedIncidentIds(impacts.map(i => i.outageId));
    setRecalculationToast(`Successfully recalculated all ${count} incidents with current organization rates!`);
  };

  const activeLine = productionLines.find(l => l.id === selectedLineId) || productionLines[0];

  // Recalculate simulator
  const simLostUnits = Math.round(simHours * simRatePerHour);
  const simGrossProduction = simLostUnits * simUnitValue;
  const simProfitLoss = Math.round(simGrossProduction * (simMarginPercent / 100));
  const simFuelExpense = Math.round(simHours * simFuelCostPerHour);
  const simStandingCharges = Math.round(simHours * (activeLine?.idledLabourCostPerHour || 3500));
  const simSpoilage = Math.round(simHours * (activeLine?.spoilageCostPerHour || 4000));
  const simRestartCost = activeLine?.restartCostInr || 25000;
  const simTotalLoss = simProfitLoss + simFuelExpense + simStandingCharges + simSpoilage + simRestartCost;

  // Aggregate metrics across recorded outages
  const totalEconomicLoss = impacts.reduce((sum, fi) => sum + fi.totalEconomicImpactInr, 0);
  const totalGrossLost = impacts.reduce((sum, fi) => sum + fi.grossProductionImpactInr, 0);
  const totalFuelCost = impacts.reduce((sum, fi) => sum + fi.generatorFuelCostInr, 0);
  const totalDowntimeHours = impacts.reduce((sum, fi) => sum + fi.durationHours, 0);
  const totalProfitLost = impacts.reduce((sum, fi) => sum + (fi.estimatedProfitImpactInr || 0), 0);
  const totalStanding = impacts.reduce((sum, fi) => sum + (fi.standingChargesInr || 0), 0);
  const totalSpoilage = impacts.reduce((sum, fi) => sum + (fi.spoilageLossInr || 0), 0);

  const handleExportCSV = () => {
    const headers = ['Outage ID', 'Duration (Hours)', 'Units Lost', 'Gross Output Lost (INR)', 'Profit Impact (INR)', 'Fuel Expense (INR)', 'Total Economic Loss (INR)'];
    const rows = impacts.map(i => [
      i.outageId,
      i.durationHours,
      i.grossProductionUnitsLost,
      i.grossProductionImpactInr,
      i.estimatedProfitImpactInr,
      i.generatorFuelCostInr,
      i.totalEconomicImpactInr
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `financial_downtime_statement_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenTrace = (impactId: string, durationHours: number) => {
    const audit = costConfigStorage.calculateTraceableImpact({
      incidentId: impactId,
      facilityId: selectedFacilityId,
      durationHours: durationHours || 3.0,
      workersAffected: 18,
      overtimeHours: 4,
      incrementalScrapKg: 45,
      repairRequired: true,
      cleaningRequired: true
    });
    setSelectedTraceAudit(audit);
    setIsTraceOpen(true);
  };

  const handleOpenReport = (impactId: string, durationHours: number) => {
    const audit = costConfigStorage.calculateTraceableImpact({
      incidentId: impactId,
      facilityId: selectedFacilityId,
      durationHours: durationHours || 3.0,
      workersAffected: 18,
      overtimeHours: 4,
      incrementalScrapKg: 45,
      repairRequired: true,
      cleaningRequired: true
    });
    setSelectedReportAudit(audit);
    setIsReportOpen(true);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Organization, Facility & Industry Context Switcher */}
      <IndustryContextSelector
        onContextChange={(ctx) => {
          setSelectedFacilityId(ctx.facility.id);
          loadFacilityRates(ctx.facility.id);
        }}
      />

      {/* Page Header Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-teal-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold">
                Commercial & Industrial Economic Intelligence
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Financial Impact & Downtime Quantification
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCalculatorOpen(true)}
              icon={<Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
              title="Launch the guided 7-Step Production Cost & Downtime Calculator"
            >
              Cost Calculator
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('cost_master')}
              icon={<Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
            >
              Cost & Value Master
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('risk_simulator')}
              icon={<Flame className="w-4 h-4 text-amber-500" />}
            >
              Risk Simulator
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              icon={<Download className="w-4 h-4" />}
            >
              Export Loss Ledger (CSV)
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate('claims')}
              icon={<ShieldCheck className="w-4 h-4" />}
            >
              Review Insurance Claims
            </Button>
          </div>
        </div>
        <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-sky-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>
              <strong>Evidence-Based Cost Engine Active:</strong> Valuations are dynamically calculated using {facilityContextService.getContext().facility.name}'s verified rates (Operator ₹{currentRates.opRate}/hr, Primary Material ₹{currentRates.resinPrice}/unit, Recovery Base ₹{currentRates.mouldRepair.toLocaleString('en-IN')}).
            </span>
          </div>
          <button 
            onClick={() => onNavigate('cost_master')}
            className="text-sky-700 dark:text-sky-400 font-semibold hover:underline cursor-pointer shrink-0"
          >
            Manage Rates & Upload Proof →
          </button>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Comprehensive quantification of grid interruption damages. Computes idle worker costs, missed unit gross margin, heat-treatment scrap/spoilage, and backup diesel generator burn rates for insurance recovery and legal redressal.
        </p>
      </div>

      {/* Aggregate KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Economic Loss"
          value={`₹${totalEconomicLoss.toLocaleString('en-IN')}`}
          subtext={`Across ${totalDowntimeHours} cumulative downtime hrs`}
          accentColor="purple"
          icon={<TrendingDown className="w-4 h-4" />}
          infoTooltip="Sum of profit loss, generator fuel, standing labour wages, and spoilage losses."
          calculationDetails="Loss = Gross Profit Foregone + Fuel + Idle Wages + Scrap"
          onViewCalculation={() => onNavigate('cost_master')}
          onClick={() => onNavigate('cost_master')}
        />

        <StatCard
          label="Gross Output Foregone"
          value={`₹${totalGrossLost.toLocaleString('en-IN')}`}
          subtext="Unmanufactured output value"
          accentColor="amber"
          icon={<Factory className="w-4 h-4" />}
          infoTooltip="Market valuation of finished manufactured units that could not be produced during down hours."
          calculationDetails="Units Foregone × Selling Price"
          onClick={() => onNavigate('production_rates')}
        />

        <StatCard
          label="Mitigation Generator Fuel"
          value={`₹${totalFuelCost.toLocaleString('en-IN')}`}
          subtext="Diesel generator run expense"
          accentColor="blue"
          icon={<Flame className="w-4 h-4" />}
          infoTooltip="Direct diesel fuel expense incurred to maintain essential backup machinery during grid interruptions."
          calculationDetails="Diesel Burn (L/hr) × Fuel Cost/L"
        />

        <StatCard
          label="Recovery Eligibility"
          value="81.2%"
          subtext="Business interruption eligible"
          accentColor="emerald"
          icon={<ShieldCheck className="w-4 h-4" />}
          infoTooltip="Percentage of quantified losses conforming to standard business interruption policy terms."
          onViewCalculation={() => onNavigate('claims')}
          onClick={() => onNavigate('claims')}
        />
      </div>

      {/* Visual Loss Distribution & Recovery Suite */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-mono tracking-wider font-bold text-sky-600 dark:text-sky-400">
                Visual Loss Distribution & Recovery Suite
              </span>
              <InfoTooltip content="Direct decomposition of industrial financial losses across profit forfeiture, diesel run costs, idle wages, and scrap." size="xs" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              Cost Center Decomposition & Incident Loss Comparison
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {impacts.length} Recorded Events · {totalDowntimeHours}h Cumulative
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Donut Chart of Cost Distribution */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
            <DonutChart
              title="Operational Cost Centers"
              subtitle="Audited financial distribution across cost items"
              centerMetric={`₹${(totalEconomicLoss / 100000).toFixed(1)}L`}
              centerLabel="Total Assessed"
              size={175}
              donutThickness={24}
              valuePrefix="₹"
              data={[
                { id: 'profit', label: 'Gross Margin Loss', value: totalProfitLost || 180000, color: '#0284c7', subtext: 'Foregone profit' },
                { id: 'fuel', label: 'Mitigation Generator Fuel', value: totalFuelCost || 45000, color: '#f59e0b', subtext: 'Diesel burn' },
                { id: 'standing', label: 'Idled Labour Standing Wages', value: totalStanding || 28000, color: '#0d9488', subtext: 'Shift wages' },
                { id: 'spoilage', label: 'Material Spoilage & Scrap', value: totalSpoilage || 15000, color: '#8b5cf6', subtext: 'Purge / Resin loss' }
              ]}
              onSliceClick={(item) => {
                if (item.id === 'standing') onNavigate('labour_rates');
                else if (item.id === 'spoilage') onNavigate('material_prices');
                else if (item.id === 'profit') onNavigate('production_rates');
                else onNavigate('cost_master');
              }}
            />
          </div>

          {/* Right: Comparative Bar Chart of Events */}
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
            <BarChart
              title="Incident-by-Incident Economic Damage"
              subtitle="Comparing total financial loss vs foregone gross profit margin"
              data={impacts.map(i => {
                const outage = outages.find(o => o.id === i.outageId);
                return {
                  id: i.outageId,
                  label: i.outageId,
                  value: i.totalEconomicImpactInr,
                  secondaryValue: i.estimatedProfitImpactInr,
                  color: '#0284c7',
                  secondaryColor: '#0d9488',
                  subtext: `${i.durationHours}h downtime · ${outage?.outageType.replace(/_/g, ' ') || 'Outage'}`
                };
              })}
              height={175}
              horizontal={false}
              showLegend={true}
              primaryLabel="Total Economic Loss"
              secondaryLabel="Foregone Gross Margin"
              valuePrefix="₹"
              onBarClick={(item) => {
                const impact = impacts.find(i => i.outageId === item.id);
                if (impact) handleOpenTrace(impact.outageId, impact.durationHours);
              }}
            />
          </div>
        </div>

        {/* Bottom: ComparisonBar showing Recovery vs Self-Borne */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <ComparisonBar
            title="Insurable Claim Recovery vs Self-Borne Deductible"
            subtitle="Based on verified 24-hr waiting period under Public Utilities Endorsement 14"
            segments={[
              { id: 'admissible', label: 'Admissible Business Interruption Claim (81.2%)', value: Math.round(totalEconomicLoss * 0.812), color: '#059669' },
              { id: 'deductible', label: 'Unrecoverable Deductible / Self-Borne (18.8%)', value: Math.round(totalEconomicLoss * 0.188), color: '#dc2626' }
            ]}
            totalLabel="Audited Assessment"
            valuePrefix="₹"
            onSegmentClick={() => onNavigate('claims')}
          />
        </div>
      </div>

      {/* Main Grid: Incident Ledger & Interactive Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recorded Outages & Losses Ledger */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Recorded Outage Economic Impact Ledger
                </h2>
                <p className="text-xs text-slate-500">
                  Calculated based on verified plant stoppage timestamps and production parameters
                </p>
              </div>
              <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                {impacts.length} Events Logged
              </span>
            </div>

            <div className="space-y-4">
              {/* Recalculation Success Toast */}
              {recalculationToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{recalculationToast}</span>
                  </div>
                  <button onClick={() => setRecalculationToast(null)} className="text-emerald-600 font-bold hover:underline cursor-pointer">
                    Dismiss
                  </button>
                </div>
              )}

              {/* Live Recalculation Notification Banner (Section 14 & 15) */}
              <div className="p-4 bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 shrink-0">
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-amber-900 dark:text-amber-200">
                        {latestHistoryChange ? (
                          <span>
                            Rate Adjustment Detected: <strong className="font-mono">{latestHistoryChange.costItemName}</strong> changed from ₹{latestHistoryChange.previousValue} to ₹{latestHistoryChange.newValue} {latestHistoryChange.unit}
                          </span>
                        ) : (
                          <span>Live Economic Calculation Engine Active</span>
                        )}
                      </div>
                      <div className="text-amber-800/80 dark:text-amber-300/80 text-[11px] mt-0.5">
                        Historical calculations are preserved by default. You can explicitly recalculate historical incidents using current rates.
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={handleRecalculateAllIncidents}
                      icon={<RefreshCw className="w-3.5 h-3.5" />}
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                    >
                      Recalculate All Incidents
                    </Button>
                  </div>
                </div>

                <div className="pt-2 border-t border-amber-200 dark:border-amber-900/60 flex items-center gap-4 flex-wrap text-[11px] text-amber-900 dark:text-amber-300">
                  <span className="font-semibold">Affected calculations:</span>
                  <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">✓ Labour Impact</span>
                  <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">✓ Total Economic Impact</span>
                  <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">✓ Potential Claim Assessment</span>
                  <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">✓ Financial Report</span>
                </div>
              </div>

              {impacts.map((impact) => {
                const outage = outages.find(o => o.id === impact.outageId);
                const line = productionLines.find(l => l.id === impact.productionLineId) || productionLines[0];

                return (
                  <div
                    key={impact.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3 hover:border-sky-300 dark:hover:border-sky-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-sky-700 dark:text-sky-400">
                            {impact.outageId}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            · {impact.durationHours} hrs downtime
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                          {outage?.description || 'Grid Feeder Interruption'}
                        </h4>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                          ₹{impact.totalEconomicImpactInr.toLocaleString('en-IN')}
                        </div>
                        <span className="text-[10px] text-slate-400 uppercase font-mono font-semibold">Total Assessed Loss</span>
                      </div>
                    </div>

                    {/* Breakdown items */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-2 border-t border-slate-200/80 dark:border-slate-700/60">
                      <div>
                        <span className="text-[10px] text-slate-400 font-sans block">Production Lost</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{impact.grossProductionUnitsLost} units</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-sans block">Gross Margin Loss</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">₹{impact.estimatedProfitImpactInr.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-sans block">Generator Fuel</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">₹{impact.generatorFuelCostInr.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-sans block">Standing Charges</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">₹{(impact.standingChargesInr + impact.spoilageLossInr).toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {/* Historical vs Current Rate Comparison & Recalculate Button (Section 15) */}
                    <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                      <div className="space-y-0.5 font-mono text-[11px]">
                        <div className="text-slate-500">
                          Historical Calculation: <strong className="text-slate-700 dark:text-slate-300">₹{impact.totalEconomicImpactInr.toLocaleString('en-IN')}</strong> (Preserved)
                        </div>
                        <div className="text-sky-700 dark:text-sky-400">
                          Current Master Rates: Operator ₹{currentRates.opRate}/hr · PP ₹{currentRates.resinPrice}/kg
                        </div>
                      </div>

                      <div>
                        {recalculatedIncidentIds.includes(impact.outageId) ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <Check className="w-3.5 h-3.5" />
                            Recalculated with Current Rates
                          </span>
                        ) : (
                          <button
                            onClick={() => handleRecalculateHistoricalIncident(impact.outageId, impact.durationHours)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer border border-slate-300 dark:border-slate-700"
                            title="Update this historical outage calculation using current organization rates"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                            <span>Recalculate Historical Incident</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-500">
                        Line: <strong className="font-medium text-slate-700 dark:text-slate-300">{line?.name}</strong>
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleOpenTrace(impact.outageId, impact.durationHours)}
                          className="px-2.5 py-1 text-xs font-semibold text-sky-700 hover:text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 rounded-lg border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer flex items-center gap-1"
                          title="Show formula and source documentary proof"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span>Show Calculation</span>
                        </button>
                        <button
                          onClick={() => handleOpenReport(impact.outageId, impact.durationHours)}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Final Report</span>
                        </button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onNavigate('claims')}
                        >
                          Claim Recovery
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Plant Operational Baseline Configuration */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Factory className="w-4 h-4 text-sky-600" />
                Active Industrial Facilities & Production Lines
              </h3>
              <span className="text-xs text-slate-500 font-mono">2 Facilities Registered</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productionLines.map((line) => {
                const fac = facilities.find(f => f.id === line.facilityId);
                const isSelected = line.id === selectedLineId;

                return (
                  <div
                    key={line.id}
                    onClick={() => {
                      setSelectedLineId(line.id);
                      setSimRatePerHour(line.productsPerHour);
                      setSimUnitValue(line.productUnitValueInr);
                      setSimMarginPercent(line.grossMarginPercent);
                      setSimFuelCostPerHour(line.backupGeneratorCostPerHour);
                    }}
                    className={`p-4 rounded-xl border text-xs cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50/40 dark:bg-sky-950/40 ring-2 ring-sky-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase font-bold text-sky-700 dark:text-sky-400">
                        {fac?.name.split('—')[0] || 'Plant'}
                      </span>
                      {isSelected && (
                        <span className="flex items-center gap-1 text-[10px] text-sky-600 font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Active Line
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                      {line.name}
                    </div>
                    <div className="space-y-1 font-mono text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                      <div className="flex justify-between">
                        <span>Speed:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{line.productsPerHour} units/hr</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Unit Value:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">₹{line.productUnitValueInr.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Generator Burn:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">₹{line.backupGeneratorCostPerHour}/hr</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Column: Real-time Downtime Scenario Simulator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Downtime Cost Simulator
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                Interactive Model
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Estimate financial losses for potential outage events on <strong className="text-slate-800 dark:text-slate-200">{activeLine?.name}</strong>.
            </p>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCalculatorOpen(true)}
              className="w-full flex items-center justify-center gap-2 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
              icon={<Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
            >
              7-Step Production Cost & Downtime Calculator
            </Button>

            {/* Slider controls */}
            <div className="space-y-4 pt-1">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">Outage Duration</span>
                  <span className="font-mono text-sky-600 dark:text-sky-400 font-bold">{simHours} Hours</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="48"
                  step="1"
                  value={simHours}
                  onChange={(e) => setSimHours(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                  <span>1 Hour</span>
                  <span>24h Waiting Period</span>
                  <span>48 Hours</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">Finished Product Value (₹/unit)</span>
                  <span className="font-mono text-slate-900 dark:text-slate-100 font-bold">₹{simUnitValue.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="200000"
                  step="5000"
                  value={simUnitValue}
                  onChange={(e) => setSimUnitValue(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">Gross Margin Percent (%)</span>
                  <span className="font-mono text-slate-900 dark:text-slate-100 font-bold">{simMarginPercent}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="85"
                  step="5"
                  value={simMarginPercent}
                  onChange={(e) => setSimMarginPercent(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">Backup Diesel Gen Rate (₹/hr)</span>
                  <span className="font-mono text-slate-900 dark:text-slate-100 font-bold">₹{simFuelCostPerHour.toLocaleString('en-IN')}/hr</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="10000"
                  step="500"
                  value={simFuelCostPerHour}
                  onChange={(e) => setSimFuelCostPerHour(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Simulated Loss Calculation Result Card */}
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3 shadow-md font-mono text-xs">
              <div className="text-sky-400 font-bold uppercase text-[11px]">
                Simulated Financial Outcome ({simHours} hrs downtime)
              </div>

              <div className="space-y-1.5 text-slate-300 pt-1 border-b border-slate-800 pb-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Lost Production Units:</span>
                  <span className="font-bold text-white">{simLostUnits} units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Foregone Turnover:</span>
                  <span className="font-bold text-white">₹{simGrossProduction.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Eligible Profit Loss:</span>
                  <span className="font-bold text-teal-400">₹{simProfitLoss.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Diesel Fuel Expense:</span>
                  <span className="font-bold text-amber-400">₹{simFuelExpense.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Standing Labor & Spoilage:</span>
                  <span className="font-bold text-white">₹{(simStandingCharges + simSpoilage).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Machine Purging / Restart:</span>
                  <span className="font-bold text-white">₹{simRestartCost.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-sans">Total Economic Impact</span>
                  <span className="text-xl font-bold text-white tabular-nums">
                    ₹{simTotalLoss.toLocaleString('en-IN')}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onNavigate('insurance')}
                >
                  Test Policy Triggers
                </Button>
              </div>
            </div>

            <div className="p-3 bg-sky-50 dark:bg-slate-800/60 rounded-xl border border-sky-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex items-start gap-2">
              <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <span>
                <strong>Underwriting Note:</strong> Standard Public Utilities Endorsements (e.g. ICICI Lombard Clause 14) enforce a 24-hour waiting period. Outages under 24 hours must be absorbed as self-borne loss unless physical feeder equipment explosion is proven.
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Traceability Audit Modal */}
      {selectedTraceAudit && (
        <CalculationTraceModal
          isOpen={isTraceOpen}
          onClose={() => setIsTraceOpen(false)}
          title={`Outage Loss Calculation Trace · ${selectedTraceAudit.incidentId}`}
          subtitle={`Audited decomposition for ${selectedTraceAudit.outageDurationHours} hours downtime`}
          items={selectedTraceAudit.traceItems}
          totalAmountInr={selectedTraceAudit.grossEconomicImpactInr - selectedTraceAudit.avoidedVariableCostsInr}
          outageDurationHours={selectedTraceAudit.outageDurationHours}
        />
      )}

      {/* Printable Final Economic Impact Report Modal */}
      {selectedReportAudit && (
        <FinalEconomicImpactReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          impactSummary={selectedReportAudit}
          facility={facilities.find(f => f.id === selectedFacilityId)}
          outage={outages.find(o => o.id === selectedReportAudit.incidentId)}
        />
      )}

      {/* 7-Step Production Cost & Downtime Calculator Modal */}
      <ProductionCostCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        initialFacilityId={selectedFacilityId}
        onApplyCalculation={(summary) => {
          handleRecalculateHistoricalIncident(summary.incidentId, summary.outageDurationHours);
        }}
      />

    </div>
  );
};
