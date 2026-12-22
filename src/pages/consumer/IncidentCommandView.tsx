import React, { useState } from 'react';
import { 
  Zap, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Activity, 
  ShieldAlert, 
  ArrowRight, 
  Scale, 
  DollarSign, 
  FileText, 
  Printer, 
  RotateCcw, 
  Sparkles,
  HelpCircle,
  Building2,
  Calendar,
  Layers,
  Cpu,
  Flame,
  Check
} from 'lucide-react';
import { User } from '../../types';
import { powerQualityService } from '../../services/powerQualityService';
import { storage } from '../../services/storage';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { InfoTooltip } from '../../components/common/Tooltip';

interface IncidentCommandViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const IncidentCommandView: React.FC<IncidentCommandViewProps> = ({
  currentUser,
  onNavigate
}) => {
  const [activeIncidentId, setActiveIncidentId] = useState<string>('INC-2026-NASHIK-01');
  const [outageDurationHours, setOutageDurationHours] = useState<number>(3.0);
  const [machinesAffected, setMachinesAffected] = useState<number>(6);
  const [activeTab, setActiveTab] = useState<'timeline' | 'severity' | 'root_cause' | 'recurrence'>('timeline');

  // Compute live severity score
  const severity = powerQualityService.computeSeverityScore({
    durationHours: outageDurationHours,
    financialLossInr: 884395,
    machinesAffectedCount: machinesAffected,
    criticalLoadAffected: true,
    hasHazardousMaterialExposure: false,
    systemsAffectedCount: 4
  });

  // Root cause analysis
  const rootCauses = powerQualityService.evaluateRootCause({
    voltageDropPreceding: true,
    feederTripReported: true,
    internalBreakerTripped: false,
    transformerOilOverheat: false,
    weatherSevere: true
  });

  // Recurrence
  const recurrence = powerQualityService.evaluateRecurrenceLikelihood(5);

  const timelineSteps = [
    {
      time: '14:15:02',
      stage: 'Grid Disturbance Detected',
      desc: '33kV Incomer feeder voltage dropped from 232V to 0V within 120ms. Under-voltage relay tripped.',
      actor: 'Smart Energy Meter / SCADA Incomer',
      badge: 'Automatic',
      done: true
    },
    {
      time: '14:15:08',
      stage: 'Equipment Emergency Stop',
      desc: '6 Injection Moulding presses stopped mid-cycle; barrel heaters lost power. Molten PP polymer crystallized.',
      actor: 'PLC Machine Controller',
      badge: 'Automatic',
      done: true
    },
    {
      time: '14:15:20',
      stage: 'Captive Generator Engaged',
      desc: '750 kVA Diesel Generator started automatically; ATS transferred essential cleanroom chillers.',
      actor: 'Auto Transfer Switch (ATS)',
      badge: 'Automatic',
      done: true
    },
    {
      time: '14:22:00',
      stage: 'Operator Response & Safety Isolation',
      desc: 'Shift supervisor isolated mould hot runner manifolds to prevent thermal degradation shock.',
      actor: 'Ganesh Shinde (Shift Supervisor)',
      badge: 'Manual',
      done: true
    },
    {
      time: '17:15:00',
      stage: 'Grid Supply Restored',
      desc: 'DISCOM Peenya Substation completed 33kV line breaker reclosure. Three-phase power verified normal at 415V.',
      actor: 'DISCOM Operator / Incomer Relays',
      badge: 'Confirmed',
      done: true
    },
    {
      time: '17:35:00',
      stage: 'Machine Purging & Ultrasonic Cleaning',
      desc: 'Purged 45 kg degraded PP polymer from barrel. Completed ultrasonic cavity decontamination.',
      actor: 'Toolroom & Maintenance Team',
      badge: 'Manual',
      done: true
    },
    {
      time: '18:05:00',
      stage: 'Production Resumed & Quality Inspection',
      desc: 'First 50 connector parts inspected via CMM; dimensional tolerances verified within ±0.02mm.',
      actor: 'Quality Assurance Department',
      badge: 'Verified',
      done: true
    },
    {
      time: '18:30:00',
      stage: 'Loss Quantified & Claim Dossier Formulated',
      desc: 'Net Economic Impact calculated at ₹8,84,395 backed by certified payroll and supplier invoices.',
      actor: 'PowerGuard Economic Engine',
      badge: 'Deterministic',
      done: true
    }
  ];

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white rounded-2xl shadow-md border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-mono tracking-wider text-sky-400 font-bold">
                  Active Incident Command Center
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-red-500/20 text-red-300 border border-red-500/30">
                  INCIDENT #{activeIncidentId}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">
                Peenya 33kV Feeder Outage & Thermal Purge Event
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('financial_impact')}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
              icon={<DollarSign className="w-4 h-4 text-emerald-400" />}
            >
              Inspect Financial Loss
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('claims')}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
              icon={<Scale className="w-4 h-4 text-sky-400" />}
            >
              Open Claim Dossier
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate('reports')}
              icon={<FileText className="w-4 h-4" />}
            >
              Generate Official Report
            </Button>
          </div>
        </div>

        {/* Real-time Status Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-xs font-mono">
          <div className="p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Outage Duration</span>
              <InfoTooltip
                title="Duration Measurement"
                content="Timestamp differential between grid disconnection and breaker restoration: 14:15 to 17:15 IST (180 minutes)."
              />
            </div>
            <span className="text-base font-bold text-white block mt-1">
              {outageDurationHours} Hours (180 Mins)
            </span>
          </div>

          <div className="p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Severity Score</span>
              <InfoTooltip
                title="Severity Calculation Formula"
                content="Multi-factor index computed from duration, financial loss threshold, critical machines affected, and hazardous thermal exposure."
                calculationDetails="Score = 0.35(Duration) + 0.30(Loss) + 0.20(Equipment) + 0.15(Safety)"
              />
            </div>
            <span className="text-base font-bold text-red-400 block mt-1">
              {severity.totalScore} / 100 ({severity.severityTier.toUpperCase()})
            </span>
          </div>

          <div className="p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Net Economic Impact</span>
              <InfoTooltip
                title="Economic Loss Sum"
                content="Certified sum of direct idle labor, scrap material purge, captive diesel fuel, and unrecoverable factory overheads."
              />
            </div>
            <span className="text-base font-bold text-emerald-400 block mt-1">
              ₹8,84,395
            </span>
          </div>

          <div className="p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Restoration Status</span>
              <InfoTooltip
                title="Status Verification"
                content="Confirmed by sub-station relay reclosure telemetry and verified by plant floor SCADA at nominal 415V three-phase."
              />
            </div>
            <span className="text-base font-bold text-sky-400 flex items-center gap-1.5 mt-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Restored & Resumed
            </span>
          </div>
        </div>
      </div>

      {/* Command Sub-Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'timeline', label: 'Automated Incident Timeline', icon: Clock },
          { id: 'severity', label: 'Severity Multi-Factor Audit (0-100)', icon: AlertTriangle },
          { id: 'root_cause', label: 'Root Cause Analysis & Signals', icon: HelpCircle },
          { id: 'recurrence', label: 'Feeder Recurrence Pattern', icon: RotateCcw }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive 
                  ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: AUTOMATED INCIDENT TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="space-y-4">
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Chronological Incident Log & Verification Sequence
                </h3>
                <p className="text-xs text-slate-500">
                  From initial breaker trip to full quality clearance and claim compilation.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('evidence_library')}
                icon={<FileText className="w-4 h-4" />}
              >
                Inspect Attached Proof
              </Button>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-sky-200 dark:before:bg-sky-900">
              {timelineSteps.map((step, idx) => (
                <div key={idx} className="relative group">
                  <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-sky-600 border-2 border-white dark:border-slate-900" />
                  
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-400">
                          {step.time}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {step.stage}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 font-semibold">
                        {step.badge}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {step.desc}
                    </p>

                    <div className="text-[11px] text-slate-400 font-mono pt-1">
                      Logged by: {step.actor}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SEVERITY BREAKDOWN (0 - 100) */}
      {activeTab === 'severity' && (
        <div className="space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  PowerGuard 0–100 Outage Severity Algorithm
                </h3>
                <p className="text-xs text-slate-500">
                  Combines 6 objective operational factors. Severity score is strictly operational and does NOT represent insurance approval probability.
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                  {severity.totalScore} / 100
                </span>
                <span className="text-xs uppercase font-mono block text-slate-400 font-bold">
                  Tier: {severity.severityTier}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'Downtime Duration', val: severity.durationFactor, max: 25, desc: '3.0 hours continuous blackout' },
                { label: 'Production Output Loss', val: severity.productionLossFactor, max: 25, desc: '6 Injection moulding cells stopped' },
                { label: 'Equipment Criticality', val: severity.equipmentCriticalityFactor, max: 15, desc: 'Proportional hydraulic valve exposed' },
                { label: 'Financial Quantum', val: severity.financialImpactFactor, max: 15, desc: 'Loss exceeds ₹5,00,000 threshold' },
                { label: 'Safety & Environmental', val: severity.safetyEnvironmentalFactor, max: 10, desc: 'Exhaust purging fumes controlled' },
                { label: 'Systems Affected', val: severity.systemsAffectedFactor, max: 10, desc: 'Compressed air, chiller, press, SCADA' }
              ].map((item, i) => (
                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{item.label}</span>
                    <span className="font-mono font-bold text-sky-700 dark:text-sky-400">{item.val} / {item.max}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className="h-full bg-sky-600 rounded-full" 
                      style={{ width: `${(item.val / item.max) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 block pt-0.5">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ROOT CAUSE ANALYSIS */}
      {activeTab === 'root_cause' && (
        <div className="space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Root Cause Inference & Evidence Grounding
              </h3>
              <p className="text-xs text-slate-500">
                Inference grounded in smart meter waveform telemetry, adjacent facility status, and weather radar signals.
              </p>
            </div>

            <div className="space-y-3">
              {rootCauses.map((rc, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${rc.isConfirmed ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {rc.causeName}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="text-slate-400">Probability:</span>
                      <span className="font-bold text-sky-700 dark:text-sky-400 text-sm">
                        {rc.probability}%
                      </span>
                      {rc.isConfirmed && (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold">
                          Confirmed by DISCOM
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="font-mono text-[10px] uppercase font-bold text-slate-400 block">
                        Supporting Waveform & SCADA Signals
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                        {rc.supportingSignals.map((s, si) => (
                          <li key={si}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1">
                      <span className="font-mono text-[10px] uppercase font-bold text-slate-400 block">
                        Required Audit Verification
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 font-mono bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800">
                        {rc.verificationRequirement}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RECURRENCE */}
      {activeTab === 'recurrence' && (
        <div className="space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Feeder Reliability & Recurrence Pattern Analysis
                </h3>
                <p className="text-xs text-slate-500">
                  Calculated from 90-day historical outage log on Peenya Substation 33kV Feeder-04.
                </p>
              </div>
              <div className="text-right font-mono">
                <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  {recurrence.likelihoodPercent}%
                </span>
                <span className="text-[10px] uppercase text-slate-400 block font-bold">
                  Recurrence Likelihood
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 bg-amber-50/70 dark:bg-amber-950/40 p-3.5 rounded-xl border border-amber-200 dark:border-amber-800 leading-relaxed font-mono">
              {recurrence.assessment}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate('what_if')}
                icon={<Flame className="w-4 h-4" />}
              >
                Simulate BESS Battery Backup Scenario
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('reliability')}
                icon={<Activity className="w-4 h-4" />}
              >
                View CEA SAIDI / SAIFI Benchmarks
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
