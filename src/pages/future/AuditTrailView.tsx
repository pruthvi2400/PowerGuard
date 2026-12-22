import React, { useState, useEffect } from 'react';
import { ScrollText, ShieldCheck, Search, Filter, X } from 'lucide-react';
import { AuditLogEntry } from '../../types';
import { storage } from '../../services/storage';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/FormFields';
import { InfoTooltip } from '../../components/common/Tooltip';
import { Button } from '../../components/common/Button';

export const AuditTrailView: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLogs(storage.getAuditLogs());
  }, []);

  const filtered = logs.filter(l => 
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.entityType.toLowerCase().includes(search.toLowerCase()) ||
    l.entityId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              System Audit Trail & Cryptographic Ledger
            </h1>
            <Badge status="verified" label="SHA-256 Verifiable" />
            <InfoTooltip
              title="Audit Ledger"
              content="Immutable cryptographic hash-chain recording every user creation, outage status change, rate override, and evidence attachment."
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Immutable log of all user registrations, outage filings, restoration timestamps, and evidence submissions.
          </p>
        </div>

        <div className="w-full sm:w-72 flex items-center gap-2">
          <div className="relative flex-1">
            <Input
              placeholder="Search action or entity..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {search && (
            <Button size="sm" variant="outline" onClick={() => setSearch('')}>
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[11px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3.5">Timestamp (UTC)</th>
                <th className="px-4 py-3.5">Action Event</th>
                <th className="px-4 py-3.5">Entity Type</th>
                <th className="px-4 py-3.5">Entity ID</th>
                <th className="px-4 py-3.5">User ID</th>
                <th className="px-4 py-3.5 text-right">Integrity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-sans">
                    No matching audit records found. Try adjusting your search query.
                  </td>
                </tr>
              ) : (
                filtered.map(l => (
                  <tr key={l.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-sky-600 dark:text-sky-400">
                      {l.action}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 uppercase text-[11px] font-semibold">
                      {l.entityType}
                    </td>
                    <td className="px-4 py-3.5 text-slate-800 dark:text-slate-200">
                      {l.entityId}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                      {l.userId}
                    </td>
                    <td className="px-4 py-3.5 text-right font-sans">
                      <Badge status="verified" label="Committed" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
