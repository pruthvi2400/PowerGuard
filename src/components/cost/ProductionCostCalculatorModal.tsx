/**
 * PowerGuard - 7-Step Production Cost & Downtime Calculator Modal
 * Guided mathematical workflow allowing users to move through Organization,
 * Facility, Industry Profile, Rates, Energy, Materials, Disruption Scope,
 * and Certified Formulaic Breakdown.
 */

import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Building2, 
  Factory, 
  Cpu, 
  Users, 
  Zap, 
  Boxes, 
  AlertTriangle, 
  FileText, 
  X, 
  Download,
  RotateCcw,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { facilityContextService, ActiveFacilityContext } from '../../services/facilityContextService';
import { costConfigStorage } from '../../services/costConfigurationStorage';
import { NetEconomicImpactSummary } from '../../types/costConfiguration';
import { Button } from '../common/Button';

interface ProductionCostCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFacilityId?: string;
  onApplyCalculation?: (summary: NetEconomicImpactSummary) => void;
}

export const ProductionCostCalculatorModal: React.FC<ProductionCostCalculatorModalProps> = ({
  isOpen,
  onClose,
  initialFacilityId,
  onApplyCalculation
}) => {
  const [step, setStep] = useState<number>(1);
  const [context, setContext] = useState<ActiveFacilityContext>(() => facilityContextService.getContext());

  // Step 3: Labour Parameters
  const [labourRateInr, setLabourRateInr] = useState<number>(285);
  const [operatorsPerLine, setOperatorsPerLine] = useState<number>(18);
  const [overtimeMultiplier, setOvertimeMultiplier] = useState<number>(1.5);
  const [overtimeHours, setOvertimeHours] = useState<number>(4);

  // Step 4: Machine Energy & Overhead
  const [machineLoadKw, setMachineLoadKw] = useState<number>(180);
  const [tariffRateInr, setTariffRateInr] = useState<number>(8.85);
  const [dgFuelRateInr, setDgFuelRateInr] = useState<number>(3515);

  // Step 5: Materials & Scrap
  const [materialUnitPrice, setMaterialUnitPrice] = useState<number>(118);
  const [materialUnit, setMaterialUnit] = useState<string>('kg');
  const [scrapSalvageRate, setScrapSalvageRate] = useState<number>(25);
  const [incrementalScrapQty, setIncrementalScrapQty] = useState<number>(45);

  // Step 6: Disruption Scope & Production Specs
  const [durationHours, setDurationHours] = useState<number>(3.0);
  const [unitsPerHour, setUnitsPerHour] = useState<number>(120);
  const [sellingPricePerUnit, setSellingPricePerUnit] = useState<number>(450);
  const [variableCostPerUnit, setVariableCostPerUnit] = useState<number>(315);
  const [repairRequired, setRepairRequired] = useState<boolean>(true);
  const [cleaningRequired, setCleaningRequired] = useState<boolean>(true);
  const [repairCostInr, setRepairCostInr] = useState<number>(85000);
  const [cleaningCostInr, setCleaningCostInr] = useState<number>(45000);

  // Output certified calculation
  const [summary, setSummary] = useState<NetEconomicImpactSummary | null>(null);

  // Populate parameters whenever facility or initial context changes
  useEffect(() => {
    const currentCtx = facilityContextService.getContext();
    setContext(currentCtx);

    const facId = initialFacilityId || currentCtx.facility.id;
    const labour = costConfigStorage.getLabourRates(facId);
    const materials = costConfigStorage.getMaterialPrices(facId);
    const prods = costConfigStorage.getProductionRates(facId);
    const tooling = costConfigStorage.getToolingAssets(facId);
    const ops = costConfigStorage.getCostItems('operations', facId);
    const utils = costConfigStorage.getCostItems('utilities', facId);

    if (labour.length > 0) {
      setLabourRateInr(labour[0].hourlyRateInr);
      setOvertimeMultiplier(labour[0].overtimeMultiplier || 1.5);
    }
    if (materials.length > 0) {
      setMaterialUnitPrice(materials[0].currentPricePerUnitInr);
      setMaterialUnit(materials[0].unit);
      setScrapSalvageRate(materials[0].scrapSalvagePricePerUnitInr || 20);
    }
    if (prods.length > 0) {
      setUnitsPerHour(prods[0].unitsPerHour);
      setSellingPricePerUnit(prods[0].sellingPricePerUnitInr);
      setVariableCostPerUnit(prods[0].variableProductionCostPerUnitInr);
    }
    if (tooling.length > 0) {
      setCleaningCostInr(tooling[0].cleaningCostInr || 45000);
    }
    if (ops.length > 0) {
      const rep = ops.find(o => o.name.toLowerCase().includes('repair') || o.name.toLowerCase().includes('overhaul'));
      if (rep) setRepairCostInr(rep.value);
    }
    if (utils.length > 0) {
      const dg = utils.find(u => u.name.toLowerCase().includes('diesel') || u.name.toLowerCase().includes('fuel'));
      if (dg) setDgFuelRateInr(dg.value);
      const el = utils.find(u => u.name.toLowerCase().includes('avoided') || u.name.toLowerCase().includes('tariff'));
      if (el) setTariffRateInr(el.value);
    }
  }, [initialFacilityId, isOpen]);

  // Compute live breakdown for Step 7
  const computeFinalBreakdown = () => {
    const facId = context.facility.id;
    const calc = costConfigStorage.calculateTraceableImpact({
      incidentId: `CALC-${Date.now().toString(36).toUpperCase()}`,
      facilityId: facId,
      durationHours,
      workersAffected: operatorsPerLine,
      overtimeHours,
      incrementalScrapKg: incrementalScrapQty,
      repairRequired,
      cleaningRequired
    });
    setSummary(calc);
  };

  const handleNextStep = () => {
    if (step === 6) {
      computeFinalBreakdown();
    }
    setStep(prev => Math.min(7, prev + 1));
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  if (!isOpen) return null;

  const contributionMarginPerUnit = Math.max(0, sellingPricePerUnit - variableCostPerUnit);
  const lostUnits = Math.round(unitsPerHour * durationHours);
  const lostMarginInr = Math.round(lostUnits * contributionMarginPerUnit);
  const idleLabourInr = Math.round(operatorsPerLine * labourRateInr * durationHours);
  const overtimeLabourInr = Math.round(operatorsPerLine * (labourRateInr * overtimeMultiplier) * overtimeHours);
  const scrapLossInr = Math.round(incrementalScrapQty * Math.max(0, materialUnitPrice - scrapSalvageRate));
  const avoidedElecCostInr = Math.round(machineLoadKw * durationHours * tariffRateInr);
  const dgRunCostInr = Math.round(dgFuelRateInr * durationHours);
  const grossEstimatedLoss = lostMarginInr + idleLabourInr + overtimeLabourInr + scrapLossInr + (repairRequired ? repairCostInr : 0) + (cleaningRequired ? cleaningCostInr : 0) + dgRunCostInr;
  const netEstimatedEconomicImpact = Math.max(0, grossEstimatedLoss - avoidedElecCostInr);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl animate-in fade-in duration-200 my-auto">
        
        {/* MODAL HEADER */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  7-Step Production Cost & Downtime Calculator
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  Step {step} of 7
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Deterministic calculation engine linked directly to {context.organization.code} ({context.facility.name})
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEPPER PROGRESS BAR */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: 'Context' },
              { num: 2, label: 'Industry' },
              { num: 3, label: 'Labour' },
              { num: 4, label: 'Energy' },
              { num: 5, label: 'Materials' },
              { num: 6, label: 'Disruption' },
              { num: 7, label: 'Breakdown' }
            ].map((s) => (
              <div key={s.num} className="flex items-center gap-1.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step === s.num
                    ? 'bg-sky-600 text-white ring-2 ring-sky-500/30'
                    : step > s.num
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}>
                  {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
                </div>
                <span className={`text-[11px] font-semibold hidden sm:inline ${
                  step === s.num ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'
                }`}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* STEP CONTENT CONTAINER */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* STEP 1: ORGANIZATION & FACILITY */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/30 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  1. Current Company & Facility Context
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[11px] text-slate-400 block">Organization</span>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-sky-500" />
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{context.organization.name}</span>
                    </div>
                    <span className="text-xs font-mono text-slate-500">{context.organization.code} • {context.organization.city}</span>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-[11px] text-slate-400 block">Production Facility</span>
                    <div className="flex items-center gap-2">
                      <Factory className="w-4 h-4 text-emerald-500" />
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{context.facility.name}</span>
                    </div>
                    <span className="text-xs font-mono text-slate-500">{context.facility.primaryDiscom}</span>
                  </div>
                </div>

                <div className="p-3 bg-sky-50 dark:bg-sky-950/40 rounded-xl border border-sky-200 dark:border-sky-900 text-xs text-sky-800 dark:text-sky-300">
                  All production economics, machine assets, labour wage ledgers, and raw material purchase invoices are loaded automatically for this facility.
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: INDUSTRY PROFILE & PROCESS */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/30 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  2. Active Industrial Sector Profile
                </span>

                <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-indigo-500" />
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{context.industry.name}</h4>
                    </div>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-semibold">
                      {context.industry.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {context.industry.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {context.industry.processes.map((proc, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                        {proc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Baseline Loss/Hr</span>
                    <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                      ₹{(context.industry.defaultDowntimeCostPerHour || 45000).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Restart Overhead</span>
                    <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                      {context.industry.defaultRestartHours || 3.0} Hours
                    </span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Expected Scrap %</span>
                    <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                      {context.industry.defaultScrapRatePercent || 2.0}%
                    </span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Damage Risk</span>
                    <span className="font-bold font-mono uppercase text-amber-600 dark:text-amber-400">
                      {context.industry.equipmentDamageRisk || 'high'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: HOURLY LABOUR */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/30 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  3. Hourly Direct Labour & Wage Ledger Parameters
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Lead Plant Operator Wage Rate (₹/hour)
                    </label>
                    <input
                      type="number"
                      value={labourRateInr}
                      onChange={(e) => setLabourRateInr(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">Backed by certified payroll ledger</span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Line Operators Affected
                    </label>
                    <input
                      type="number"
                      value={operatorsPerLine}
                      onChange={(e) => setOperatorsPerLine(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">Operators idled during supply disruption</span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Overtime Multiplier (Catch-up shift)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={overtimeMultiplier}
                      onChange={(e) => setOvertimeMultiplier(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Catch-up Overtime Hours
                    </label>
                    <input
                      type="number"
                      value={overtimeHours}
                      onChange={(e) => setOvertimeHours(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-900 flex justify-between items-center text-xs">
                  <span className="text-emerald-800 dark:text-emerald-300 font-semibold">Total Idle & Overtime Labour Burden:</span>
                  <span className="font-mono font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                    ₹{(idleLabourInr + overtimeLabourInr).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: MACHINE ENERGY & OVERHEAD */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/30 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  4. Machine Electrical Load & Energy Tariff
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Average Connected Load (kW)
                    </label>
                    <input
                      type="number"
                      value={machineLoadKw}
                      onChange={(e) => setMachineLoadKw(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Avoided Grid Tariff (₹/kWh)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={tariffRateInr}
                      onChange={(e) => setTariffRateInr(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Backup Generator Fuel (₹/hour)
                    </label>
                    <input
                      type="number"
                      value={dgFuelRateInr}
                      onChange={(e) => setDgFuelRateInr(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900">
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 block font-semibold">Backup DG Operating Expense</span>
                    <span className="font-mono font-bold text-amber-900 dark:text-amber-200 text-sm">
                      +₹{dgRunCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-900">
                    <span className="text-[10px] text-blue-700 dark:text-blue-400 block font-semibold">Avoided Grid Utility Deduction</span>
                    <span className="font-mono font-bold text-blue-900 dark:text-blue-200 text-sm">
                      -₹{avoidedElecCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: RAW MATERIALS & SCRAP */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/30 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  5. Raw Material Valuation & Degradation Purge Loss
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Material Unit Price (₹/{materialUnit})
                    </label>
                    <input
                      type="number"
                      value={materialUnitPrice}
                      onChange={(e) => setMaterialUnitPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Scrap Recovery Value (₹/{materialUnit})
                    </label>
                    <input
                      type="number"
                      value={scrapSalvageRate}
                      onChange={(e) => setScrapSalvageRate(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Incremental Scrap Loss ({materialUnit})
                    </label>
                    <input
                      type="number"
                      value={incrementalScrapQty}
                      onChange={(e) => setIncrementalScrapQty(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-900 flex justify-between items-center text-xs">
                  <span className="text-rose-800 dark:text-rose-300 font-semibold">Net Material Scrap Loss (Purge Loss):</span>
                  <span className="font-mono font-bold text-rose-900 dark:text-rose-200 text-sm">
                    ₹{scrapLossInr.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: DISRUPTION SCOPE & PRODUCTION SPECS */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/30 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  6. Outage Disruption Scope & Production Economics
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Outage Duration (Hours)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Production Speed (Units/Hour)
                    </label>
                    <input
                      type="number"
                      value={unitsPerHour}
                      onChange={(e) => setUnitsPerHour(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Selling Price (₹/Unit)
                    </label>
                    <input
                      type="number"
                      value={sellingPricePerUnit}
                      onChange={(e) => setSellingPricePerUnit(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Variable Cost (₹/Unit)
                    </label>
                    <input
                      type="number"
                      value={variableCostPerUnit}
                      onChange={(e) => setVariableCostPerUnit(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Contribution Margin (₹/Unit)
                    </label>
                    <div className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-mono font-bold">
                      ₹{contributionMarginPerUnit.toLocaleString('en-IN')} / unit
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={repairRequired}
                      onChange={(e) => setRepairRequired(e.target.checked)}
                      className="rounded text-sky-600 w-4 h-4"
                    />
                    <span>Machinery Overhaul / Repair Required (+₹{repairCostInr.toLocaleString('en-IN')})</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={cleaningRequired}
                      onChange={(e) => setCleaningRequired(e.target.checked)}
                      className="rounded text-sky-600 w-4 h-4"
                    />
                    <span>Tooling Decontamination Required (+₹{cleaningCostInr.toLocaleString('en-IN')})</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: FORMULAIC IMPACT BREAKDOWN */}
          {step === 7 && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 uppercase font-mono">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Certified Net Economic Impact Summary
                  </span>
                  <span className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 block">
                    ₹{netEstimatedEconomicImpact.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="text-right text-xs text-slate-500 font-mono">
                  <span>Facility: {context.facility.name}</span>
                  <span className="block text-indigo-600 dark:text-indigo-400 font-bold">{context.industry.name}</span>
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 flex justify-between items-center font-bold">
                  <span className="text-slate-600 dark:text-slate-300">Economic Impact Component</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">Amount (INR)</span>
                </div>

                <div className="p-3 flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">1. Production Output Stoppage (Lost Margin)</span>
                    <span className="text-[11px] text-slate-400 block font-mono">{lostUnits} units × ₹{contributionMarginPerUnit}/unit</span>
                  </div>
                  <span className="font-bold font-mono text-slate-900 dark:text-slate-100">₹{lostMarginInr.toLocaleString('en-IN')}</span>
                </div>

                <div className="p-3 flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">2. Idle Plant Floor Labour Burden</span>
                    <span className="text-[11px] text-slate-400 block font-mono">{operatorsPerLine} operators × ₹{labourRateInr}/hr × {durationHours} hrs</span>
                  </div>
                  <span className="font-bold font-mono text-slate-900 dark:text-slate-100">₹{idleLabourInr.toLocaleString('en-IN')}</span>
                </div>

                <div className="p-3 flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">3. Catch-Up Overtime Recovery Shift</span>
                    <span className="text-[11px] text-slate-400 block font-mono">{operatorsPerLine} operators × ₹{Math.round(labourRateInr * overtimeMultiplier)}/hr × {overtimeHours} OT hrs</span>
                  </div>
                  <span className="font-bold font-mono text-slate-900 dark:text-slate-100">₹{overtimeLabourInr.toLocaleString('en-IN')}</span>
                </div>

                <div className="p-3 flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">4. Raw Material Degradation & Scrap</span>
                    <span className="text-[11px] text-slate-400 block font-mono">{incrementalScrapQty} {materialUnit} × (₹{materialUnitPrice} - ₹{scrapSalvageRate})</span>
                  </div>
                  <span className="font-bold font-mono text-slate-900 dark:text-slate-100">₹{scrapLossInr.toLocaleString('en-IN')}</span>
                </div>

                {repairRequired && (
                  <div className="p-3 flex justify-between items-center">
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">5. Emergency Machinery Servicing & Hydraulic Clearing</span>
                      <span className="text-[11px] text-slate-400 block font-mono">1 invoiced emergency repair job</span>
                    </div>
                    <span className="font-bold font-mono text-slate-900 dark:text-slate-100">₹{repairCostInr.toLocaleString('en-IN')}</span>
                  </div>
                )}

                {cleaningRequired && (
                  <div className="p-3 flex justify-between items-center">
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">6. Tooling Decontamination & Thermal Purge</span>
                      <span className="text-[11px] text-slate-400 block font-mono">Specialist ultrasonic decontamination cycle</span>
                    </div>
                    <span className="font-bold font-mono text-slate-900 dark:text-slate-100">₹{cleaningCostInr.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="p-3 flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">7. Standby Diesel Generator Fuel (500 kVA)</span>
                    <span className="text-[11px] text-slate-400 block font-mono">{durationHours} running hrs @ ₹{dgFuelRateInr}/hr</span>
                  </div>
                  <span className="font-bold font-mono text-slate-900 dark:text-slate-100">₹{dgRunCostInr.toLocaleString('en-IN')}</span>
                </div>

                <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 flex justify-between items-center text-blue-700 dark:text-blue-300">
                  <div>
                    <span className="font-semibold">8. Avoided Utility Power Bill (Direct Deduction)</span>
                    <span className="text-[11px] text-blue-500 block font-mono">{machineLoadKw * durationHours} kWh not drawn × ₹{tariffRateInr}/kWh</span>
                  </div>
                  <span className="font-bold font-mono">-₹{avoidedElecCostInr.toLocaleString('en-IN')}</span>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* MODAL FOOTER */}
        <div className="p-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={handlePrevStep}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors ${
              step === 1 
                ? 'opacity-40 cursor-not-allowed text-slate-400' 
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            {step === 7 ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (summary && onApplyCalculation) {
                      onApplyCalculation(summary);
                    }
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Save & Apply Calculation to Outage Records
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                <span>{step === 6 ? 'Compute Certified Breakdown' : 'Next Step'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
