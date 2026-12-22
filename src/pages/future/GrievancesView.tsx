import React from 'react';
import { Landmark, AlertCircle, Scale, ShieldCheck, ArrowRight, Clock, FileText } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { InfoTooltip } from '../../components/common/Tooltip';

export const GrievancesView: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      
      {/* Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-blue-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold">Week 3 Grievance Architecture</div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                CGRF & Electricity Ombudsman Escalation Pipeline
              </h1>
              <InfoTooltip
                title="Grievance Escalation"
                content="Statutory progression model ensuring citizen power grievances escalate automatically from utility cells to CGRF tribunals and the State Electricity Ombudsman."
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3-Tier Escalation Ladder */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl space-y-4 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-sky-600 dark:text-sky-400 font-bold">TIER 1 · UTILITY LEVEL</span>
            <span className="text-[11px] font-mono text-slate-500 font-medium">Timeline: 4 - 24 hrs</span>
          </div>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">DISCOM Internal Cell</h3>
            <InfoTooltip
              title="Tier 1 - DISCOM Internal"
              content="Direct complaint lodged via DISCOM 1912 docket. If power interruption exceeds 24 hours without force majeure, automatic ticket breach triggers escalation to Tier 2."
            />
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            First point of complaint logging. Breaches after 24h trigger automatic docketing for statutory forum escalation.
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500">
            Statutory Reference: Section 42(5), Electricity Act 2003
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl space-y-4 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-sky-600 dark:text-sky-400 font-bold">TIER 2 · INDEPENDENT TRIBUNAL</span>
            <span className="text-[11px] font-mono text-slate-500 font-medium">Timeline: 30 - 45 days</span>
          </div>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">CGRF Forum</h3>
            <InfoTooltip
              title="Tier 2 - CGRF"
              content="Independent quasi-judicial forum headed by a retired District Judge. Evaluates evidence dossiers, photographic proof, and orders binding financial compensation."
            />
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Independent tribunal evaluating certified evidence dossiers, issuing binding orders on utility management.
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500">
            Order Enforcement: Binding on DISCOM MD
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl space-y-4 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-sky-600 dark:text-sky-400 font-bold">TIER 3 · APPELLATE STATUTE</span>
            <span className="text-[11px] font-mono text-slate-500 font-medium">Timeline: 60 days</span>
          </div>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Electricity Ombudsman</h3>
            <InfoTooltip
              title="Tier 3 - State Ombudsman"
              content="Statutory authority appointed by the State Electricity Regulatory Commission. Adjudicates non-implementation of CGRF awards and system-wide licensee defaults."
            />
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            State-level statutory authority adjudicating non-compliance of CGRF orders and systemic licensee defaults.
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500">
            Statutory Reference: Section 42(6), Electricity Act 2003
          </div>
        </div>

      </div>

      {/* Mock Grievance Docket Preview */}
      <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Sample CGRF Dispute Docket Structure (Week 3 Data Model)</h3>
          <Badge status="pending" label="Draft Architecture" />
        </div>

        <div className="p-5 bg-slate-900 text-slate-200 rounded-xl border border-slate-800 font-mono text-xs space-y-3">
          <div className="text-sky-400 font-bold text-sm">DOCKET ID: CGRF-BLR-2026-0814</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
            <div><span className="text-slate-400">Forum:</span> CGRF Bengaluru South Area Office</div>
            <div><span className="text-slate-400">Petitioner:</span> Priya Sharma (BESCOM-94821039)</div>
            <div><span className="text-slate-400">Respondent:</span> Executive Engineer (Elec), HAL Division</div>
            <div><span className="text-slate-400">Subject:</span> Repeated 5h 30m unnotified feeder interruption</div>
            <div className="sm:col-span-2"><span className="text-slate-400">Evidence:</span> 4 photo artifacts, 14 corroborated neighbor reports</div>
            <div><span className="text-slate-400">Claim Amount:</span> <span className="text-teal-400 font-bold">₹250 INR + Statutory Interest</span></div>
          </div>
        </div>
      </div>

    </div>
  );
};
