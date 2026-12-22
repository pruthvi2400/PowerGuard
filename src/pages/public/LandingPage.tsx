import React from 'react';
import { 
  Zap, 
  ArrowRight, 
  Clock, 
  ShieldCheck, 
  FileCheck2, 
  Scale, 
  MapPin, 
  Activity, 
  CheckCircle2, 
  AlertTriangle,
  Building2,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { Button } from '../../components/common/Button';

interface LandingPageProps {
  onNavigate: (view: string) => void;
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onGetStarted }) => {
  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 md:pt-16 overflow-hidden">
        {/* Subtle grid backdrop decoration */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0284c70a_1px,transparent_1px),linear-gradient(to_bottom,#0284c70a_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10 space-y-6">
          
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 px-3.5 py-1.5 rounded-full shadow-2xs">
            <Zap className="w-3.5 h-3.5 fill-sky-600 text-sky-600 dark:text-sky-400" />
            <span>Electricity (Rights of Consumers) Rules 2020 Compliance Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight text-balance leading-[1.15]">
            Know. Report. Verify. Claim.
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto text-balance leading-relaxed">
            AI-powered electricity outage intelligence for Indian citizens. Transform unnotified blackouts into corroborated evidence, automated restoration tracking, and statutory compensation claims.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a href="?outage-log" className="rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800">
              Open outage log
            </a>
            <Button size="lg" onClick={onGetStarted} icon={<ArrowRight className="w-4 h-4" />}>
              Continue to demo
            </Button>
            <Button size="lg" variant="secondary" onClick={() => onNavigate('how_it_works')}>
              Explore How It Works
            </Button>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Tamper-evident timestamping</span>
            </div>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Multi-consumer feeder corroboration</span>
            </div>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>State ERC standard calculations</span>
            </div>
          </div>

        </div>

        {/* Live Interactive Hero Simulation Card */}
        <div className="max-w-4xl mx-auto mt-12 px-4 sm:px-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl p-6 sm:p-7 relative overflow-hidden">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
              <div>
                <div className="text-[11px] uppercase font-mono tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                  Live Incident Monitoring (Demo Sample)
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  11kV Feeder #IND-04 · Bengaluru Urban · BESCOM
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 text-xs font-mono font-medium">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span>ACTIVE OUTAGE: 01h 48m</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Corroborated Reports</div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 tabular-nums">14 Consumers</div>
                <div className="text-[11px] text-teal-600 dark:text-teal-400 mt-1 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                  High confidence cluster (0.94)
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">KERC Guaranteed Threshold</div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 tabular-nums">4.0 Hours</div>
                <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium">Compensation clock active in 2h 12m</div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Statutory Entitlement Rate</div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 tabular-nums">₹50 / hr</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Clause 8, KERC Performance Standard</div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Automatic telemetry checks active across 12th Main Indiranagar
              </span>
              <button 
                onClick={onGetStarted}
                className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>View Full Incident Report</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 2. THE 4-STAGE CORE MECHANISM */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="text-xs uppercase font-mono tracking-wider font-bold text-sky-600 dark:text-sky-400">
            The PowerGuard Pipeline
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            From Sudden Blackout to Legally Defensible Claim
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The platform bridges the information asymmetry between power consumers and distribution utilities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="p-6 bg-white dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-3 shadow-2xs hover:shadow-md transition-all hover:border-sky-300 dark:hover:border-sky-700">
            <div className="text-sky-600 dark:text-sky-400 font-mono text-sm font-bold">01. Log & Timestamp</div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Report Instantly</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Log power drops via mobile or desktop. Capture approximate start times, outage typology (phase drop, complete blackout, voltage dip), and meter photos.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-3 shadow-2xs hover:shadow-md transition-all hover:border-sky-300 dark:hover:border-sky-700">
            <div className="text-sky-600 dark:text-sky-400 font-mono text-sm font-bold">02. Corroborate Feeder</div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Community Corroboration</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              When multiple consumers on the same 11kV feeder report simultaneous loss, the platform automatically synthesizes an incident cluster, preventing utility denial.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-3 shadow-2xs hover:shadow-md transition-all hover:border-sky-300 dark:hover:border-sky-700">
            <div className="text-sky-600 dark:text-sky-400 font-mono text-sm font-bold">03. Track Duration</div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Programmatic Duration</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Outage duration is calculated mathematically upon confirmed restoration. No manual guesswork; durations are auditable against SCADA records.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 rounded-xl space-y-3 shadow-2xs hover:shadow-md transition-all hover:border-sky-300 dark:hover:border-sky-700">
            <div className="text-sky-600 dark:text-sky-400 font-mono text-sm font-bold">04. Claim & Escalate</div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Statutory Compensation</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Matches your duration against State ERC rules (DERC, KERC, MERC, UPERC). Generates structured claim dossiers for DISCOM, CGRF, and Electricity Ombudsman.
            </p>
          </div>

        </div>
      </section>

      {/* 3. CONSUMER RIGHTS REVOLUTION SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-sky-50/70 via-white to-teal-50/40 dark:from-slate-900 dark:to-slate-900/80 border border-sky-100 dark:border-slate-800 rounded-2xl p-8 md:p-12 shadow-sm relative overflow-hidden">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-3 py-1 rounded-full shadow-2xs">
                <Scale className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Statutory Consumer Protection</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 text-balance">
                You Are Legally Entitled to 24x7 Uninterrupted Electricity
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Under the landmark Electricity (Rights of Consumers) Rules 2020 notified by the Government of India, 24x7 electricity supply is a consumer right. Distribution licensees are mandated to provide uninterrupted supply and pay compensation for unnotified failures.
              </p>
              
              <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>Mandatory 24-hour advance public intimation for planned shutdowns</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>Statutory restoration timelines for blown transformers (max 12–24h)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>Automatic bill credits or compensation claims when thresholds are breached</span>
                </li>
              </ul>

              <div className="pt-2">
                <Button variant="secondary" onClick={() => onNavigate('consumer_rights')}>
                  Read Your State ERC Charter
                </Button>
              </div>
            </div>

            {/* Jurisdiction Matrix Preview */}
            <div className="space-y-3 font-mono text-xs">
              <div className="p-4 bg-white dark:bg-slate-950/80 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-slate-900 dark:text-slate-100 font-semibold font-sans">Delhi (DERC)</div>
                  <div className="text-[11px] text-slate-500">Supply Code Reg 24</div>
                </div>
                <div className="text-right">
                  <div className="text-amber-600 dark:text-amber-400 font-bold">₹50 / hr after 2h</div>
                  <div className="text-[10px] text-slate-500">Max ₹200 / day</div>
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-slate-950/80 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-slate-900 dark:text-slate-100 font-semibold font-sans">Karnataka (KERC)</div>
                  <div className="text-[11px] text-slate-500">Performance Standard Clause 8</div>
                </div>
                <div className="text-right">
                  <div className="text-amber-600 dark:text-amber-400 font-bold">₹50 / hr after 4h</div>
                  <div className="text-[10px] text-slate-500">Max ₹250 / day</div>
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-slate-950/80 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-slate-900 dark:text-slate-100 font-semibold font-sans">Maharashtra (MERC)</div>
                  <div className="text-[11px] text-slate-500">SOP Regulations 2021</div>
                </div>
                <div className="text-right">
                  <div className="text-amber-600 dark:text-amber-400 font-bold">₹100 / hr after 4h</div>
                  <div className="text-[10px] text-slate-500">Max ₹500 / day</div>
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-slate-950/80 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-slate-900 dark:text-slate-100 font-semibold font-sans">National Baseline</div>
                  <div className="text-[11px] text-slate-500">Ministry of Power 2020 Rules</div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-600 dark:text-emerald-400 font-bold">₹50 / hr after 6h</div>
                  <div className="text-[10px] text-slate-500">Universal benchmark</div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 4. DISCOM DIRECTORY TEASER */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <div className="text-xs uppercase font-mono tracking-wider font-semibold text-slate-500 dark:text-slate-400">
          Supported Utilities
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          Works Seamlessly Across India's Distribution Companies
        </h3>
        
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
          {['BESCOM (Karnataka)', 'Tata Power DDL (Delhi)', 'BSES Rajdhani (Delhi)', 'MSEDCL (Maharashtra)', 'UPPCL (Uttar Pradesh)', 'TANGEDCO (Tamil Nadu)', 'TSSPDCL (Telangana)', 'WBSEDCL (West Bengal)'].map((discom, i) => (
            <div key={i} className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs hover:border-sky-300 dark:hover:border-sky-700 transition-colors">
              {discom}
            </div>
          ))}
        </div>
      </section>

      {/* 5. CALL TO ACTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="p-8 sm:p-12 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-700 text-white shadow-xl space-y-6 relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Never Let An Unnotified Blackout Go Unrecorded
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl mx-auto leading-relaxed">
              Register your electricity meter in under 2 minutes. Start building verified historical evidence for reliable grid supply and legal claim settlement.
            </p>
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Button 
                size="lg" 
                onClick={onGetStarted}
                className="bg-white hover:bg-slate-50 text-sky-900 font-bold border-0 shadow-md"
              >
                Register Consumer Connection
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                onClick={() => onNavigate('contact')}
                className="bg-transparent hover:bg-sky-500/20 text-white border-white/40 hover:border-white font-medium"
              >
                Find Your DISCOM Contacts
              </Button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
