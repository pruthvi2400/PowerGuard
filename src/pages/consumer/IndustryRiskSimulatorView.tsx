import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Calculator, 
  TrendingDown, 
  ShieldAlert, 
  Clock, 
  Sparkles, 
  Info, 
  CheckCircle2, 
  RotateCcw, 
  Scale, 
  DollarSign, 
  AlertTriangle, 
  Factory, 
  ChevronRight, 
  ArrowRight 
} from 'lucide-react';
import { User } from '../../types';
import { INDUSTRY_PROFILES, getIndustryProfileById } from '../../data/industryProfiles';
import { industryImpactEngine } from '../../services/industryImpactEngine';
import { storage } from '../../services/storage';
import { facilityContextService } from '../../services/facilityContextService';
import { IndustryContextSelector } from '../../components/common/IndustryContextSelector';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { InfoTooltip } from '../../components/common/Tooltip';

interface IndustryRiskSimulatorViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const IndustryRiskSimulatorView: React.FC<IndustryRiskSimulatorViewProps> = ({
  currentUser,
  onNavigate
}) => {
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>(() => facilityContextService.getContext().industry.id || 'plastic_injection');
  const [durationHours, setDurationHours] = useState<number>(2.0);
  const [activeTab, setActiveTab] = useState<'simulator' | 'heatmap'>('simulator');

  useEffect(() => {
    const unsubscribe = facilityContextService.subscribe((ctx) => {
      setSelectedIndustryId(ctx.industry.id);
    });
    return unsubscribe;
  }, []);

  // Custom simulation overrides
  const [simUnitsPerHour, setSimUnitsPerHour] = useState<number>(120);
  const [simUnitPrice, setSimUnitPrice] = useState<number>(450);
  const [simMarginPercent, setSimMarginPercent] = useState<number>(58);
  const [simWorkerCostPerHour, setSimWorkerCostPerHour] = useState<number>(2800);
  const [simGeneratorFuelPerHour, setSimGeneratorFuelPerHour] = useState<number>(4200);

  const customIndustries = storage.getCustomIndustries();
  const allIndustries = [...INDUSTRY_PROFILES, ...customIndustries];
  const industry = getIndustryProfileById(selectedIndustryId);

  // Preset Scenarios (Section 42)
  const presets = [
    {
      id: 'p-plast-2h',
      title: 'Demo: Plastic — 2 Hour Outage',
      industryId: 'plastic_injection',
      duration: 2.0,
      description: 'Molten resin solidifies in runner; 45 kg scrap, mould cavity jamming, thermal soak restart.'
    },
    {
      id: 'p-plast-8h',
      title: 'Demo: Plastic — 8 Hour Extended Outage',
      industryId: 'plastic_injection',
      duration: 8.0,
      description: 'Severe barrel cold freeze, 4.5h tool room cleaning, massive scrap, overtime catch-up shifts.'
    },
    {
      id: 'p-auto-4h',
      title: 'Demo: Automotive — 4 Hour Outage',
      industryId: 'automotive',
      duration: 4.0,
      description: 'Robotic assembly line stoppage, WIP machining ruined, CNC zero-offset recalibration.'
    },
    {
      id: 'p-cold-10h',
      title: 'Demo: Cold Storage — 10 Hour Excursion',
      industryId: 'cold_storage',
      duration: 10.0,
      description: 'Chamber temperature rises from -20°C to -6°C exceeding 3.5h safety window, 18.5% inventory ruined.'
    },
    {
      id: 'p-pharma-excur',
      title: 'Demo: Pharma — Cleanroom Trip',
      industryId: 'pharmaceutical',
      duration: 4.5,
      description: 'HVAC differential pressure loss; sterile batch quarantine testing, HPLC assay clearance.'
    },
    {
      id: 'p-dc-30m',
      title: 'Demo: Data Centre — 30 Min Event',
      industryId: 'data_centre',
      duration: 0.5,
      description: 'UPS battery discharge, cooling chiller soft-start lag, Tier-III customer SLA breach penalties.'
    },
    {
      id: 'p-food-12h',
      title: 'Demo: Food Factory — 12 Hour Refrigeration Fail',
      industryId: 'food_processing',
      duration: 12.0,
      description: 'Deep freeze compressor trip, dough fermentation over-proofing, tunnel oven purge.'
    }
  ];

  const handleApplyPreset = (preset: typeof presets[0]) => {
    setSelectedIndustryId(preset.industryId);
    setDurationHours(preset.duration);
    const ind = getIndustryProfileById(preset.industryId);
    setSimUnitsPerHour(ind.id === 'plastic_injection' ? 120 : ind.id === 'automotive' ? 1 : ind.id === 'data_centre' ? 100 : 50);
    setSimUnitPrice(ind.id === 'plastic_injection' ? 450 : ind.id === 'automotive' ? 100000 : ind.id === 'data_centre' ? 1800 : 2500);
  };

  // Run calculation via Industry Impact Engine
  const simulatedOutage: any = {
    id: `sim-outage-${selectedIndustryId}`,
    userId: currentUser.id,
    connectionId: 'conn-peenya-01',
    outageType: 'complete_blackout',
    startTime: new Date(Date.now() - durationHours * 3600000).toISOString(),
    restorationTime: new Date().toISOString(),
    durationMinutes: Math.round(durationHours * 60),
    description: `Simulated ${durationHours}h grid failure for ${industry.name}`,
    status: 'restored',
    latitude: 13.03,
    longitude: 77.51,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const calculatedImpact = industryImpactEngine.calculate(
    simulatedOutage,
    industry,
    null,
    null,
    {
      id: 'line-sim',
      facilityId: 'fac-sim',
      name: `Simulated Line: ${industry.processes[0] || 'Main Line'}`,
      productsPerHour: simUnitsPerHour,
      productUnitValueInr: simUnitPrice,
      operatingHoursPerDay: 24,
      grossMarginPercent: simMarginPercent,
      idledLabourCostPerHour: simWorkerCostPerHour,
      spoilageCostPerHour: 4500,
      restartCostInr: 25000,
      backupGeneratorCostPerHour: simGeneratorFuelPerHour
    }
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Organization, Facility & Industry Context Switcher */}
      <IndustryContextSelector
        onContextChange={(ctx) => {
          setSelectedIndustryId(ctx.industry.id);
        }}
      />

      {/* Header Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-teal-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold flex items-center">
                Industry Risk Matrix & What-If Consequential Simulator
                <InfoTooltip content="Parametric physics and loss engine calculating scrap rates, mould solidification, cold-chain temperature breaches, and cleanroom recovery." size="xs" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Industry Consequential Loss & Risk Simulator
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('simulator')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'simulator'
                  ? 'bg-sky-600 text-white font-bold shadow-2xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
              }`}
            >
              What-If Simulator
            </button>
            <button
              onClick={() => setActiveTab('heatmap')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'heatmap'
                  ? 'bg-sky-600 text-white font-bold shadow-2xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Sector Risk Heatmap
            </button>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Demonstrates how the physical, operational, and financial consequences of a power interruption diverge across different industrial sectors. Simulates scrap, spoilage, mould cleaning, cleanroom recovery, and generator burn rates.
        </p>
      </div>

      {/* Preset Scenario Selector Bar */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase font-mono block">
          Preset Outage Scenarios
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {presets.slice(0, 4).map(p => (
            <button
              key={p.id}
              onClick={() => handleApplyPreset(p)}
              className="p-3 text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-600 hover:bg-sky-50/30 transition-all cursor-pointer space-y-1 shadow-2xs"
            >
              <div className="font-bold text-xs text-sky-700 dark:text-sky-400">{p.title}</div>
              <p className="text-[11px] text-slate-500 line-clamp-2 leading-tight">{p.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: WHAT-IF SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
                <span>Simulation Parameters</span>
                <span className="text-xs font-mono font-bold text-sky-600">{industry.name}</span>
              </h3>

              {/* Industry Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Target Industry
                </label>
                <select
                  value={selectedIndustryId}
                  onChange={(e) => setSelectedIndustryId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  {allIndustries.map(ind => (
                    <option key={ind.id} value={ind.id}>
                      {ind.name} ({ind.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration Buttons & Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-300">Outage Duration</span>
                  <span className="font-mono text-sky-600 font-bold">{durationHours} Hours</span>
                </div>
                
                {/* Quick duration buttons */}
                <div className="grid grid-cols-6 gap-1 text-[11px] font-mono font-bold">
                  {[0.5, 2, 6, 12, 24, 48].map(h => (
                    <button
                      key={h}
                      onClick={() => setDurationHours(h)}
                      className={`py-1.5 rounded-lg border transition-colors cursor-pointer text-center ${
                        durationHours === h
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {h < 1 ? '30m' : `${h}h`}
                    </button>
                  ))}
                </div>

                <input
                  type="range"
                  min="0.5"
                  max="48"
                  step="0.5"
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg mt-2"
                />
              </div>

              {/* Production and Cost Parameters */}
              <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Production Rate (Units/Hour)</span>
                    <span className="font-mono font-bold">{simUnitsPerHour} units/hr</span>
                  </div>
                  <input
                    type="number"
                    value={simUnitsPerHour}
                    onChange={(e) => setSimUnitsPerHour(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Unit Selling Price (₹)</span>
                    <span className="font-mono font-bold">₹{simUnitPrice.toLocaleString('en-IN')}</span>
                  </div>
                  <input
                    type="number"
                    value={simUnitPrice}
                    onChange={(e) => setSimUnitPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Generator Fuel Burn (₹/hr)</span>
                    <span className="font-mono font-bold">₹{simGeneratorFuelPerHour.toLocaleString('en-IN')}/hr</span>
                  </div>
                  <input
                    type="number"
                    value={simGeneratorFuelPerHour}
                    onChange={(e) => setSimGeneratorFuelPerHour(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
              </div>

              {/* Action */}
              <Button
                variant="primary"
                className="w-full"
                onClick={() => onNavigate('claims')}
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Assess Against Insurance Policies
              </Button>
            </div>
          </div>

          {/* Results Column: 17 Loss Categories & Audit Trail */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Top Aggregate Output Cards (Questions 1 & 2) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2 shadow-md">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                  Question 1: Total Economic Loss to Business
                </span>
                <div className="text-2xl font-bold font-mono text-red-400 tabular-nums">
                  ₹{calculatedImpact.estimatedTotalEconomicImpactInr.toLocaleString('en-IN')}
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  Direct production, physical scrap, spoilage, labor standing charges, and mitigation fuel.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-sky-950 text-white space-y-2 border border-sky-800 shadow-md">
                <span className="text-[10px] uppercase font-mono text-sky-400 font-bold block">
                  Question 2: Potentially Eligible Insurance Loss
                </span>
                <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
                  ₹{calculatedImpact.potentiallyEligibleInsuranceLossInr.toLocaleString('en-IN')}
                </div>
                <p className="text-[11px] text-sky-200 leading-tight">
                  Recognized profit loss and increased cost of working under Public Utilities Endorsement 14.
                </p>
              </div>
            </div>

            {/* Granular 17 Categories Decomposition */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Granular Consequential Loss Breakdown (Section 18)
                </h4>
                <span className="text-xs font-mono text-slate-400">
                  {durationHours} Hours · {industry.code}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Production Margin Loss</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.productionLossInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Scrap / Resin Solidify</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.scrapLossInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Inventory Spoilage</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.spoilageLossInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Idled Labour Standstill</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.labourCostInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Machine Restart / Purge</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.restartCostInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Mould / Cleanroom Wash</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.cleaningCostInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Mitigation Generator Fuel</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.generatorCostInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">SLA / Emergency Penalty</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.emergencyCostInr.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 font-sans block">Overtime Catch-Up Surcharge</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹{calculatedImpact.overtimeInr.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Calculation Audit Trail ("HOW WAS THIS CALCULATED?") */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Info className="w-4 h-4 text-sky-600" />
                Calculation Audit Trail (Section 55 — How Was This Calculated?)
              </h4>

              <div className="space-y-2.5 text-xs font-mono">
                {calculatedImpact.calculationLog.map((log, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sky-700 dark:text-sky-400 font-sans">{log.step}</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {typeof log.value === 'number' ? `₹${log.value.toLocaleString('en-IN')}` : log.value}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-sans">{log.formula}</div>
                    <div className="text-[11px] text-slate-400 italic font-sans">{log.description}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: INDUSTRY RISK HEATMAP (SECTION 40) */}
      {activeTab === 'heatmap' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4 overflow-x-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Cross-Industry Power Outage Vulnerability Heatmap (Section 40)
            </h3>
            <span className="text-xs text-slate-400 font-mono">20 Industrial Sectors Benchmarked</span>
          </div>

          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] uppercase bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                <th className="p-3">Industry</th>
                <th className="p-3">Power Interruption</th>
                <th className="p-3">Equipment Damage</th>
                <th className="p-3">Material / Scrap</th>
                <th className="p-3">Spoilage</th>
                <th className="p-3">Labour Impact</th>
                <th className="p-3">Restart Cost</th>
                <th className="p-3">Business Interruption</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {allIndustries.slice(0, 15).map(ind => {
                const getRiskBadge = (level: string) => {
                  if (level === 'high' || level === 'critical') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300">HIGH</span>;
                  if (level === 'medium' || level === 'moderate') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">MEDIUM</span>;
                  return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">LOW</span>;
                };

                return (
                  <tr key={ind.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-bold font-sans text-slate-900 dark:text-slate-100">{ind.name}</td>
                    <td className="p-3">{getRiskBadge(ind.dependencies.electricity)}</td>
                    <td className="p-3">{getRiskBadge(ind.equipmentDamageRisk)}</td>
                    <td className="p-3">{getRiskBadge(ind.scrapRisk)}</td>
                    <td className="p-3">{getRiskBadge(ind.spoilageRisk)}</td>
                    <td className="p-3">{getRiskBadge('medium')}</td>
                    <td className="p-3">{getRiskBadge(ind.defaultRestartHours > 3 ? 'high' : 'medium')}</td>
                    <td className="p-3">{getRiskBadge('high')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
