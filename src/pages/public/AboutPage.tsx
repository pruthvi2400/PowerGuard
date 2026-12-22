import React from 'react';
import { Zap, ShieldCheck, Cpu, Database, Users, Building, ArrowRight } from 'lucide-react';
import { Button } from '../../components/common/Button';

interface AboutPageProps {
  onNavigate: (view: string) => void;
  onGetStarted: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onGetStarted }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-16">
      
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 px-3.5 py-1.5 rounded-full shadow-2xs">
          <Zap className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span>Platform Mission</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          About PowerGuard India
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Building India's independent digital infrastructure for electricity outage intelligence, consumer rights enforcement, and distribution reliability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Bridging the Information Asymmetry in Indian Power Distribution
          </h2>
          <p>
            India possesses one of the world's largest synchronized electrical grids, generating over 1,800 Terawatt-hours annually. However, at the last mile—the 11kV distribution feeders serving homes, commercial establishments, and farms—consumers routinely face unannounced power interruptions.
          </p>
          <p>
            Despite clear regulations enacted under the <strong>Electricity (Rights of Consumers) Rules 2020</strong>, less than 0.1% of eligible consumers receive statutory compensation because of absence of timestamped evidence and lack of automated corroboration.
          </p>
          <p>
            PowerGuard India solves this by providing citizens with a tamper-evident reporting and tracking platform. We combine crowd-sourced corroboration with SCADA telemetry benchmarks to generate legally compliant evidence dossiers for DISCOMs, CGRF tribunals, and State Electricity Ombudsmen.
          </p>
        </div>

        <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider font-mono">
            Architectural Guarantees
          </h3>
          <ul className="space-y-3.5 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 dark:text-slate-100">Zero Vendor Lock-in:</strong> Built on open standards and portable schemas, ready for sovereign Indian cloud infrastructure.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Cpu className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 dark:text-slate-100">Explainable AI & Physics Models:</strong> Grounded in electrical engineering laws and meteorological storm correlations, never hallucinated black-box scores.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Database className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 dark:text-slate-100">Statutory Compliance:</strong> Continuous integration with state regulations (DERC, KERC, MERC, UPERC, TNERC).
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div className="p-8 bg-gradient-to-br from-sky-50/70 via-white to-blue-50/30 dark:from-slate-900 dark:to-slate-900/80 border border-sky-100 dark:border-slate-800 rounded-2xl shadow-sm text-center space-y-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Join the Consumer Reliability Movement</h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Start recording power interruptions in your neighborhood and hold distribution companies accountable to guaranteed performance standards.
        </p>
        <div className="pt-2">
          <Button onClick={onGetStarted}>
            Create Free Account
          </Button>
        </div>
      </div>

    </div>
  );
};
