import React, { useState } from 'react';
import { 
  Flame, 
  Layers, 
  Zap, 
  TrendingDown, 
  Scale, 
  DollarSign, 
  Cpu, 
  RotateCcw, 
  Check, 
  ChevronRight, 
  Leaf, 
  Sliders, 
  Activity,
  FileSpreadsheet
} from 'lucide-react';
import { resilienceEngine } from '../../services/resilienceEngine';
import { WhatIfScenarioResult } from '../../types/intelligence';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { InfoTooltip } from '../../components/common/Tooltip';

export const WhatIfSimulatorView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scenarios' | 'digital_twin' | 'backup_optimization'>('scenarios');
  const [outageDurationHours, setOutageDurationHours] = useState<number>(3.0);
  const [scenarios, setScenarios] = useState<WhatIfScenarioResult[]>(resilienceEngine.runWhatIfComparison(3.0));

  // Digital Twin state
  const [dtActiveMachines, setDtActiveMachines] = useState<number>(6);
  const [dtNominalUnitsPerHour, setDtNominalUnitsPerHour] = useState<number>(120);
  const [dtSellingPrice, setDtSellingPrice] = useState<number>(285);
  const [dtVariableCost, setDtVariableCost] = useState<number>(115);
  const [dtPurgeMinutes, setDtPurgeMinutes] = useState<number>(45);

  const handleSimulateDuration = (newHours: number) => {
    setOutageDurationHours(newHours);
    setScenarios(resilienceEngine.runWhatIfComparison(newHours));
  };

  const dtResult = resilienceEngine.simulateDigitalTwin({
    lineId: 'LINE-PLAST-01',
    nominalUnitsPerHour: dtNominalUnitsPerHour,
    activeMachines: dtActiveMachines,
    outageDurationHours,
    backupCapacityKva: 750,
    restartPurgeMinutes: dtPurgeMinutes,
    scrapPerMachineKg: 7.5,
    shiftHours: 8,
    operatorsPerMachine: 3,
    sellingPricePerUnitInr: dtSellingPrice,
    variableCostPerUnitInr: dtVariableCost
  });

  const backupAlloc = resilienceEngine.optimizeBackupLoads(750);

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-amber-50 via-sky-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20 border border-amber-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-600/10 border border-amber-600/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-amber-700 dark:text-amber-400 font-bold">
                Business Continuity & Digital Twin Engineering
              </div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  What-If Scenario Simulator & Backup Optimization
                </h1>
                <InfoTooltip
                  title="What-If Continuity Simulator"
                  content="Simulates how investments in UPS, captive diesel generators, alternate lines, or BESS diminish downtime, scrap loss, idled labour costs, and net economic risk across custom outage durations."
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">Duration:</span>
            {[1.0, 2.0, 3.0, 6.0, 8.0].map(h => (
              <button
                key={h}
                onClick={() => handleSimulateDuration(h)}
                className={`px-2.5 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                  outageDurationHours === h
                    ? 'bg-amber-600 text-white font-bold border-amber-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Simulator Sub-Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'scenarios', label: '1. What-If Continuity Comparison (5 Scenarios)', icon: Layers },
          { id: 'digital_twin', label: '2. Production Digital Twin Parameters', icon: Cpu },
          { id: 'backup_optimization', label: '3. Backup Power Load Prioritization', icon: Zap }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive 
                  ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-800' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 5 SCENARIOS COMPARISON */}
      {activeTab === 'scenarios' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scenarios.map(sc => (
              <div 
                key={sc.scenarioId}
                className={`p-5 rounded-xl border bg-white dark:bg-slate-900 shadow-2xs space-y-4 transition-all ${
                  sc.backupType === 'ups_and_generator' || sc.backupType === 'hybrid_bess_solar'
                    ? 'border-emerald-300 dark:border-emerald-800/80 ring-1 ring-emerald-500/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase font-bold text-slate-400">
                      Resilience Score
                    </span>
                    <span className="font-mono font-bold text-sm text-sky-700 dark:text-sky-400">
                      {sc.resilienceScore} / 100
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                    {sc.scenarioName}
                  </h3>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs font-mono space-y-2">
                  <div className="flex justify-between text-slate-500">
                    <span>Effective Downtime:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{sc.downtimeHours} Hours</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Units Output Lost:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{sc.productionUnitsLost} units</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Charred Scrap Incurred:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{sc.materialScrapKg} kg</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Fuel / Energy Expense:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">₹{sc.fuelOrEnergyCostInr.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Carbon Footprint:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{sc.carbonEmissionKgCo2} kg CO2e</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-500">Net Economic Loss:</span>
                    <span className="text-base font-bold font-mono text-red-600 dark:text-red-400">
                      ₹{sc.netEconomicLossInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-mono text-slate-400">
                    <span>Potential Claim Recovery:</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      ₹{sc.potentialInsuranceRecoveryInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DIGITAL TWIN PARAMETERS */}
      {activeTab === 'digital_twin' && (
        <div className="space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Interactive Production Line Digital Twin Simulator
              </h3>
              <p className="text-xs text-slate-500">
                Tune live production speeds, restart purges, and machines to observe simulated physical output deficits.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Input
                label="Active Machines / Injection Presses"
                type="number"
                value={dtActiveMachines}
                onChange={e => setDtActiveMachines(parseInt(e.target.value) || 1)}
                infoTitle="Operational Machine Count"
                infoTooltip="Count of operational production lines or heavy injection molding cells drawing load simultaneously."
              />

              <Input
                label="Nominal Output Speed (Units / Hour)"
                type="number"
                value={dtNominalUnitsPerHour}
                onChange={e => setDtNominalUnitsPerHour(parseInt(e.target.value) || 10)}
                infoTitle="Nominal Line Speed"
                infoTooltip="Standard target unit manufacturing yield per machine per hour under uninterrupted electrical grid power."
              />

              <Input
                label="Selling Price per Unit (₹)"
                type="number"
                value={dtSellingPrice}
                onChange={e => setDtSellingPrice(parseFloat(e.target.value) || 10)}
                infoTitle="Wholesale Realization"
                infoTooltip="Finished good wholesale realization price used to calculate gross production revenue lost during downtime."
              />

              <Input
                label="Variable Unit Cost (₹)"
                type="number"
                value={dtVariableCost}
                onChange={e => setDtVariableCost(parseFloat(e.target.value) || 5)}
                infoTitle="Variable Operating Cost"
                infoTooltip="Direct raw material and consumables cost saved or lost per unit during manufacturing disruptions."
              />
            </div>

            {/* Simulated Digital Twin Results */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Expected 8-hr Shift Output</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {dtResult.expectedNominalUnits} units
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Actual Output with Outage</span>
                <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  {dtResult.actualOutputUnits} units
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Total Output Deficit</span>
                <span className="text-base font-bold text-red-600 dark:text-red-400">
                  - {dtResult.outputDeficitUnits} units
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Net Margin Loss</span>
                <span className="text-base font-bold text-red-600 dark:text-red-400">
                  ₹{dtResult.netMarginLostInr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BACKUP LOAD OPTIMIZATION */}
      {activeTab === 'backup_optimization' && (
        <div className="space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Intelligent Generator & UPS Load Shedding Optimization
                  </h3>
                  <InfoTooltip
                    title="Load Shedding Hierarchy"
                    content="Automatically allocates captive generator capacity across critical vs discretionary circuits according to tiered industrial shutdown safety thresholds."
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Allocates 750 kVA captive generator capacity across critical vs discretionary industrial circuits.
                </p>
              </div>
              <div className="text-right font-mono">
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {backupAlloc.criticalLoadPreservedKw} kW Supported
                </span>
                <span className="text-[10px] text-slate-400 block">
                  Autonomy: {backupAlloc.backupDurationHoursAtFullTank} Hours @ 38 L/hr
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {backupAlloc.loadAllocations.map((alloc, idx) => (
                <div 
                  key={idx}
                  className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${alloc.supported ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {alloc.category}
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      alloc.priority === 'Critical' 
                        ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' 
                        : alloc.priority === 'High' 
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}>
                      {alloc.priority}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 font-mono">
                    <span className="text-slate-600 dark:text-slate-300 font-bold">{alloc.loadKw} kW</span>
                    <span className={`font-semibold ${alloc.supported ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {alloc.supported ? 'Supported' : 'Shed / Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
