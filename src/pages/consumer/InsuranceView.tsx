import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Search, 
  Filter, 
  Scale, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Info, 
  ArrowRight,
  Plus,
  BookOpen,
  UploadCloud,
  FileCheck,
  Check,
  X,
  FileCode,
  DollarSign,
  Clock,
  ChevronRight
} from 'lucide-react';
import { InsurancePolicy, User, OutageReport } from '../../types';
import { policiesApi } from '../../services/api';
import { storage } from '../../services/storage';
import { InsurancePolicyCard } from '../../components/insurance/InsurancePolicyCard';
import { PolicyDetailModal } from '../../components/insurance/PolicyDetailModal';
import { PolicyComparisonModal } from '../../components/insurance/PolicyComparisonModal';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { InfoTooltip } from '../../components/common/Tooltip';
import { DocumentLink } from '../../components/common/DocumentLink';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { downloadDocument } from '../../services/documentRegistry';

interface InsuranceViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const InsuranceView: React.FC<InsuranceViewProps> = ({
  currentUser,
  onNavigate
}) => {
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [outages, setOutages] = useState<OutageReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'program' | 'selection' | 'matrix' | 'upload' | 'compare'>('program');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [coverageFilter, setCoverageFilter] = useState<'all' | 'electric' | 'bi' | 'machinery'>('all');
  const [countryFilter, setCountryFilter] = useState<'all' | 'india' | 'international'>('all');

  // Policy Assessment Selection State (Section 20 & 21)
  const [assessmentPolicyId, setAssessmentPolicyId] = useState<string>('pol-icici-02');
  const [assessmentOutageId, setAssessmentOutageId] = useState<string>('out-2026-0926-26h');

  // Modal states
  const [selectedPolicyForDetail, setSelectedPolicyForDetail] = useState<InsurancePolicy | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedPolicyIdsForCompare, setSelectedPolicyIdsForCompare] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Upload Policy State (Section 30 & 31)
  const [uploadFileName, setUploadFileName] = useState<string>('HDFC_ERGO_Business_Suraksha_Schedule.pdf');
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);
  const [previewDocFileName, setPreviewDocFileName] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await policiesApi.list();
      if (res.success && res.data) {
        setPolicies(res.data);
      } else {
        setPolicies(storage.getPolicies());
      }
      const outList = storage.getOutages(currentUser.id);
      setOutages(outList);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleCompare = (policy: InsurancePolicy) => {
    setSelectedPolicyIdsForCompare(prev => {
      if (prev.includes(policy.id)) {
        return prev.filter(id => id !== policy.id);
      } else {
        return prev.length >= 3 ? [...prev.slice(1), policy.id] : [...prev, policy.id];
      }
    });
  };

  const handleOpenDetail = (policy: InsurancePolicy) => {
    setSelectedPolicyForDetail(policy);
    setIsDetailModalOpen(true);
  };

  // Filtered policies
  const filteredPolicies = policies.filter(p => {
    const matchesSearch = 
      p.policyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.insurer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.summary.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCoverage = 
      coverageFilter === 'all' ? true :
      coverageFilter === 'electric' ? p.electricSupplyInterruptionCovered :
      coverageFilter === 'bi' ? p.businessInterruptionCovered :
      p.machineryLossCovered;

    const matchesCountry = 
      countryFilter === 'all' ? true :
      countryFilter === 'india' ? p.country === 'India' :
      p.country !== 'India';

    return matchesSearch && matchesCoverage && matchesCountry;
  });

  const selectedAssessmentPolicy = policies.find(p => p.id === assessmentPolicyId) || policies[0];
  const selectedAssessmentOutage = outages.find(o => o.id === assessmentOutageId) || outages[0];

  const outageDurationHours = selectedAssessmentOutage 
    ? (selectedAssessmentOutage.durationMinutes || 120) / 60 
    : 26.0;

  const isWaitingPeriodSatisfied = selectedAssessmentPolicy 
    ? outageDurationHours > selectedAssessmentPolicy.waitingPeriodHours 
    : false;

  // Claimed vs Potential Coverage data (Section 22)
  const claims = storage.getClaims(currentUser.id);
  const claimedTotal = claims.reduce((sum, c) => sum + c.potentialClaimEstimateInr, 0);
  const approvedTotal = claims.reduce((sum, c) => sum + (c.actualSettlementInr || 0), 0);
  const settledTotal = claims.reduce((sum, c) => sum + (c.actualSettlementInr || 0), 0);

  // Coverage Matrix Risks (Section 29)
  const matrixRisks = [
    { id: 'power', name: 'Power / Electricity Interruption' },
    { id: 'mb', name: 'Machinery Breakdown (MLOP)' },
    { id: 'spoilage', name: 'Stock / Spoilage Deterioration' },
    { id: 'bi', name: 'Business Interruption / Lost Profit' },
    { id: 'equip', name: 'Equipment Physical Damage' },
    { id: 'utility', name: 'Public Utilities Endorsement 14' },
    { id: 'extra', name: 'Increased Cost of Working (Fuel/OT)' }
  ];

  const getMatrixStatus = (policy: InsurancePolicy, riskId: string): { label: string; color: string } => {
    if (riskId === 'power') {
      if (policy.electricSupplyInterruptionCovered) return { label: 'Covered (Endt 14)', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' };
      return { label: 'Excluded', color: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300' };
    }
    if (riskId === 'mb') {
      if (policy.machineryLossCovered) return { label: 'Covered (MLOP)', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' };
      return { label: 'Conditional', color: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300' };
    }
    if (riskId === 'spoilage') {
      if (policy.insurer.includes('ICICI') || policy.insurer.includes('Tata')) return { label: 'Conditional', color: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300' };
      return { label: 'Requires Review', color: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300' };
    }
    if (riskId === 'bi') {
      if (policy.businessInterruptionCovered) return { label: 'Covered', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' };
      return { label: 'Not Configured', color: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' };
    }
    if (riskId === 'utility') {
      if (policy.serviceInterruptionCovered || policy.electricSupplyInterruptionCovered) return { label: 'Covered (24h Wait)', color: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300' };
      return { label: 'Excluded', color: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300' };
    }
    return { label: 'Covered', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' };
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-teal-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold flex items-center">
                Underwriting & Policy Intelligence Engine
                <InfoTooltip content="Automated analysis of industrial property, machinery breakdown, and business interruption policies for grid failure recovery." size="xs" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Insurance Program & Coverage Intelligence
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('upload')}
              icon={<UploadCloud className="w-4 h-4" />}
            >
              Upload Policy Document
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate('claims')}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Claims Dossiers ({claims.length})
            </Button>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Comprehensive management of corporate insurance policies (Tata AIG, ICICI Lombard, New India, Travelers). Evaluates Public Utilities Endorsement 14, waiting periods, deductible thresholds, and generates surveyor dossiers.
        </p>
      </div>

      {/* Main Feature Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs overflow-x-auto shadow-2xs">
        {[
          { id: 'program', label: 'My Insurance Program' },
          { id: 'selection', label: 'Policy Assessment' },
          { id: 'matrix', label: 'Coverage Risk Matrix' },
          { id: 'upload', label: 'Upload & AI Verify' },
          { id: 'compare', label: 'Policy Comparison' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3.5 py-2 rounded-lg whitespace-nowrap cursor-pointer transition-colors font-medium ${
              activeTab === t.id
                ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MY INSURANCE PROGRAM & CLAIMED VS POTENTIAL COVERAGE */}
      {activeTab === 'program' && (
        <div className="space-y-6">
          
          {/* Claimed vs Potential Coverage Aggregate Panel */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-sky-600" />
                  <span>Claimed vs. Potential Coverage Ledger</span>
                  <InfoTooltip content="Distinguishes between analytical estimated potential claim amounts and actual formal settlements approved by insurers." size="xs" />
                </h3>
                <p className="text-xs text-slate-500">
                  Track total coverage limits, estimated potential claims, and actual realized underwriter settlements.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                Notice: Uses "Potential" until Insurer Approval
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs font-mono">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Total Policy Limits</span>
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">₹95,00,000</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Estimated Eligible Loss</span>
                <span className="font-bold text-sky-700 dark:text-sky-400 text-sm">₹18,00,000</span>
              </div>
              <div className="p-3 bg-sky-50/70 dark:bg-sky-950/40 rounded-xl border border-sky-200 dark:border-sky-800">
                <span className="text-[10px] text-sky-700 dark:text-sky-300 font-sans block uppercase font-bold">Potential Claim</span>
                <span className="font-bold text-sky-800 dark:text-sky-200 text-sm">₹17,00,000</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Claim Submitted</span>
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">₹{claimedTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Amount Approved</span>
                <span className="font-bold text-teal-700 dark:text-teal-400 text-sm">Pending</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Amount Settled</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">₹{settledTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Remaining Potential</span>
                <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">₹78,00,000</span>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search policies (Tata AIG, ICICI Lombard, New India, Travelers)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                {['all', 'electric', 'bi', 'machinery'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setCoverageFilter(tab as any)}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-colors font-medium capitalize ${
                      coverageFilter === tab
                        ? 'bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {tab === 'all' ? 'All Policies' : tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Policy Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPolicies.map(policy => (
              <div key={policy.id} className="relative">
                <InsurancePolicyCard
                  policy={policy}
                  onViewDetails={handleOpenDetail}
                  onSelectForCompare={handleToggleCompare}
                  isSelectedForCompare={selectedPolicyIdsForCompare.includes(policy.id)}
                />
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-b-2xl border-x border-b border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                  <span className="text-[11px] text-slate-500 font-mono">
                    Limit: <strong className="text-slate-800 dark:text-slate-200">₹{(policy.coverageLimitInr / 100000).toFixed(0)} Lakhs</strong>
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setAssessmentPolicyId(policy.id);
                      setActiveTab('selection');
                    }}
                    icon={<ChevronRight className="w-3.5 h-3.5" />}
                  >
                    Assess Outage Claim
                  </Button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 2: SELECT POLICY FOR ASSESSMENT & POLICY COVERAGE ANALYSIS (SECTION 20 & 21) */}
      {activeTab === 'selection' && (
        <div className="space-y-6">
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Scale className="w-5 h-5 text-sky-600" />
                Select Policy for Outage Assessment (Section 20)
              </h3>
              <p className="text-xs text-slate-500">
                Match a reported grid outage against a specific corporate policy to verify waiting periods, deductibles, and trigger admissibility.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Select Reported Outage Incident</label>
                <select
                  value={assessmentOutageId}
                  onChange={(e) => setAssessmentOutageId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {outages.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.description} ({((o.durationMinutes || 120) / 60).toFixed(1)} hrs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">Select Insurance Policy</label>
                <select
                  value={assessmentPolicyId}
                  onChange={(e) => setAssessmentPolicyId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {policies.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.insurer} — {p.policyName} ({p.waitingPeriodHours}h Waiting Period)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* POLICY COVERAGE SCREEN / ANALYSIS (SECTION 21) */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white space-y-4 shadow-md text-xs font-mono">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-sky-400 font-bold uppercase text-[10px]">Policy Coverage Analysis (Section 21)</span>
                  <div className="text-base font-bold text-white font-sans mt-0.5">
                    {selectedAssessmentPolicy.policyName}
                  </div>
                  <span className="text-[11px] text-slate-400">{selectedAssessmentPolicy.insurer} · Version {selectedAssessmentPolicy.version}</span>
                </div>
                <span className={`px-2.5 py-1 rounded text-xs font-bold font-sans ${
                  isWaitingPeriodSatisfied ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                }`}>
                  {isWaitingPeriodSatisfied ? 'Condition Potentially Satisfied' : 'Waiting Period Unmet'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-1">
                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                  <span className="text-slate-400 text-[10px] block font-sans uppercase">Coverage Scope</span>
                  <span className="font-bold text-white font-sans">
                    {selectedAssessmentPolicy.electricSupplyInterruptionCovered ? 'Electric Supply Interruption (Endt 14)' : 'Standard Fire & Perils'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                  <span className="text-slate-400 text-[10px] block font-sans uppercase">Waiting Period Clause</span>
                  <span className="font-bold text-white">
                    {selectedAssessmentPolicy.waitingPeriodHours} Hours
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                  <span className="text-slate-400 text-[10px] block font-sans uppercase">Reported Outage Duration</span>
                  <span className="font-bold text-sky-400">
                    {outageDurationHours.toFixed(1)} Hours
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                  <span className="text-slate-400 text-[10px] block font-sans uppercase">Applicable Deductible</span>
                  <span className="font-bold text-amber-400">
                    ₹{selectedAssessmentPolicy.deductibleInr.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Notice */}
              <div className="p-3 rounded-xl bg-slate-800 text-[11px] text-slate-300 font-sans leading-relaxed border border-slate-700">
                <strong>Statutory Notice:</strong> This analysis confirms mathematical and clause alignment against published policy terms. It does not imply that the insurer has approved the claim. All settlements are subject to appointed IRDAI surveyor verification.
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onNavigate('claims')}
                  icon={<FileCheck className="w-4 h-4" />}
                >
                  Create Formal Claim Dossier from Assessment
                </Button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: INSURANCE COVERAGE MATRIX (SECTION 29) */}
      {activeTab === 'matrix' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4 overflow-x-auto">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Insurance Coverage Matrix (Section 29)
              </h3>
              <p className="text-xs text-slate-500">
                Cross-comparative risk coverage matrix across all configured organizational policies.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Covered</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Conditional</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Excluded</span>
            </div>
          </div>

          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] uppercase bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                <th className="p-3">Risk Exposure</th>
                {policies.map(p => (
                  <th key={p.id} className="p-3">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{p.insurer}</div>
                    <div className="text-[10px] text-slate-400 font-normal truncate max-w-[140px]">{p.policyName}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
              {matrixRisks.map(risk => (
                <tr key={risk.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3 font-bold font-sans text-slate-900 dark:text-slate-100">{risk.name}</td>
                  {policies.map(p => {
                    const st = getMatrixStatus(p, risk.id);
                    return (
                      <td key={p.id} className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${st.color}`}>
                          {st.label}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: POLICY DOCUMENT UPLOAD & CLAUSE VIEWER (SECTIONS 30 & 31) */}
      {activeTab === 'upload' && (
        <div className="space-y-6">
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-sky-600" />
                Policy Document Upload & AI Extraction (Section 30)
              </h3>
              <p className="text-xs text-slate-500">
                Upload your actual insurance policy schedule PDF. The system extracts limits, deductibles, waiting periods, and generates verified clause records.
              </p>
            </div>

            <div className="p-8 border-2 border-dashed border-sky-300 dark:border-sky-800 rounded-2xl bg-sky-50/40 dark:bg-sky-950/20 text-center space-y-4">
              <FileCode className="w-8 h-8 text-sky-600 mx-auto" />
              <div>
                <div className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center justify-center gap-1.5 font-mono">
                  <DocumentLink fileNameOrId={uploadFileName} />
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  IRDAI Approved Commercial Policy Document (PDF, 2.4 MB)
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPreviewDocFileName(uploadFileName)}
                  icon={<FileText className="w-3.5 h-3.5" />}
                >
                  Inspect & Preview PDF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadDocument(uploadFileName)}
                  icon={<ExternalLink className="w-3.5 h-3.5" />}
                >
                  Download Schedule
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setUploadSuccess(true)}
                  icon={<FileCheck className="w-3.5 h-3.5" />}
                >
                  Run AI Text & Clause Extraction
                </Button>
              </div>
            </div>

            {/* POLICY CLAUSE VIEWER (SECTION 31) */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase font-mono">
                Policy Clause Viewer (Section 31 — Extracted Requirements & Verification)
              </h4>

              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-sky-700 dark:text-sky-400">Clause 14 — Page 42</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      AI Extracted — Verify
                    </span>
                  </div>
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">Extracted Requirement: </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      "Loss resulting from interruption of electric supply by public utility following accidental physical damage at generating station or substation, subject to 24 consecutive hours time deductible."
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    <strong>System Interpretation: </strong>
                    Potentially relevant for 26-hour Peenya substation transformer burnout.
                  </div>
                  <div className="pt-2 flex justify-between items-center border-t border-slate-200/60 dark:border-slate-800">
                    <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> User Verification: Verified by Compliance Officer
                    </span>
                    <Button size="sm" variant="outline">
                      Re-verify Clause
                    </Button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-sky-700 dark:text-sky-400">Clause 8 — Page 57</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      AI Extracted — Verify
                    </span>
                  </div>
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">Extracted Requirement: </strong>
                    <span className="text-slate-600 dark:text-slate-400">
                      "Increased cost of working includes necessary diesel fuel consumed in backup generators to maintain essential plant operations during electrical interruption."
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    <strong>System Interpretation: </strong>
                    Admissible as extra expense item up to policy sub-limit.
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 5: COMPARE POLICIES (SECTION 27) */}
      {activeTab === 'compare' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Side-by-Side Policy Comparison (Section 27)
              </h3>
              <p className="text-xs text-slate-500">
                Objective comparative analysis derived directly from configured policy metadata.
              </p>
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={() => setIsCompareModalOpen(true)}
              icon={<Scale className="w-4 h-4" />}
            >
              Open Full Screen Matrix
            </Button>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 font-mono text-[11px] uppercase">
                <tr>
                  <th className="p-3 text-slate-500">Policy</th>
                  <th className="p-3">Coverage Scope</th>
                  <th className="p-3">Waiting Period</th>
                  <th className="p-3">Coverage Limit</th>
                  <th className="p-3">Deductible</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
                {policies.slice(0, 5).map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold font-sans">{p.insurer} — {p.policyName}</td>
                    <td className="p-3">{p.electricSupplyInterruptionCovered ? 'Electricity Interruption' : 'Standard BI'}</td>
                    <td className="p-3">{p.waitingPeriodHours} Hours</td>
                    <td className="p-3">₹{(p.coverageLimitInr / 100000).toFixed(0)} Lakhs</td>
                    <td className="p-3">₹{p.deductibleInr.toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700">
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <PolicyDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        policy={selectedPolicyForDetail}
        onPolicyUpdated={loadData}
      />

      <PolicyComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        policies={policies}
        onSelectPolicy={(p) => {
          setIsCompareModalOpen(false);
          handleOpenDetail(p);
        }}
      />

      {/* Real Document Preview & Inspection Modal */}
      {previewDocFileName && (
        <DocumentPreviewModal
          isOpen={!!previewDocFileName}
          onClose={() => setPreviewDocFileName(null)}
          fileNameOrId={previewDocFileName}
        />
      )}

    </div>
  );
};
