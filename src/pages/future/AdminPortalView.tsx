import React from 'react';
import { 
  ShieldCheck, 
  Users, 
  AlertTriangle, 
  Activity, 
  Clock, 
  TrendingUp, 
  Scale, 
  CheckCircle2, 
  FileCheck2, 
  Radio
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { InfoTooltip } from '../../components/common/Tooltip';
import { storage } from '../../services/storage';

export const AdminPortalView: React.FC = () => {
  const users = storage.getUsers();
  const connections = storage.getConnections();
  const outages = storage.getOutages();
  const activeOutages = outages.filter(o => o.status !== 'restored' && o.status !== 'closed');

  return (
    <div className="space-y-8 pb-12">
      
      {/* Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-blue-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold">Utility & Regulatory Operator</div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                DISCOM Centralized Operations & Incident Corroboration Console
              </h1>
              <InfoTooltip
                title="Operations Console"
                content="Provides utility load dispatchers and administrative staff with verified consumer outage reports, automated incident clustering, and statutory compliance audit feeds."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Operator Stat Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Registered Consumers"
          value={users.length}
          unit="Citizens"
          subtext="Verified CA numbers"
          accentColor="blue"
          icon={<Users className="w-4 h-4" />}
          infoTitle="Registered Consumers"
          infoTooltip="Total registered citizen and commercial accounts with verified electricity connection numbers."
        />
        <StatCard
          label="Active Grid Outages"
          value={activeOutages.length}
          unit="Incidents"
          subtext="Unresolved blackouts"
          accentColor="amber"
          icon={<AlertTriangle className="w-4 h-4" />}
          infoTitle="Active Blackouts"
          infoTooltip="Currently ongoing power interruptions awaiting utility restoration clearance."
        />
        <StatCard
          label="11kV Feeders Monitored"
          value="48"
          unit="Lines"
          subtext="Bengaluru & Delhi Zones"
          accentColor="teal"
          icon={<Radio className="w-4 h-4" />}
          infoTitle="Feeder Lines"
          infoTooltip="Distribution feeders actively reporting telemetric or crowd-sourced outage signals."
        />
        <StatCard
          label="Pending CGRF Claims"
          value="1"
          unit="Dossiers"
          subtext="Exceeded 4h standard"
          accentColor="purple"
          icon={<Scale className="w-4 h-4" />}
          infoTitle="CGRF Claims"
          infoTooltip="Dossiers eligible for statutory compensation submission to the Consumer Grievance Redressal Forum."
        />
      </div>

      {/* Corroboration Queue */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Automated Incident Corroboration Feed
          </h3>
          <Badge status="in_progress" label="Real-Time SCADA Sync" />
        </div>

        <div className="space-y-3 font-mono text-xs">
          <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-sky-700 dark:text-sky-400 font-bold">CLUSTER #INC-BLR-IND-902 · Indiranagar 11kV Feeder #04</span>
              <span className="text-teal-600 dark:text-teal-400 font-bold font-sans flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                14 Reports Corroborating (0.94 Confidence)
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 font-sans text-xs sm:text-sm leading-relaxed">
              Multiple residential consumers on 12th Main Indiranagar reported sudden complete power loss. Feeder breaker tripped at HAL 66kV Substation. Field line crew van #BLR-42 dispatched.
            </p>
            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between">
              <span>Elapsed Duration: 01h 48m</span>
              <span>Regulatory Exemption Remaining: 2h 12m</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
