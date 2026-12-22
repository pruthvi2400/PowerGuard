import React, { useState } from 'react';
import { 
  MapPin, 
  Layers, 
  Filter, 
  Zap, 
  AlertTriangle, 
  ShieldCheck, 
  Activity,
  Maximize2,
  Building,
  CheckCircle2
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

interface OutageCluster {
  id: string;
  name: string;
  state: string;
  discom: string;
  x: number; // percentage
  y: number; // percentage
  status: 'active_outage' | 'high_risk' | 'nominal';
  activeIncidents: number;
  substationsCount: number;
  feedersTripped: number;
  affectedConsumersEst: number;
}

const REGIONAL_CLUSTERS: OutageCluster[] = [
  {
    id: 'cl-blr',
    name: 'Bengaluru Industrial & East Corridor (HAL / Indiranagar)',
    state: 'Karnataka',
    discom: 'BESCOM',
    x: 42,
    y: 74,
    status: 'active_outage',
    activeIncidents: 14,
    substationsCount: 6,
    feedersTripped: 2,
    affectedConsumersEst: 8400
  },
  {
    id: 'cl-del',
    name: 'North West Delhi Commercial (Rohini / Pitampura)',
    state: 'Delhi',
    discom: 'Tata Power DDL',
    x: 35,
    y: 32,
    status: 'nominal',
    activeIncidents: 0,
    substationsCount: 9,
    feedersTripped: 0,
    affectedConsumersEst: 0
  },
  {
    id: 'cl-mum',
    name: 'Mumbai Suburbs & Thane MIDC Industrial Zone',
    state: 'Maharashtra',
    discom: 'MSEDCL',
    x: 28,
    y: 58,
    status: 'high_risk',
    activeIncidents: 3,
    substationsCount: 12,
    feedersTripped: 1,
    affectedConsumersEst: 3100
  },
  {
    id: 'cl-lko',
    name: 'Lucknow Urban & Industrial Sector',
    state: 'Uttar Pradesh',
    discom: 'UPPCL (MVVNL)',
    x: 52,
    y: 38,
    status: 'high_risk',
    activeIncidents: 8,
    substationsCount: 14,
    feedersTripped: 3,
    affectedConsumersEst: 11200
  },
  {
    id: 'cl-chn',
    name: 'Chennai South IT & Manufacturing Corridor',
    state: 'Tamil Nadu',
    discom: 'TANGEDCO',
    x: 48,
    y: 82,
    status: 'nominal',
    activeIncidents: 0,
    substationsCount: 8,
    feedersTripped: 0,
    affectedConsumersEst: 0
  }
];

export const OutageMapView: React.FC = () => {
  const [selectedCluster, setSelectedCluster] = useState<OutageCluster>(REGIONAL_CLUSTERS[0]);
  const [layer, setLayer] = useState<'all' | 'outages' | 'feeders'>('all');

  return (
    <div className="space-y-6 pb-12">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            Grid Topology & Feeder Outage Map
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Geographical cluster corroboration and distribution substation telemetry across Indian DISCOM zones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge status="operational" label="Telemetry Live" />
        </div>
      </div>

      {/* Map Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive Schematic Topology Vector Canvas */}
        <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 relative min-h-[480px] flex flex-col justify-between overflow-hidden shadow-2xs">
          
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px] opacity-30 dark:opacity-20" />

          {/* Map Controls */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs shadow-2xs">
              <button
                onClick={() => setLayer('all')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer font-medium ${layer === 'all' ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold' : 'text-slate-600 dark:text-slate-400'}`}
              >
                All Regional Zones
              </button>
              <button
                onClick={() => setLayer('outages')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer font-medium ${layer === 'outages' ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold' : 'text-slate-600 dark:text-slate-400'}`}
              >
                Active Outage Corridors
              </button>
            </div>

            <span className="text-[11px] font-mono text-slate-400">
              Energy GIS Topology v2.0
            </span>
          </div>

          {/* Interactive Cluster Points on Vector Map */}
          <div className="relative w-full h-[360px] my-auto">
            {REGIONAL_CLUSTERS.map(cluster => {
              const isSelected = selectedCluster.id === cluster.id;
              let dotColor = 'bg-teal-500 ring-teal-200 dark:ring-teal-900/60 text-white';
              if (cluster.status === 'active_outage') dotColor = 'bg-amber-500 ring-amber-200 dark:ring-amber-900/60 text-white animate-pulse';
              if (cluster.status === 'high_risk') dotColor = 'bg-sky-600 ring-sky-200 dark:ring-sky-900/60 text-white';

              if (layer === 'outages' && cluster.status === 'nominal') return null;

              return (
                <button
                  key={cluster.id}
                  onClick={() => setSelectedCluster(cluster)}
                  style={{ left: `${cluster.x}%`, top: `${cluster.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-full transition-all cursor-pointer group focus:outline-none ${
                    isSelected ? 'scale-125 z-20' : 'hover:scale-110 z-10'
                  }`}
                  aria-label={`Select ${cluster.name}`}
                >
                  <div className={`w-5 h-5 rounded-full ring-8 flex items-center justify-center text-[10px] font-bold font-mono shadow-sm ${dotColor}`}>
                    {cluster.activeIncidents > 0 ? cluster.activeIncidents : '✓'}
                  </div>
                  <span className="absolute top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md text-slate-800 dark:text-slate-200 pointer-events-none shadow-xs">
                    {cluster.discom} ({cluster.state})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Map Legend */}
          <div className="relative z-10 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Active Interruption</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                <span>Peak Load Corridor</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                <span>Grid Nominal</span>
              </span>
            </div>
            <span>Projection: WGS84 Universal</span>
          </div>

        </div>

        {/* Selected Cluster Details Sidebar */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-sky-600 dark:text-sky-400 font-bold">{selectedCluster.discom}</span>
              <Badge status={selectedCluster.status} />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">{selectedCluster.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">State: {selectedCluster.state}</p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Active Outage Incidents:</span>
              <span className={`font-bold text-sm ${selectedCluster.activeIncidents > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-teal-600 dark:text-teal-400'}`}>
                {selectedCluster.activeIncidents}
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">11kV Feeders Tripped:</span>
              <span className="text-slate-900 dark:text-slate-100 font-bold">{selectedCluster.feedersTripped} Feeders</span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Monitored Substations:</span>
              <span className="text-slate-800 dark:text-slate-200">{selectedCluster.substationsCount} Substations</span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400 font-sans">Estimated Affected Consumers:</span>
              <span className="text-sky-700 dark:text-sky-400 font-bold">{selectedCluster.affectedConsumersEst.toLocaleString()}</span>
            </div>
          </div>

          <div className="p-3.5 bg-sky-50 dark:bg-sky-950/40 rounded-xl border border-sky-200/80 dark:border-sky-800/50 text-[11px] text-sky-800 dark:text-sky-300 space-y-1">
            <div className="font-semibold">Feeder GIS Integration</div>
            <p className="leading-relaxed">
              In Week 2, this map incorporates OpenStreetMap GeoJSON tiles and live SLDC breaker telemetry endpoints to display feeder-level polygon overlays.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
