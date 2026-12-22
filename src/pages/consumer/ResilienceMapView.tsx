import React, { useState } from 'react';
import { 
  MapPin, 
  ShieldCheck, 
  Zap, 
  Leaf, 
  Activity, 
  Building2, 
  ArrowRight, 
  Scale, 
  AlertTriangle,
  RefreshCw,
  Cpu,
  Layers,
  Factory
} from 'lucide-react';
import { resilienceEngine } from '../../services/resilienceEngine';
import { IndustrialResilienceMetrics, CarbonEnvironmentalImpact } from '../../types/intelligence';
import { Button } from '../../components/common/Button';
import { InfoTooltip } from '../../components/common/Tooltip';

export const ResilienceMapView: React.FC = () => {
  const [metrics, setMetrics] = useState<IndustrialResilienceMetrics>(
    resilienceEngine.calculateResilienceMetrics()
  );
  const [carbon, setCarbon] = useState<CarbonEnvironmentalImpact>(
    resilienceEngine.calculateCarbonImpact(3.0, 45)
  );

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-emerald-50 via-teal-50/40 to-white dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20 border border-emerald-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-600/10 border border-emerald-600/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-emerald-700 dark:text-emerald-400 font-bold">
                8-Pillar Industrial Score & Microgrid Topology
              </div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  Facility Resilience Map & Carbon Audit
                </h1>
                <InfoTooltip
                  title="Industrial Resilience Score"
                  content="Evaluates electrical dual-incomers, captive backup generators, WIP production buffers, power quality conditioners, and documentary insurance readiness."
                />
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {metrics.overallScore} / 100
            </span>
            <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">
              Industrial Resilience Score
            </span>
          </div>
        </div>
      </div>

      {/* 8-Pillar Score Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Electrical Resilience', score: metrics.electricalResilience, desc: '33kV Incomer & Breakers' },
          { label: 'Production Resilience', score: metrics.productionResilience, desc: 'WIP Buffer & Cycle Margins' },
          { label: 'Backup Power Readiness', score: metrics.backupPowerReadiness, desc: '750 kVA DG + 250 kVA UPS' },
          { label: 'Equipment Resilience', score: metrics.equipmentResilience, desc: 'Thermal Shock Ride-through' },
          { label: 'Power Quality Readiness', score: metrics.powerQualityReadiness, desc: 'Harmonics Filter & AVR' },
          { label: 'Insurance Readiness', score: metrics.insuranceReadiness, desc: '3 Active BI/MLOP Policies' },
          { label: 'Recovery Speed (MTTR)', score: metrics.recoverySpeedReadiness, desc: '45-Min Cold Restart Protocol' },
          { label: 'Evidence Vault Readiness', score: metrics.evidenceVaultReadiness, desc: 'Documented Invoices & Logs' }
        ].map((item, idx) => (
          <div key={idx} className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1.5 shadow-2xs">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">{item.label}</span>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{item.score}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full" 
                style={{ width: `${item.score}%` }} 
              />
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">{item.desc}</span>
          </div>
        ))}
      </div>

      {/* Grid Topology Visualization Card */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Plant Electrical Topology & Power Distribution Nodes
            </h3>
            <InfoTooltip
              title="Electrical Topology"
              content="Live schematic showing primary utility HT supply, automated transfer switchgear, captive DG synchronization, and downstream machine busbars."
            />
          </div>
          <p className="text-xs text-slate-500">
            Live schematic showing primary utility HT supply, automated transfer switchgear, and downstream machine busbars.
          </p>
        </div>

        <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <div className="min-w-[650px] flex items-center justify-between text-xs font-mono">
            {/* Node 1: Grid Incomer */}
            <div className="p-4 bg-white dark:bg-slate-900 border-2 border-sky-500 rounded-xl text-center space-y-1 shadow-xs">
              <Zap className="w-5 h-5 text-sky-500 mx-auto" />
              <span className="font-bold block text-slate-900 dark:text-slate-100">33kV Grid Feeder-04</span>
              <span className="text-[10px] text-slate-400 block">Peenya Substation</span>
              <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">ONLINE</span>
            </div>

            <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />

            {/* Node 2: Substation Transformer */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-center space-y-1">
              <Factory className="w-5 h-5 text-slate-600 dark:text-slate-400 mx-auto" />
              <span className="font-bold block text-slate-900 dark:text-slate-100">1.5 MVA Transformer</span>
              <span className="text-[10px] text-slate-400 block">33kV / 415V Step-Down</span>
              <span className="text-[9px] text-slate-500">Temp: 68°C (Normal)</span>
            </div>

            <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />

            {/* Node 3: ATS Switch & Captive Generator */}
            <div className="p-4 bg-white dark:bg-slate-900 border-2 border-amber-500 rounded-xl text-center space-y-1 shadow-xs">
              <Activity className="w-5 h-5 text-amber-500 mx-auto" />
              <span className="font-bold block text-slate-900 dark:text-slate-100">ATS Transfer Panel</span>
              <span className="text-[10px] text-slate-400 block">750 kVA Captive DG Sync</span>
              <span className="text-[9px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">STANDBY READY</span>
            </div>

            <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />

            {/* Node 4: Critical Machine Floor Busbar */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-center space-y-1">
              <Cpu className="w-5 h-5 text-emerald-600 mx-auto" />
              <span className="font-bold block text-slate-900 dark:text-slate-100">Injection Press Cells</span>
              <span className="text-[10px] text-slate-400 block">6 Machines (495 kW Draw)</span>
              <span className="text-[9px] text-emerald-600 font-bold">OPERATIONAL</span>
            </div>
          </div>
        </div>
      </div>

      {/* Carbon & Environmental Audit Card */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Leaf className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Outage Carbon & Environmental Footprint Assessment
              </h3>
              <p className="text-xs text-slate-500">
                Quantifies net incremental CO2 emissions generated by diesel fuel combustion and charred polymer scrap.
              </p>
            </div>
          </div>

          <div className="text-right font-mono">
            <span className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
              +{carbon.netAdditionalCarbonKgCo2} kg CO2e
            </span>
            <span className="text-[10px] uppercase text-slate-400 block">
              Net Incident Emissions
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-emerald-50/40 dark:bg-slate-950 rounded-xl border border-emerald-200/60 dark:border-slate-800 text-xs font-mono">
          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Diesel Burn Emissions</span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              {carbon.generatorCarbonEmissionKgCo2} kg CO2e
            </span>
            <span className="text-[10px] text-slate-400 font-sans">{carbon.generatorFuelLiters} L Diesel @ 2.68 kg/L</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Material Scrap Footprint</span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              {carbon.materialScrapEmbodiedCo2Kg} kg CO2e
            </span>
            <span className="text-[10px] text-slate-400 font-sans">{carbon.wastedMaterialKg} kg PP @ 1.95 kg/kg</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Avoided Grid Emissions</span>
            <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
              - {carbon.avoidedGridCarbonKgCo2} kg CO2e
            </span>
            <span className="text-[10px] text-slate-400 font-sans">{carbon.avoidedGridEnergyKwh} kWh not drawn</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 uppercase block">Offset Requirement</span>
            <span className="text-base font-bold text-sky-700 dark:text-sky-400">
              {carbon.equivalentTreesOffsetNeeded} Trees / Year
            </span>
            <span className="text-[10px] text-slate-400 font-sans">Based on 21 kg CO2e/tree absorption</span>
          </div>
        </div>
      </div>

    </div>
  );
};
