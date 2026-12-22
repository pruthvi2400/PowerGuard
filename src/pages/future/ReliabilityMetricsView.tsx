import React from 'react';
import { BarChart3, TrendingUp, ShieldAlert, Award, FileSpreadsheet } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { InfoTooltip } from '../../components/common/Tooltip';
import { SEED_RELIABILITY_METRICS } from '../../services/storage';

export const ReliabilityMetricsView: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      
      {/* Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-blue-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold">CEA & SERC Standards</div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                National Grid Reliability Benchmarks (SAIDI & SAIFI)
              </h1>
              <InfoTooltip
                title="Reliability Benchmarks"
                content="Standardized grid reliability indices mandated by the Central Electricity Authority (CEA) and State Regulatory Commissions to quantify frequency and duration of electricity supply interruptions."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Index Definitions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 font-mono text-xs shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sky-600 dark:text-sky-400 font-bold text-base">SAIDI</span>
            <InfoTooltip
              title="System Average Interruption Duration Index"
              content="Total duration of sustained interruptions experienced by an average consumer over the evaluation period."
              calculationDetails="Formula: SAIDI = Σ(rᵢ × Nᵢ) / N_total"
            />
          </div>
          <div className="text-xs text-slate-900 dark:text-slate-200 font-sans font-bold">Duration Index</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">Total interruption minutes per consumer over the evaluation period.</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 font-mono text-xs shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sky-600 dark:text-sky-400 font-bold text-base">SAIFI</span>
            <InfoTooltip
              title="System Average Interruption Frequency Index"
              content="Average number of times an individual customer experiences a sustained power interruption."
              calculationDetails="Formula: SAIFI = Σ(Nᵢ) / N_total"
            />
          </div>
          <div className="text-xs text-slate-900 dark:text-slate-200 font-sans font-bold">Frequency Index</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">Average sustained power interruptions count per consumer.</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 font-mono text-xs shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sky-600 dark:text-sky-400 font-bold text-base">CAIDI</span>
            <InfoTooltip
              title="Customer Average Interruption Duration Index"
              content="Average time required to restore service to affected customers per interruption event."
              calculationDetails="Formula: CAIDI = SAIDI / SAIFI"
            />
          </div>
          <div className="text-xs text-slate-900 dark:text-slate-200 font-sans font-bold">Restoration Speed Index</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">Average hours required to restore power to affected consumers.</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 font-mono text-xs shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sky-600 dark:text-sky-400 font-bold text-base">CAIFI</span>
            <InfoTooltip
              title="Customer Average Interruption Frequency Index"
              content="Average interruption count for customers who experienced one or more interruptions."
              calculationDetails="Formula: CAIFI = Total Outages / CN"
            />
          </div>
          <div className="text-xs text-slate-900 dark:text-slate-200 font-sans font-bold">Affected Consumer Index</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans leading-relaxed">Interruption frequency for customers who suffered outages.</p>
        </div>
      </div>

      {/* DISCOM Performance Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs space-y-3 p-5 sm:p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Official DISCOM Reliability Performance (2026 Telemetry Snapshot)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[11px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3.5">Distribution Utility (DISCOM)</th>
                <th className="px-4 py-3.5">Quarter</th>
                <th className="px-4 py-3.5">SAIDI (Hours)</th>
                <th className="px-4 py-3.5">SAIFI (Trips)</th>
                <th className="px-4 py-3.5">CAIDI (Hours)</th>
                <th className="px-4 py-3.5">CEA Benchmark</th>
                <th className="px-4 py-3.5 text-right">Regulatory Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {SEED_RELIABILITY_METRICS.map((met, i) => (
                <tr key={i} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3.5 font-bold font-sans text-slate-900 dark:text-slate-100">{met.discom}</td>
                  <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">{met.period}</td>
                  <td className="px-4 py-3.5 font-bold text-sky-600 dark:text-sky-400 tabular-nums">{met.saidiHours} hrs</td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 tabular-nums">{met.saifiCount}</td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 tabular-nums">{met.caidiHours} hrs</td>
                  <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400 tabular-nums">&lt; {met.benchmarkTargetSaidi} hrs</td>
                  <td className="px-4 py-3.5 text-right font-sans">
                    <Badge status={met.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
