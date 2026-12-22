import React, { useState } from 'react';
import { 
  Scale, 
  BookOpen, 
  AlertCircle, 
  CheckCircle2, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Building2,
  FileText
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { SEED_COMPENSATION_RULES } from '../../services/storage';

interface ConsumerRightsPageProps {
  onNavigate: (view: string) => void;
  onGetStarted: () => void;
}

export const ConsumerRightsPage: React.FC<ConsumerRightsPageProps> = ({ onNavigate, onGetStarted }) => {
  const [selectedState, setSelectedState] = useState<'all' | 'delhi' | 'karnataka' | 'maharashtra'>('all');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 border border-teal-200 dark:border-teal-800 px-3.5 py-1.5 rounded-full shadow-2xs">
          <Scale className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>Statutory Framework & Regulations</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          Indian Electricity Consumer Rights & SERC Standards
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Comprehensive guide to statutory rights under the Electricity (Rights of Consumers) Rules 2020 and State Regulatory Commissions.
        </p>
      </div>

      {/* Primary Key Rights Charter */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="text-sky-600 dark:text-sky-400 font-mono text-xs font-bold">RIGHT 01</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">24x7 Reliable Power Supply</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Distribution licensees are obligated to supply 24-hour power to all consumer categories. Load shedding cannot be imposed without prior notification except during unforeseen technical force majeure.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="text-sky-600 dark:text-sky-400 font-mono text-xs font-bold">RIGHT 02</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Statutory Compensation</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            If the utility exceeds specified restoration timelines for line faults, burnt transformers, or scheduled outages, consumers are entitled to automatic compensation credited in their electricity bill.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="text-sky-600 dark:text-sky-400 font-mono text-xs font-bold">RIGHT 03</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">3-Tier Grievance Redressal</h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Right to escalate unresolved complaints from the DISCOM Internal Cell to an independent Consumer Grievance Redressal Forum (CGRF), and finally to the State Electricity Ombudsman.
          </p>
        </div>

      </div>

      {/* State-by-State SERC Compensation Matrix */}
      <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              State Electricity Regulatory Commission (SERC) Guaranteed Standards
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Authorized compensation rates under section 57 & 86 of the Electricity Act 2003
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium">
            <button
              onClick={() => setSelectedState('all')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${selectedState === 'all' ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 font-bold shadow-2xs' : 'text-slate-600 dark:text-slate-400'}`}
            >
              All Charters
            </button>
            <button
              onClick={() => setSelectedState('delhi')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${selectedState === 'delhi' ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 font-bold shadow-2xs' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Delhi (DERC)
            </button>
            <button
              onClick={() => setSelectedState('karnataka')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${selectedState === 'karnataka' ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 font-bold shadow-2xs' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Karnataka (KERC)
            </button>
            <button
              onClick={() => setSelectedState('maharashtra')}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${selectedState === 'maharashtra' ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 font-bold shadow-2xs' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Maha (MERC)
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {SEED_COMPENSATION_RULES
            .filter(r => {
              if (selectedState === 'delhi') return r.sercJurisdiction.includes('DERC');
              if (selectedState === 'karnataka') return r.sercJurisdiction.includes('KERC');
              if (selectedState === 'maharashtra') return r.sercJurisdiction.includes('MERC');
              return true;
            })
            .map((rule) => (
              <div key={rule.id} className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span>{rule.sercJurisdiction}</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{rule.regulationRef}</div>
                </div>

                <div className="flex items-center gap-6 font-mono text-xs">
                  <div>
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Threshold</span>
                    <span className="text-slate-800 dark:text-slate-200 font-semibold tabular-nums">&gt; {rule.minOutageHoursForCompensation} hours</span>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Hourly Rate</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold tabular-nums">₹{rule.ratePerHourInr} / hr</span>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Daily Cap</span>
                    <span className="text-slate-800 dark:text-slate-200 font-semibold tabular-nums">₹{rule.dailyMaximumInr} / day</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* The 3-Tier Escalation Process */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          How to Escalate an Unresolved Power Grievance
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="text-xs font-mono text-sky-600 dark:text-sky-400 font-bold">STAGE 1 · UTILITY LEVEL</div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">DISCOM Grievance Cell</h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Register complaint on 1912 or DISCOM portal. Mandated resolution time: 4 to 24 hours for supply, 7 days for billing issues.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="text-xs font-mono text-sky-600 dark:text-sky-400 font-bold">STAGE 2 · INDEPENDENT FORUM</div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">CGRF (Consumer Forum)</h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              If unresolved in 15 days or dissatisfied with DISCOM ruling, file before the Consumer Grievance Redressal Forum. Decisions binding on utility.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="text-xs font-mono text-sky-600 dark:text-sky-400 font-bold">STAGE 3 · APPELLATE AUTHORITY</div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">Electricity Ombudsman</h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Appeals against CGRF orders can be presented to the State Electricity Ombudsman within 30 days. Independent statutory judge for power consumers.
            </p>
          </div>
        </div>
      </div>

      {/* Call to action */}
      <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">Ready to audit your electricity connection?</h4>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Log past blackouts and prepare your evidence dossier today.</p>
        </div>
        <Button onClick={onGetStarted}>
          Register Your Connection
        </Button>
      </div>

    </div>
  );
};
