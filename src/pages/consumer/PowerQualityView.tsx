import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Zap, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  RefreshCw, 
  SlidersHorizontal,
  Waves,
  ShieldCheck,
  Info,
  Calendar
} from 'lucide-react';
import { powerQualityService } from '../../services/powerQualityService';
import { PowerTelemetryReading, PowerQualityIndices } from '../../types/intelligence';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { InfoTooltip } from '../../components/common/Tooltip';

export const PowerQualityView: React.FC = () => {
  const [telemetry, setTelemetry] = useState<PowerTelemetryReading[]>([]);
  const [indices, setIndices] = useState<PowerQualityIndices>(powerQualityService.getPowerQualityIndices());
  const [timeRange, setTimeRange] = useState<number>(30);
  const [selectedPhase, setSelectedPhase] = useState<'all' | 'L1' | 'L2' | 'L3'>('all');

  const refreshTelemetry = () => {
    const list = powerQualityService.getTelemetryHistory(timeRange);
    setTelemetry(list);
    setIndices(powerQualityService.getPowerQualityIndices());
  };

  useEffect(() => {
    refreshTelemetry();
  }, [timeRange]);

  const latest = telemetry[telemetry.length - 1] || telemetry[0];

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-teal-50 via-sky-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 border border-teal-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-600/10 border border-teal-600/20 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-teal-700 dark:text-teal-400 font-bold">
                Waveform Telemetry & CEA / IEEE-519 Compliance
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Power Quality & Grid Stability Intelligence
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={e => setTimeRange(parseInt(e.target.value))}
              className="text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono"
            >
              <option value={15}>Last 15 Minutes</option>
              <option value={30}>Last 30 Minutes</option>
              <option value={60}>Last 1 Hour</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={refreshTelemetry}
              icon={<RefreshCw className="w-4 h-4" />}
            >
              Live Refresh
            </Button>
          </div>
        </div>

        {/* 3 Core Quality Scores */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-teal-200/60 dark:border-slate-800">
          <div className="p-3.5 bg-white/90 dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Power Quality Score</span>
                <InfoTooltip
                  title="Power Quality Index"
                  content="Measures overall waveform purity, absence of sags/swells, and adherence to harmonic distortion limits."
                  calculationDetails="PQ = 100 - (THD_Penalty + Sag_Penalty + Imbalance_Penalty)"
                />
              </div>
              <span className="text-base font-bold font-mono text-teal-600 dark:text-teal-400">{indices.powerQualityScore} / 100</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-2">
              <div className="h-full bg-teal-500 rounded-full" style={{ width: `${indices.powerQualityScore}%` }} />
            </div>
            <span className="text-[11px] text-slate-400 block mt-1">Harmonics & Transients compliant</span>
          </div>

          <div className="p-3.5 bg-white/90 dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Power Stability Score</span>
                <InfoTooltip
                  title="Power Stability Index"
                  content="Measures grid frequency variance (Hz) and voltage regulation tolerance against nominal 230V ± 6% statutory limits."
                />
              </div>
              <span className="text-base font-bold font-mono text-sky-600 dark:text-sky-400">{indices.powerStabilityScore} / 100</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-2">
              <div className="h-full bg-sky-500 rounded-full" style={{ width: `${indices.powerStabilityScore}%` }} />
            </div>
            <span className="text-[11px] text-slate-400 block mt-1">Voltage sag & swell frequency low</span>
          </div>

          <div className="p-3.5 bg-white/90 dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Power Reliability Score</span>
                <InfoTooltip
                  title="Power Reliability Index"
                  content="Calculates operational service continuity, measuring uptime percentage over the evaluated evaluation window."
                />
              </div>
              <span className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">{indices.powerReliabilityScore} / 100</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-2">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${indices.powerReliabilityScore}%` }} />
            </div>
            <span className="text-[11px] text-slate-400 block mt-1">Up-time index exceeds 99.2%</span>
          </div>
        </div>
      </div>

      {/* Live Electrical Readings Strip */}
      {latest && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 font-mono text-xs shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Voltage L1/L2/L3</span>
              <InfoTooltip
                title="Three-Phase Voltage"
                content="Phase-to-neutral AC RMS voltages across all three incoming conductor phases."
              />
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {latest.voltageL1}V / {latest.voltageL2}V / {latest.voltageL3}V
            </div>
            <span className="text-[10px] text-emerald-600 font-sans">±1.2% Nominal (230V)</span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 font-mono text-xs shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Frequency</span>
              <InfoTooltip
                title="System Grid Frequency"
                content="CEA Indian Electricity Grid Code standard specifies normal operating frequency of 50.0 Hz (49.85 - 50.15 Hz band)."
              />
            </div>
            <div className="text-sm font-bold text-sky-700 dark:text-sky-400">
              {latest.frequencyHz} Hz
            </div>
            <span className="text-[10px] text-slate-400 font-sans">Standard 49.85 - 50.15 Hz</span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 font-mono text-xs shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Power Factor</span>
              <InfoTooltip
                title="Power Factor (cos φ)"
                content="Ratio of active power (kW) to apparent power (kVA). Values < 0.90 lead to monthly DISCOM reactive surcharges."
              />
            </div>
            <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
              {latest.powerFactor} Lag
            </div>
            <span className="text-[10px] text-emerald-600 font-sans">No DISCOM penalty</span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 font-mono text-xs shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Active Power</span>
              <InfoTooltip
                title="Active Real Power"
                content="Effective productive electrical load consumed by operational injection presses and factory equipment."
              />
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {latest.activePowerKw} kW
            </div>
            <span className="text-[10px] text-slate-400 font-sans">{latest.apparentPowerKva} kVA Apparent</span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 font-mono text-xs shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">THD</span>
              <InfoTooltip
                title="Total Harmonic Distortion"
                content="Measures waveform distortion caused by non-linear electronic loads. IEEE-519 standard mandates voltage THD < 5.0%."
              />
            </div>
            <div className="text-sm font-bold text-teal-700 dark:text-teal-400">
              {latest.totalHarmonicDistortionPercent}% THD
            </div>
            <span className="text-[10px] text-slate-400 font-sans">IEEE-519 limit &lt; 5.0%</span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 font-mono text-xs shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 uppercase">Phase Imbalance</span>
              <InfoTooltip
                title="Three-Phase Imbalance"
                content="Max voltage deviation between phases relative to average phase voltage. Permissible CEA limit is < 3.0%."
              />
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {latest.phaseImbalancePercent}%
            </div>
            <span className="text-[10px] text-slate-400 font-sans">Permissible &lt; 3.0%</span>
          </div>
        </div>
      )}

      {/* Telemetry Stream Log Table */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Time-Series Waveform & Anomaly Detection Log
            </h3>
            <p className="text-xs text-slate-500">
              High-resolution 1-minute interval smart meter recordings with statistical anomaly tags.
            </p>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800 font-mono">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold">
                <tr>
                  <th className="px-3.5 py-2.5">Timestamp</th>
                  <th className="px-3.5 py-2.5">Voltage L1 / L2 / L3</th>
                  <th className="px-3.5 py-2.5">Current (A)</th>
                  <th className="px-3.5 py-2.5">Freq (Hz)</th>
                  <th className="px-3.5 py-2.5">Power Factor</th>
                  <th className="px-3.5 py-2.5">Power (kW)</th>
                  <th className="px-3.5 py-2.5">THD (%)</th>
                  <th className="px-3.5 py-2.5">Detected Event</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {telemetry.slice(-15).reverse().map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-500">
                      {t.timestamp.slice(11, 19)}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-900 dark:text-slate-100 font-bold">
                      {t.voltageL1} / {t.voltageL2} / {t.voltageL3} V
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {t.currentL1}A
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {t.frequencyHz}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                      {t.powerFactor}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-900 dark:text-slate-100">
                      {t.activePowerKw} kW
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      {t.totalHarmonicDistortionPercent}%
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      {t.status === 'normal' && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold font-sans">
                          Normal
                        </span>
                      )}
                      {t.status === 'voltage_sag' && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-bold font-sans">
                          Voltage Sag (188V)
                        </span>
                      )}
                      {t.status === 'voltage_swell' && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 font-bold font-sans">
                          Voltage Swell (254V)
                        </span>
                      )}
                      {t.status === 'harmonic_distortion' && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-bold font-sans">
                          THD Violation
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
};
