import React, { useState, useEffect } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Download, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  FileText,
  LayoutGrid,
  List
} from 'lucide-react';
import { User, OutageReport, ElectricityConnection } from '../../types';
import { outagesApi, connectionsApi } from '../../services/api';
import { formatDurationMinutes } from '../../services/storage';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input, Select } from '../../components/common/FormFields';
import { InfoTooltip } from '../../components/common/Tooltip';
import { BarChart, DonutChart } from '../../components/charts';

interface OutageHistoryViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const OutageHistoryView: React.FC<OutageHistoryViewProps> = ({ currentUser, onNavigate }) => {
  const [outages, setOutages] = useState<OutageReport[]>([]);
  const [connections, setConnections] = useState<Record<string, ElectricityConnection>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Controls
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [connectionFilter, setConnectionFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'duration_desc'>('date_desc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [outagesRes, connsRes] = await Promise.all([
          outagesApi.list({ userId: currentUser.id }),
          connectionsApi.list(currentUser.id)
        ]);

        if (outagesRes.success && outagesRes.data) {
          setOutages(outagesRes.data);
        }
        if (connsRes.success && connsRes.data) {
          const map: Record<string, ElectricityConnection> = {};
          connsRes.data.forEach(c => { map[c.id] = c; });
          setConnections(map);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [currentUser.id]);

  const filtered = outages.filter(o => {
    const conn = connections[o.connectionId];
    const matchesSearch = 
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.description.toLowerCase().includes(search.toLowerCase()) ||
      (conn?.consumerName || '').toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchesConn = connectionFilter === 'all' || o.connectionId === connectionFilter;

    return matchesSearch && matchesStatus && matchesConn;
  }).sort((a, b) => {
    if (sortBy === 'date_desc') {
      return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
    }
    if (sortBy === 'date_asc') {
      return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
    }
    if (sortBy === 'duration_desc') {
      return (b.durationMinutes || 0) - (a.durationMinutes || 0);
    }
    return 0;
  });

  const handleExportCSV = () => {
    const headers = ['Incident ID', 'Connection', 'DISCOM', 'Start Time', 'Restored Time', 'Duration (Minutes)', 'Typology', 'Status'];
    const rows = filtered.map(o => {
      const conn = connections[o.connectionId];
      return [
        o.id,
        `"${conn?.consumerName || ''}"`,
        `"${conn?.discom || ''}"`,
        o.startTime,
        o.restorationTime || 'Ongoing',
        o.durationMinutes,
        o.outageType,
        o.status
      ];
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `outage_history_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setConnectionFilter('all');
    setSortBy('date_desc');
  };

  const isFiltered = search !== '' || statusFilter !== 'all' || connectionFilter !== 'all';

  // Statistical calculations for visual analytics
  const totalMinutes = outages.reduce((acc, o) => acc + (o.durationMinutes || 0), 0);
  const avgMinutes = outages.length > 0 ? Math.round(totalMinutes / outages.length) : 0;
  const activeCount = outages.filter(o => o.status === 'in_progress').length;

  const durationBands = [
    { label: '< 1 Hour', min: 0, max: 60, color: '#38bdf8' },
    { label: '1 – 2 Hours', min: 60, max: 120, color: '#0284c7' },
    { label: '2 – 4 Hours', min: 120, max: 240, color: '#f59e0b' },
    { label: '> 4h (SERC SOP Breach)', min: 240, max: Infinity, color: '#ef4444' }
  ];

  const durationData = durationBands.map(b => {
    const matching = outages.filter(o => {
      const d = o.durationMinutes || 0;
      return d >= b.min && d < b.max;
    });
    const bandMinutes = matching.reduce((sum, o) => sum + (o.durationMinutes || 0), 0);
    return {
      label: b.label,
      value: matching.length,
      secondaryValue: Math.round(bandMinutes / 60 * 10) / 10,
      color: b.color,
      secondaryColor: '#64748b',
      subtext: `${matching.length} events · ${Math.round(bandMinutes / 60 * 10) / 10}h total`
    };
  });

  const typologyCounts: Record<string, number> = {};
  outages.forEach(o => {
    const key = o.outageType || 'unscheduled_fault';
    typologyCounts[key] = (typologyCounts[key] || 0) + 1;
  });

  const typologyColors: Record<string, string> = {
    unscheduled_fault: '#0284c7',
    equipment_failure: '#0d9488',
    voltage_fluctuation: '#f59e0b',
    scheduled_maintenance: '#64748b'
  };

  const typologyData = Object.entries(typologyCounts).map(([type, count]) => ({
    id: type,
    label: type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    value: count,
    color: typologyColors[type] || '#8b5cf6',
    subtext: `${count} events (${Math.round((count / (outages.length || 1)) * 100)}%)`
  }));

  return (
    <div className="space-y-6 pb-12">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
            Outage Interruption Ledger
            <InfoTooltip content="Certified timestamp registry of electricity supply cuts, verified durations, and feeder reliability metrics." size="xs" />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tamper-evident historical log of power cuts, verified durations, and feeder reliability metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1 shadow-2xs">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'table' ? 'bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400' : 'text-slate-400 hover:text-slate-700'}`}
              aria-label="Table view"
              title="Table view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'cards' ? 'bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400' : 'text-slate-400 hover:text-slate-700'}`}
              aria-label="Card view"
              title="Card view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleExportCSV}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            Export Ledger
          </Button>

          <Button
            size="sm"
            onClick={() => onNavigate('report_outage')}
          >
            Report Outage
          </Button>
        </div>
      </div>

      {/* Visual Analytics Ribbon */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Total Incidents</span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">{outages.length} Events</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Cumulative Downtime</span>
            <span className="text-base font-bold text-amber-600 dark:text-amber-400">{formatDurationMinutes(totalMinutes)}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Average Duration</span>
            <span className="text-base font-bold text-sky-600 dark:text-sky-400">{formatDurationMinutes(avgMinutes)}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block">Active Interruption</span>
            <span className={`text-base font-bold ${activeCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {activeCount > 0 ? `${activeCount} Ongoing` : 'Zero Active'}
            </span>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800 items-center">
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
            <BarChart
              title="Outage Duration Distribution"
              subtitle="Events count vs cumulative duration (Hours). Incidents >4h trigger statutory SERC SOP penalties."
              data={durationData}
              height={160}
              horizontal={false}
              showLegend={true}
              primaryLabel="Incident Count"
              secondaryLabel="Total Hours"
            />
          </div>

          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
            <DonutChart
              title="Outages by Typology"
              subtitle="Distribution of electrical interruption root categories"
              centerMetric={outages.length}
              centerLabel="Events"
              size={165}
              donutThickness={24}
              data={typologyData}
              onSliceClick={(item) => {
                if (item.id) setStatusFilter('all');
              }}
            />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          
          <div className="sm:col-span-2">
            <Input
              placeholder="Search by Incident ID, premise, description..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <Select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'in_progress', label: 'Active Outages' },
              { value: 'restored', label: 'Restored' },
              { value: 'closed', label: 'Closed / Certified' }
            ]}
          />

          <Select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            options={[
              { value: 'date_desc', label: 'Latest First' },
              { value: 'date_asc', label: 'Oldest First' },
              { value: 'duration_desc', label: 'Longest Outage' }
            ]}
          />

        </div>

        {isFiltered && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-500 font-mono text-[11px]">Showing {filtered.length} of {outages.length} records</span>
            <button
              onClick={handleResetFilters}
              className="text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-mono text-[11px] uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3.5">Incident ID</th>
                  <th className="px-4 py-3.5">Premise / Connection</th>
                  <th className="px-4 py-3.5">Commencement</th>
                  <th className="px-4 py-3.5">Restored At</th>
                  <th className="px-4 py-3.5">Downtime</th>
                  <th className="px-4 py-3.5">Typology</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-400 font-sans text-xs">
                      No outage records match your selected criteria.
                    </td>
                  </tr>
                ) : (
                  filtered.map(outage => {
                    const conn = connections[outage.connectionId];
                    return (
                      <tr key={outage.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-slate-100">
                          {outage.id}
                        </td>
                        <td className="px-4 py-3.5 font-sans text-slate-700 dark:text-slate-300">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">{conn?.consumerName || 'Premise'}</div>
                          <div className="text-[10px] text-sky-600 dark:text-sky-400 font-mono">{conn?.discom.split(' ')[0]}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                          {new Date(outage.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          <span className="text-slate-400 block text-[10px] font-sans">{new Date(outage.startTime).toLocaleDateString()}</span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                          {outage.restorationTime ? (
                            <>
                              {new Date(outage.restorationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              <span className="text-slate-400 block text-[10px] font-sans">{new Date(outage.restorationTime).toLocaleDateString()}</span>
                            </>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400 font-bold">Ongoing</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-900 dark:text-slate-100 font-bold tabular-nums">
                          {formatDurationMinutes(outage.durationMinutes)}
                        </td>
                        <td className="px-4 py-3.5 font-sans text-slate-600 dark:text-slate-300 capitalize text-[11px]">
                          {outage.outageType.replace(/_/g, ' ')}
                        </td>
                        <td className="px-4 py-3.5 font-sans">
                          <Badge status={outage.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right font-sans">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onNavigate('outage_details', outage.id)}
                          >
                            Details
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Mobile Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(outage => {
            const conn = connections[outage.connectionId];
            return (
              <div
                key={outage.id}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-3 hover:shadow-xs transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-xs text-sky-600 dark:text-sky-400 font-bold block">{outage.id}</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{conn?.consumerName}</h3>
                  </div>
                  <Badge status={outage.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-sans">Duration</span>
                    <span className="text-slate-900 dark:text-slate-100 font-bold">{formatDurationMinutes(outage.durationMinutes)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-sans">Typology</span>
                    <span className="text-slate-700 dark:text-slate-300 font-sans capitalize">{outage.outageType.replace(/_/g, ' ')}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                  {outage.description}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {new Date(outage.startTime).toLocaleDateString()}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onNavigate('outage_details', outage.id)}
                  >
                    View Dossier
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
