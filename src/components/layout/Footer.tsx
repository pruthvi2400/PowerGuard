import React from 'react';
import { Zap, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onNavigate?: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 py-10 mt-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold text-sm">
              <div className="w-6 h-6 rounded-md bg-sky-50 dark:bg-sky-950 border border-sky-200 dark:border-sky-800 flex items-center justify-center text-sky-600 dark:text-sky-400">
                <Zap className="w-3.5 h-3.5 fill-sky-500/20 text-sky-600 dark:text-sky-400" />
              </div>
              <span>PowerGuard India</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px]">
              Electricity Outage Intelligence, Economic Loss Analytics & Statutory Grievance Management Platform.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Independent Consumer & Utility Intelligence</span>
            </div>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-slate-200 font-semibold mb-3 text-xs">Core Workflows</h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button onClick={() => onNavigate?.('report_outage')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  Report Electricity Outage
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate?.('active_outages')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  Restoration Duration Tracker
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate?.('connections')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  Manage Electricity Connections
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate?.('evidence')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  Outage Evidence Vault
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-slate-200 font-semibold mb-3 text-xs">Regulatory Framework</h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button onClick={() => onNavigate?.('consumer_rights')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  Electricity (Rights of Consumers) Rules 2020
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate?.('consumer_rights')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  SERC Guaranteed Performance Standards
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate?.('grievances')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  CGRF & Ombudsman Escalation Ladder
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate?.('compensation')} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer">
                  Statutory Compensation Matrix
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-slate-200 font-semibold mb-3 text-xs">DISCOM Directory</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-2">
              Integrated across 70+ state and private utilities including BESCOM, Tata Power DDL, BSES, MSEDCL, UPPCL, TANGEDCO, and TSSPDCL.
            </p>
            <div className="font-mono text-[10px] text-sky-600 dark:text-sky-400 font-semibold">
              Energy & Intelligence Platform
            </div>
          </div>

        </div>

        {/* Regulatory & Legal Transparency Disclaimer */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1.5 mb-6">
          <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <span>Regulatory & Analytical Transparency Disclaimer</span>
          </div>
          <p className="leading-relaxed">
            PowerGuard India provides analytical and informational assistance. Outage durations, business economic impacts, and compensation estimates are computed in accordance with published State Electricity Regulatory Commission (SERC) regulations, reported factory downtime parameters, and user policies. Final compensation, billing credits, or insurance claims are determined solely by the competent distribution licensees, insurance underwriters, Consumer Grievance Redressal Forums (CGRF), and State Electricity Ombudsmen.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <div>
            © 2026 PowerGuard India. Built with open standards and public utility data protocols.
          </div>
          <div className="flex items-center gap-4 mt-2 sm:mt-0 font-medium">
            <span className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer">Privacy Policy</span>
            <span>·</span>
            <span className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer">Terms of Service</span>
            <span>·</span>
            <span className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer">Audit Ledger Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
