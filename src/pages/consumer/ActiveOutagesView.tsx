import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  MapPin, 
  Building, 
  Activity, 
  ArrowRight,
  ShieldAlert,
  FileCheck2,
  RefreshCw,
  Zap
} from 'lucide-react';
import { User, OutageReport, ElectricityConnection } from '../../types';
import { outagesApi, connectionsApi } from '../../services/api';
import { formatDurationMinutes, computeDurationMinutes } from '../../services/storage';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input, Textarea } from '../../components/common/FormFields';
import { EmptyState } from '../../components/common/EmptyState';
import { InfoTooltip } from '../../components/common/Tooltip';

interface ActiveOutagesViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const ActiveOutagesView: React.FC<ActiveOutagesViewProps> = ({ currentUser, onNavigate }) => {
  const [activeOutages, setActiveOutages] = useState<OutageReport[]>([]);
  const [connections, setConnections] = useState<Record<string, ElectricityConnection>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [ticker, setTicker] = useState<number>(Date.now());

  // Restoration Modal
  const [targetOutage, setTargetOutage] = useState<OutageReport | null>(null);
  const [restorationNotes, setRestorationNotes] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [outagesRes, connsRes] = await Promise.all([
        outagesApi.list({ userId: currentUser.id }),
        connectionsApi.list(currentUser.id)
      ]);

      if (outagesRes.success && outagesRes.data) {
        const ongoing = outagesRes.data.filter(o => o.status !== 'restored' && o.status !== 'closed');
        setActiveOutages(ongoing);
      }

      if (connsRes.success && connsRes.data) {
        const map: Record<string, ElectricityConnection> = {};
        connsRes.data.forEach(c => { map[c.id] = c; });
        setConnections(map);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => setTicker(Date.now()), 30000);
    return () => clearInterval(interval);
  }, [currentUser.id]);

  const handleConfirmRestoration = async () => {
    if (!targetOutage) return;
    setIsRestoring(true);
    try {
      await outagesApi.restore(targetOutage.id, {
        restorationTime: new Date().toISOString(),
        notes: restorationNotes || 'Power confirmed restored and lines active.'
      });
      setTargetOutage(null);
      setRestorationNotes('');
      await loadData();
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
              Active Outage & Restoration Tracker
              <InfoTooltip content="Real-time outage detection and legal timestamp logging required under State SERC Performance Standards." size="xs" />
            </h1>
            <Badge status="in_progress" label={`${activeOutages.length} Ongoing`} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time duration tracking for active interruptions across your linked electricity connections.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant="outline"
            onClick={loadData}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh Telemetry
          </Button>
          <Button
            size="sm"
            onClick={() => onNavigate('report_outage')}
            icon={<AlertCircle className="w-3.5 h-3.5" />}
          >
            Report New Outage
          </Button>
        </div>
      </div>

      {activeOutages.length === 0 && !isLoading ? (
        <EmptyState
          icon={<CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />}
          title="All Electricity Connections Nominal"
          description="Your power supply is operating with standard voltage across all registered connections. If an interruption occurs, log it immediately to start your statutory claim clock."
          actionLabel="Report Outage"
          onAction={() => onNavigate('report_outage')}
        />
      ) : (
        <div className="space-y-4">
          {activeOutages.map(outage => {
            const conn = connections[outage.connectionId];
            const startMs = new Date(outage.startTime).getTime();
            const elapsedMinutes = Math.max(0, Math.floor((ticker - startMs) / (1000 * 60)));

            return (
              <div
                key={outage.id}
                className="p-6 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-2xl shadow-2xs space-y-4 hover:shadow-xs transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-amber-700 dark:text-amber-400 font-bold">
                        INCIDENT #{outage.id}
                      </span>
                      <Badge status={outage.status} />
                    </div>
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100 capitalize">
                      {outage.outageType.replace(/_/g, ' ')} · {conn?.consumerName || 'Registered Premise'}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 block font-semibold">Active Downtime</span>
                      <span className="text-2xl font-bold font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                        {formatDurationMinutes(elapsedMinutes)}
                      </span>
                    </div>

                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setTargetOutage(outage)}
                    >
                      Mark Power Restored
                    </Button>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-sans uppercase">Commencement</span>
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">
                      {new Date(outage.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({new Date(outage.startTime).toLocaleDateString()})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-sans uppercase">Feeder Line</span>
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">{conn?.discom.split(' ')[0]} · {conn?.feederId || '11kV-04'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-sans uppercase flex items-center">
                      Corroborated Reports
                      <InfoTooltip content="Count of neighboring consumers on the same sub-station circuit who concurrently registered telemetry drops." size="xs" />
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">{outage.corroboratedReportsCount || 1} Neighboring Consumers</span>
                  </div>
                </div>

                <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong className="text-slate-900 dark:text-slate-100 font-sans">Observation: </strong>
                  {outage.description}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    GPS Coordinates: {outage.latitude.toFixed(4)}, {outage.longitude.toFixed(4)}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onNavigate('outage_details', outage.id)}
                  >
                    View Incident Dossier →
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Restoration Modal */}
      <Modal
        isOpen={!!targetOutage}
        onClose={() => setTargetOutage(null)}
        title="Confirm Power Restoration"
        subtitle={`Incident #${targetOutage?.id}`}
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            By marking power as restored, the system programmatically locks:
            <br />
            <code className="text-sky-700 dark:text-sky-300 font-mono text-[11px] block mt-1 p-2 bg-slate-50 dark:bg-slate-800 rounded">
              Duration = Restoration Time − Start Time ({targetOutage && new Date(targetOutage.startTime).toLocaleTimeString()})
            </code>
          </p>

          <Input
            label="Restoration Timestamp"
            disabled
            value={new Date().toLocaleString()}
          />

          <Textarea
            label="Restoration Remarks"
            placeholder="e.g. Voltage restored to normal ~230V, all production lines re-energized."
            value={restorationNotes}
            onChange={e => setRestorationNotes(e.target.value)}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" onClick={() => setTargetOutage(null)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleConfirmRestoration} isLoading={isRestoring}>
              Confirm & Lock Duration
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};
