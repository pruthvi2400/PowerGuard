import React, { useState } from 'react';
import { 
  Scale, 
  Calculator, 
  FileCheck2, 
  ShieldCheck, 
  BookOpen, 
  HelpCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Select, Input } from '../../components/common/FormFields';
import { InfoTooltip } from '../../components/common/Tooltip';
import { SEED_COMPENSATION_RULES } from '../../services/storage';

export const CompensationEngineView: React.FC = () => {
  const [selectedRuleId, setSelectedRuleId] = useState<string>('rule-kerc-02');
  const [simulatedHours, setSimulatedHours] = useState<number>(5.5);

  const selectedRule = SEED_COMPENSATION_RULES.find(r => r.id === selectedRuleId) || SEED_COMPENSATION_RULES[0];

  // Programmatic statutory compensation calculation
  const excessHours = Math.max(0, simulatedHours - selectedRule.minOutageHoursForCompensation);
  const rawCompensation = Math.round(excessHours * selectedRule.ratePerHourInr);
  const finalCompensationInr = Math.min(selectedRule.dailyMaximumInr, rawCompensation);

  return (
    <div className="space-y-8 pb-12">
      
      {/* Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-teal-50 via-sky-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 border border-teal-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-600/10 border border-teal-600/20 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs uppercase font-mono tracking-wider text-teal-700 dark:text-teal-400 font-bold">Week 3 Architecture</div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Statutory Compensation & Regulatory Redressal Engine
              </h1>
              <InfoTooltip
                title="Compensation Engine"
                content="Rule-based, jurisdiction-aware calculation engine that evaluates outages against state-specific SERC guaranteed standards of performance."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline Architecture Diagram */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
        <h3 className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase font-mono">
          The Decoupled Compensation Pipeline Architecture
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs font-mono text-center">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-sky-600 dark:text-sky-400 font-bold">01. SERC Rules</div>
            <div className="text-[10px] text-slate-500 mt-1">Jurisdiction DB</div>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-sky-600 dark:text-sky-400 font-bold">02. Eligibility</div>
            <div className="text-[10px] text-slate-500 mt-1">Feeder Check</div>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-sky-600 dark:text-sky-400 font-bold">03. Evidence</div>
            <div className="text-[10px] text-slate-500 mt-1">Timestamp Proof</div>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-sky-600 dark:text-sky-400 font-bold">04. Duration</div>
            <div className="text-[10px] text-slate-500 mt-1">Restoration Delta</div>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-sky-600 dark:text-sky-400 font-bold">05. Calculator</div>
            <div className="text-[10px] text-slate-500 mt-1">Caps & Rates</div>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-teal-600 dark:text-teal-400 font-bold">06. CGRF Claim</div>
            <div className="text-[10px] text-slate-500 mt-1">Docket PDF</div>
          </div>
        </div>
      </div>

      {/* Interactive Regulatory Calculator Simulator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Interactive Statutory Claim Simulator</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simulate how any SERC regulatory standard applies to a given outage duration:
          </p>

          <div className="space-y-4 pt-2">
            <Select
              label="Select Regulatory Jurisdiction (SERC)"
              value={selectedRuleId}
              onChange={e => setSelectedRuleId(e.target.value)}
              infoTitle="SERC Regulations"
              infoTooltip="Choose the State Electricity Regulatory Commission charter to apply statutory compensation rates, thresholds, and daily maximums."
              options={SEED_COMPENSATION_RULES.map(r => ({
                value: r.id,
                label: r.sercJurisdiction
              }))}
            />

            <div>
              <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300 mb-1 font-medium">
                <span>Simulated Total Outage Duration</span>
                <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{simulatedHours} Hours</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="12"
                step="0.5"
                value={simulatedHours}
                onChange={e => setSimulatedHours(parseFloat(e.target.value))}
                className="w-full accent-sky-600"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                <span>30 mins</span>
                <span>4 hrs</span>
                <span>8 hrs</span>
                <span>12 hrs</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-1.5 text-slate-600 dark:text-slate-400">
              <div>Regulation: <span className="text-slate-900 dark:text-slate-200 font-semibold">{selectedRule.regulationRef}</span></div>
              <div>Exemption Window: <span className="text-slate-900 dark:text-slate-200 font-semibold">{selectedRule.minOutageHoursForCompensation} hours</span></div>
              <div>Rate: <span className="text-slate-900 dark:text-slate-200 font-semibold">₹{selectedRule.ratePerHourInr} / hour</span></div>
              <div>Daily Ceiling: <span className="text-slate-900 dark:text-slate-200 font-semibold">₹{selectedRule.dailyMaximumInr} / day</span></div>
            </div>
          </div>
        </div>

        {/* Breakdown Panel */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Programmatic Compensation Breakdown</h3>
            
            <div className="space-y-2 font-mono text-xs">
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between">
                <span className="text-slate-500 font-sans">Total Duration:</span>
                <span className="text-slate-900 dark:text-slate-100 font-bold">{simulatedHours} Hours</span>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between">
                <span className="text-slate-500 font-sans">Exempt Allowance:</span>
                <span className="text-slate-900 dark:text-slate-100 font-bold">{selectedRule.minOutageHoursForCompensation} Hours</span>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between">
                <span className="text-slate-500 font-sans">Compensable Excess Time:</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">{excessHours.toFixed(1)} Hours</span>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between">
                <span className="text-slate-500 font-sans">Formula Calculation:</span>
                <span className="text-slate-800 dark:text-slate-200">{excessHours.toFixed(1)}h × ₹{selectedRule.ratePerHourInr}/h = ₹{rawCompensation}</span>
              </div>
            </div>
          </div>

          <div className="p-5 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/40 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs uppercase font-mono text-teal-800 dark:text-teal-400 font-bold block">Statutory Bill Credit Entitlement</span>
              <span className="text-3xl font-extrabold font-mono text-teal-700 dark:text-teal-300">₹{finalCompensationInr} INR</span>
            </div>
            <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400">
              {finalCompensationInr === selectedRule.dailyMaximumInr ? '(Daily Maximum Reached)' : 'Auditable Claim'}
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};
