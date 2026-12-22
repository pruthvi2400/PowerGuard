import React from 'react';
import { 
  Zap, 
  MapPin, 
  Clock, 
  FileCheck2, 
  Scale, 
  ShieldCheck, 
  Activity, 
  ArrowRight,
  HelpCircle,
  Building
} from 'lucide-react';
import { Button } from '../../components/common/Button';

interface HowItWorksPageProps {
  onNavigate: (view: string) => void;
  onGetStarted: () => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate, onGetStarted }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-16">
      
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 px-3 py-1 rounded-full shadow-2xs">
          <Zap className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span>Outage Intelligence Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          How PowerGuard India Works
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          An end-to-end audit trail protecting consumer rights across grid reporting, feeder corroboration, duration calculation, and statutory compensation.
        </p>
      </div>

      {/* Detailed 5-Step Process */}
      <div className="space-y-6 relative">
        <div className="hidden md:block absolute left-6 top-8 bottom-8 w-0.5 bg-slate-200 dark:bg-slate-800" />

        {[
          {
            step: '01',
            title: 'Add Your Electricity Connection',
            subtitle: 'Digital Twin of Your Meter',
            icon: Building,
            desc: 'Register with your Consumer Number (CA Number) and Meter Number from your monthly electricity bill. PowerGuard maps your connection to your local Distribution Company (DISCOM), sub-station, and 11kV distribution feeder.'
          },
          {
            step: '02',
            title: 'Report Unscheduled Power Drop',
            subtitle: 'One-Tap Outage Intimation',
            icon: Clock,
            desc: 'When power drops, log the incident immediately. Select whether it is a complete blackout, single-phase dropout, voltage surge, or tripping loop. Optional: attach a quick photo of your dark street or unpowered digital meter.'
          },
          {
            step: '03',
            title: 'Multi-Consumer Corroboration Engine',
            subtitle: 'Eliminating Utility Denial',
            icon: Activity,
            desc: 'Utilities frequently dismiss individual calls as internal house wiring faults. PowerGuard clusters simultaneous reports occurring within the same geographical feeder zone. Once 3+ consumers corroborate, a Verified Outage Incident is automatically instantiated.'
          },
          {
            step: '04',
            title: 'Automated Restoration Duration Tracking',
            subtitle: 'Programmatic Mathematics',
            icon: FileCheck2,
            desc: 'When power is restored, confirm restoration in the app. The system programmatically calculates Outage Duration = Restoration Time − Start Time. The audit log records timestamps in an immutable ledger.'
          },
          {
            step: '05',
            title: 'SERC Compensation Assessment & CGRF Claim',
            subtitle: 'Statutory Redressal Dossier',
            icon: Scale,
            desc: 'The regulatory engine compares your duration against State Electricity Regulatory Commission (SERC) Guaranteed Standards. If your outage exceeds statutory limits (e.g., >4 hours), an automated claim dossier is prepared for submission to DISCOM and CGRF.'
          }
        ].map((item, idx) => {
          return (
            <div key={idx} className="relative flex items-start gap-4 md:gap-6 group">
              <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 text-sky-600 dark:text-sky-400 font-mono font-bold text-sm z-10 group-hover:border-sky-500 shadow-2xs transition-colors">
                {item.step}
              </div>
              <div className="flex-1 p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs hover:shadow-xs transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{item.title}</h3>
                  <span className="text-xs font-mono font-medium text-sky-600 dark:text-sky-400">{item.subtitle}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          );
        })}

      </div>

      {/* Consumer Rights Summary */}
      <div className="p-8 bg-gradient-to-br from-sky-50/70 via-white to-blue-50/30 dark:from-slate-900 dark:to-slate-900/80 border border-sky-100 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          The Legal Foundation: Ministry of Power Rules 2020
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Prior to December 2020, electricity consumers in India had no statutory right to continuous power. The Ministry of Power notified the <strong>Electricity (Rights of Consumers) Rules 2020</strong>, making it mandatory for distribution licensees to supply 24x7 power to all consumers, subject to compensation for unnotified interruptions. PowerGuard India operationalizes these rules by providing consumers with the digital intelligence required to enforce them.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Button onClick={onGetStarted}>
            Register & Protect Your Rights
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('consumer_rights')}>
            View State Regulatory Charters
          </Button>
        </div>
      </div>

    </div>
  );
};
