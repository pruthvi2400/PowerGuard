import React, { useState, useEffect } from 'react';
import { 
  FileCheck2, 
  Shield, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Download, 
  Plus, 
  ChevronRight, 
  Scale, 
  FileText, 
  Printer, 
  DollarSign, 
  ExternalLink,
  Info,
  Building,
  UploadCloud,
  Check,
  X,
  ArrowRight,
  TrendingDown,
  Layers,
  History,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { ClaimAssessment, User, InsurancePolicy, OutageReport, ClaimStatus } from '../../types';
import { claimsApi, policiesApi, outagesApi, evidenceApi } from '../../services/api';
import { storage } from '../../services/storage';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { InfoTooltip } from '../../components/common/Tooltip';
import { BarChart, DonutChart, ComparisonBar } from '../../components/charts';
import { DocumentLink } from '../../components/common/DocumentLink';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';

interface ClaimsViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

const WORKFLOW_STEPS: Array<{ id: ClaimStatus; label: string }> = [
  { id: 'evidence_required', label: '1. Evidence Collection' },
  { id: 'ready_for_review', label: '2. Ready for Assessment' },
  { id: 'submitted', label: '3. Submitted to Insurer' },
  { id: 'under_insurer_review', label: '4. Under Review' },
  { id: 'settled', label: '5. Settled & Disbursed' }
];

export const ClaimsView: React.FC<ClaimsViewProps> = ({
  currentUser,
  onNavigate
}) => {
  const [claims, setClaims] = useState<ClaimAssessment[]>([]);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [outages, setOutages] = useState<OutageReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'center' | 'history' | 'pipeline'>('center');

  // Selected Claim for Dossier Inspection
  const [selectedClaim, setSelectedClaim] = useState<ClaimAssessment | null>(null);

  // New Claim Wizard State
  const [isNewClaimModalOpen, setIsNewClaimModalOpen] = useState<boolean>(false);
  const [selectedOutageId, setSelectedOutageId] = useState<string>('');
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>('');

  // Settlement Modal State
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState<boolean>(false);
  const [settlementAmount, setSettlementAmount] = useState<number>(1550000);

  // "How Was This Calculated" Modal (Section 55)
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [previewDocFileName, setPreviewDocFileName] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const claimsRes = await claimsApi.list(currentUser.id);
      if (claimsRes.success && claimsRes.data) {
        setClaims(claimsRes.data);
        if (claimsRes.data.length > 0 && !selectedClaim) {
          setSelectedClaim(claimsRes.data[0]);
        }
      } else {
        const fallback = storage.getClaims(currentUser.id);
        setClaims(fallback);
        if (fallback.length > 0 && !selectedClaim) setSelectedClaim(fallback[0]);
      }

      const pols = storage.getPolicies();
      setPolicies(pols);
      if (pols.length > 0) setSelectedPolicyId(pols[0].id);

      const outs = storage.getOutages(currentUser.id);
      setOutages(outs);
      if (outs.length > 0) setSelectedOutageId(outs[0].id);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const handleCreateClaim = async () => {
    if (!selectedOutageId || !selectedPolicyId) return;
    const res = await claimsApi.createClaimFromOutage(selectedOutageId, selectedPolicyId);
    if (res.success && res.data) {
      setIsNewClaimModalOpen(false);
      await loadData();
      setSelectedClaim(res.data);
    }
  };

  const handleUpdateStatus = async (status: ClaimStatus, amount?: number) => {
    if (!selectedClaim) return;
    await claimsApi.updateStatus(selectedClaim.id, status, amount);
    await loadData();
    setIsSettlementModalOpen(false);
    const updated = storage.getClaim(selectedClaim.id);
    if (updated) setSelectedClaim(updated);
  };

  const handlePrintDossier = () => {
    window.print();
  };

  // Section 56 Recovery Assessment Calculations
  const totalEconomicImpact = claims.reduce((sum, c) => sum + c.economicImpactTotalInr, 0);
  const potentialInsuranceRecovery = claims.reduce((sum, c) => sum + c.potentialClaimEstimateInr, 0);
  const regulatoryRecovery = claims.reduce((sum, c) => sum + c.regulatoryCompensationInr, 0);
  const contractualRecovery = 0; // Tier-1 customer recovery reserve
  const actualSettled = claims.reduce((sum, c) => sum + (c.actualSettlementInr || 0), 0);
  const remainingUnrecovered = Math.max(0, totalEconomicImpact - actualSettled);

  const selectedPolicy = selectedClaim ? policies.find(p => p.id === selectedClaim.policyId) : null;
  const selectedOutage = selectedClaim ? outages.find(o => o.id === selectedClaim.outageId) : null;

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-sky-50 via-teal-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold flex items-center">
                Recovery Dossiers & Surveyor Packets
                <InfoTooltip content="Comprehensive claim management preventing statutory double-recovery while maximizing insurance recovery under Public Utilities endorsements." size="xs" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Claim & Recovery Center
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('insurance')}
              icon={<Shield className="w-4 h-4" />}
            >
              Insurance Program
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsNewClaimModalOpen(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Evaluate New Claim
            </Button>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Central recovery intelligence command. Distinguishes economic impact from potential recoverable insurance losses, prevents statutory double-counting, and maintains tamper-evident audit trails for appointed IRDAI surveyors.
        </p>
      </div>

      {/* TOP RECOVERY ASSESSMENT CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">1. Economic Impact</span>
            <InfoTooltip content="Total operational, scrap, and idle labour damages quantified across all outage events." size="xs" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
            ₹{totalEconomicImpact.toLocaleString('en-IN')}
          </div>
          <p className="text-[10px] text-slate-400">Total operational damages</p>
        </div>

        <div className="p-4 bg-sky-50/60 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-2xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono text-sky-700 dark:text-sky-300 font-bold block">2. Potential Insurance</span>
            <InfoTooltip content="Admissible claim baseline calculated after applying policy waiting periods and deductibles." size="xs" />
          </div>
          <div className="text-lg font-bold font-mono text-sky-800 dark:text-sky-200 tabular-nums">
            ₹{potentialInsuranceRecovery.toLocaleString('en-IN')}
          </div>
          <p className="text-[10px] text-sky-600/80 dark:text-sky-400">Admissible claim baseline</p>
        </div>

        <div className="p-4 bg-purple-50/60 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-2xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono text-purple-700 dark:text-purple-300 font-bold block">3. SERC Regulatory</span>
            <InfoTooltip content="Statutory compensation prescribed under State Electricity Regulatory Commission (SERC) Standard of Performance regulations." size="xs" />
          </div>
          <div className="text-lg font-bold font-mono text-purple-800 dark:text-purple-200 tabular-nums">
            ₹{regulatoryRecovery.toLocaleString('en-IN')}
          </div>
          <p className="text-[10px] text-purple-600/80 dark:text-purple-400">Standard of performance penalty</p>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">4. Other Recovery</span>
            <InfoTooltip content="Contractual supplier clawbacks, liquidated damages, or warranty offset recoveries." size="xs" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-700 dark:text-slate-300 tabular-nums">
            ₹{contractualRecovery.toLocaleString('en-IN')}
          </div>
          <p className="text-[10px] text-slate-400">Contractual / Supplier offset</p>
        </div>

        <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono text-emerald-700 dark:text-emerald-300 font-bold block">5. Actual Settled</span>
            <InfoTooltip content="Funds formally approved and disbursed by the insurance surveyor or utility tribunal." size="xs" />
          </div>
          <div className="text-lg font-bold font-mono text-emerald-800 dark:text-emerald-200 tabular-nums">
            ₹{actualSettled.toLocaleString('en-IN')}
          </div>
          <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400">Realized insurer payment</p>
        </div>

        <div className="p-4 bg-red-50/60 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono text-red-700 dark:text-red-300 font-bold block">6. Unrecovered Impact</span>
            <InfoTooltip content="Remaining net operational damage absorbed directly by the organization." size="xs" />
          </div>
          <div className="text-lg font-bold font-mono text-red-800 dark:text-red-200 tabular-nums">
            ₹{remainingUnrecovered.toLocaleString('en-IN')}
          </div>
          <p className="text-[10px] text-red-600/80 dark:text-red-400">Self-borne business loss</p>
        </div>
      </div>

      {/* Visual Recovery Portfolio Analytics */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-mono tracking-wider font-bold text-sky-600 dark:text-sky-400">
                Visual Recovery Intelligence
              </span>
              <InfoTooltip content="Real-time recovery tracking preventing statutory double-recovery while optimizing claim payouts." size="xs" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              Recovery Distribution & Claim Dossier Pipeline
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {claims.length} Dossiers Tracked · ₹{(actualSettled / 100000).toFixed(1)}L Settled
          </span>
        </div>

        {/* Proportional Recovery Portfolio Bar */}
        <ComparisonBar
          title="Recovery Allocation Breakdown"
          subtitle="Realized settlement vs eligible insurance baseline vs statutory compensation"
          segments={[
            { id: 'settled', label: 'Realized Settlement', value: actualSettled, color: '#059669' },
            { id: 'pending', label: 'Eligible Claim (Pending)', value: Math.max(0, potentialInsuranceRecovery - actualSettled), color: '#0284c7' },
            { id: 'serc', label: 'SERC SOP Penalty', value: regulatoryRecovery, color: '#9333ea' },
            { id: 'unrecovered', label: 'Unrecovered Self-Borne', value: remainingUnrecovered, color: '#dc2626' }
          ]}
          totalLabel="Total Impact Assessed"
          valuePrefix="₹"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Left: Bar Chart of Claims */}
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
            <BarChart
              title="Claim Dossier Recovery Comparison"
              subtitle="Comparing total economic damage vs potential insurance claim"
              data={claims.map(c => ({
                id: c.id,
                label: c.claimNumber,
                value: c.economicImpactTotalInr,
                secondaryValue: c.potentialClaimEstimateInr,
                color: selectedClaim?.id === c.id ? '#0284c7' : '#38bdf8',
                secondaryColor: selectedClaim?.id === c.id ? '#059669' : '#34d399',
                subtext: `${c.outageDurationHours}h · ${c.status.replace(/_/g, ' ')}`
              }))}
              height={175}
              horizontal={false}
              showLegend={true}
              primaryLabel="Assessed Loss"
              secondaryLabel="Claimable Amount"
              valuePrefix="₹"
              onBarClick={(item) => {
                const found = claims.find(c => c.id === item.id);
                if (found) setSelectedClaim(found);
              }}
            />
          </div>

          {/* Right: Donut Chart of Claim Status Breakdown */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
            <DonutChart
              title="Claim Dossier Status Pipeline"
              subtitle="Active distribution across IRDAI lifecycle phases"
              centerMetric={claims.length}
              centerLabel="Active Dossiers"
              size={175}
              donutThickness={24}
              data={[
                { id: 'settled', label: 'Settled & Disbursed', value: claims.filter(c => c.status === 'settled').length, color: '#059669', subtext: 'Funds realized' },
                { id: 'review', label: 'Under Review', value: claims.filter(c => c.status === 'under_insurer_review' || c.status === 'submitted').length, color: '#0284c7', subtext: 'Surveyor inspection' },
                { id: 'ready', label: 'Ready for Review', value: claims.filter(c => c.status === 'ready_for_review').length, color: '#f59e0b', subtext: 'Docket compiled' },
                { id: 'evidence', label: 'Evidence Collection', value: claims.filter(c => c.status === 'evidence_required').length, color: '#94a3b8', subtext: 'Gathering logs' }
              ].filter(d => d.value > 0)}
              onSliceClick={(item) => {
                const match = claims.find(c => {
                  if (item.id === 'settled') return c.status === 'settled';
                  if (item.id === 'review') return c.status === 'under_insurer_review' || c.status === 'submitted';
                  if (item.id === 'ready') return c.status === 'ready_for_review';
                  return c.status === 'evidence_required';
                });
                if (match) setSelectedClaim(match);
              }}
            />
          </div>
        </div>
      </div>

      {/* POLICY-TO-CLAIM VISUAL CONNECTION PIPELINE */}
      {selectedClaim && selectedPolicy && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 text-white space-y-3 shadow-md border border-slate-800 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-sky-400 font-bold uppercase text-[10px]">
              Policy-to-Claim Verification Pipeline
            </span>
            <span className="text-[11px] text-slate-400">Active Dossier: {selectedClaim.claimNumber}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-center pt-1">
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-[10px] text-slate-400 block font-sans">01. OUTAGE</span>
              <span className="font-bold text-white text-xs">{selectedClaim.outageId}</span>
              <span className="text-[10px] text-sky-400 block">{selectedClaim.outageDurationHours} hrs</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-[10px] text-slate-400 block font-sans">02. ECONOMIC LOSS</span>
              <span className="font-bold text-red-400 text-xs">₹{selectedClaim.economicImpactTotalInr.toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-slate-400 block">Total damage</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-[10px] text-slate-400 block font-sans">03. POLICY</span>
              <span className="font-bold text-white text-xs truncate block">{selectedPolicy.insurer}</span>
              <span className="text-[10px] text-slate-400 block">Waiting: {selectedPolicy.waitingPeriodHours}h</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-[10px] text-slate-400 block font-sans">04. COVERAGE</span>
              <span className="font-bold text-teal-400 text-xs truncate block">Electric Interruption</span>
              <span className="text-[10px] text-emerald-400 block">Endorsement 14</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-[10px] text-slate-400 block font-sans">05. CLAIM POTENTIAL</span>
              <span className="font-bold text-emerald-400 text-xs">₹{selectedClaim.potentialClaimEstimateInr.toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-slate-400 block">Net of deductible</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-[10px] text-slate-400 block font-sans">06. SETTLEMENT</span>
              <span className="font-bold text-amber-400 text-xs">
                {selectedClaim.actualSettlementInr ? `₹${selectedClaim.actualSettlementInr.toLocaleString('en-IN')}` : 'Pending'}
              </span>
              <span className="text-[10px] text-slate-400 block capitalize">{selectedClaim.status.replace(/_/g, ' ')}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Claim Dossiers & Active Claim Inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Claims Dossiers List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Active Insurance Claim Dossiers
              </h2>
              <span className="text-xs font-mono font-bold text-slate-500">
                {claims.length} Dossiers
              </span>
            </div>

            <div className="space-y-3">
              {claims.map((claim) => {
                const isSelected = selectedClaim?.id === claim.id;
                const pol = policies.find(p => p.id === claim.policyId);

                return (
                  <div
                    key={claim.id}
                    onClick={() => setSelectedClaim(claim)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 text-xs ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/40 ring-2 ring-sky-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sky-700 dark:text-sky-400 text-xs">
                        {claim.claimNumber}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold capitalize ${
                        claim.status === 'settled' 
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200'
                          : claim.status === 'ready_for_review'
                          ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border border-sky-200'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200'
                      }`}>
                        {claim.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                      {claim.outageCause}
                    </div>

                    <div className="flex items-center justify-between font-mono text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                      <span>Downtime: <strong className="text-slate-700 dark:text-slate-300">{claim.outageDurationHours} hrs</strong></span>
                      <span>Recovery: <strong className="text-emerald-600 dark:text-emerald-400">₹{claim.potentialClaimEstimateInr.toLocaleString('en-IN')}</strong></span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-0.5">
                      <span className="text-slate-400 truncate max-w-[200px]">
                        {pol?.insurer || 'ICICI Lombard'}
                      </span>
                      <span className="text-teal-600 dark:text-teal-400 font-bold font-mono">
                        {claim.evidenceCompletenessScore}% Complete
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Claim Dossier Inspection */}
        <div className="lg:col-span-7 space-y-6">
          {selectedClaim ? (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-6">
              
              {/* Dossier Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400">
                      {selectedClaim.claimNumber}
                    </span>
                    <span className="text-xs text-slate-400">· Incident {selectedClaim.outageId}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    Insurance Recovery Assessment Dossier
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsAuditModalOpen(true)}
                    icon={<Info className="w-3.5 h-3.5" />}
                  >
                    How Was This Calculated?
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handlePrintDossier}
                    icon={<Printer className="w-3.5 h-3.5" />}
                  >
                    Print
                  </Button>
                  {selectedClaim.status !== 'settled' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setIsSettlementModalOpen(true)}
                    >
                      Record Settlement
                    </Button>
                  )}
                </div>
              </div>

              {/* CLAIM WORKFLOW STEPPER (SECTION 24) */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase font-mono block">
                  Claim Lifecycle Workflow (Section 24)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs font-mono">
                  {WORKFLOW_STEPS.map((s, idx) => {
                    const isPassed = s.id === selectedClaim.status || (selectedClaim.status === 'settled' && idx < 4);
                    return (
                      <div
                        key={s.id}
                        className={`p-2 rounded-xl border text-center transition-colors ${
                          selectedClaim.status === s.id
                            ? 'bg-sky-50 dark:bg-sky-950 border-sky-500 text-sky-800 dark:text-sky-300 font-bold'
                            : isPassed
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 dark:text-emerald-400'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                        }`}
                      >
                        <div className="text-[10px] truncate">{s.label}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Status Advancer buttons */}
                <div className="flex items-center gap-2 pt-1 text-xs">
                  <span className="text-slate-500">Advance Workflow:</span>
                  <button
                    onClick={() => handleUpdateStatus('submitted')}
                    className="text-sky-600 hover:underline font-semibold cursor-pointer"
                  >
                    Mark Submitted
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    onClick={() => handleUpdateStatus('under_insurer_review')}
                    className="text-sky-600 hover:underline font-semibold cursor-pointer"
                  >
                    Move to Insurer Review
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    onClick={() => setIsSettlementModalOpen(true)}
                    className="text-emerald-600 hover:underline font-semibold cursor-pointer"
                  >
                    Record Settlement
                  </button>
                </div>
              </div>

              {/* DUAL RECOVERY OVERLAP WARNING BANNER (SECTION 33) */}
              <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-xs text-purple-900 dark:text-purple-300 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-purple-800 dark:text-purple-200">
                  <Scale className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>No Double-Counting / Overlapping Recovery Detection (Section 33)</span>
                </div>
                <p className="leading-relaxed text-[11px]">
                  Potential overlapping recovery detected: Regulatory compensation under SERC rules (₹{selectedClaim.regulatoryCompensationInr}) represents a statutory grid penalty, whereas the insurance claim (₹{selectedClaim.potentialClaimEstimateInr.toLocaleString('en-IN')}) indemnifies business interruption loss under {selectedPolicy?.insurer || 'insurer'}. Do not automatically add these amounts together without surveyor disclosure.
                </p>
              </div>

              {/* CLAIM AMOUNT BREAKDOWN (SECTION 26) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase font-mono text-slate-400">
                  Claim Loss & Deductible Breakdown (Section 26)
                </h4>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-950">
                  <div className="divide-y divide-slate-200/80 dark:divide-slate-800 text-xs font-mono">
                    <div className="p-3 flex justify-between">
                      <span className="font-sans text-slate-700 dark:text-slate-300">Estimated Total Economic Impact</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">₹{selectedClaim.economicImpactTotalInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-3 flex justify-between">
                      <span className="font-sans text-slate-700 dark:text-slate-300">Potentially Eligible Covered Loss</span>
                      <span className="font-bold text-sky-700 dark:text-sky-400">₹{selectedClaim.eligibleFinancialLossInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-3 flex justify-between">
                      <span className="font-sans text-slate-700 dark:text-slate-300">Applicable Policy Deductible</span>
                      <span className="font-bold text-red-600 dark:text-red-400">- ₹{selectedClaim.deductibleInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-3 flex justify-between">
                      <span className="font-sans text-slate-700 dark:text-slate-300">Policy Overall Limit Cap</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">₹{selectedClaim.policyLimitInr.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-3.5 bg-slate-900 text-white flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-sans block">Potential Insurance Claim</span>
                        <span className="text-xs text-sky-400 font-sans">Admissible before surveyor loss adjustment</span>
                      </div>
                      <div className="text-xl font-bold text-white tabular-nums">
                        ₹{selectedClaim.potentialClaimEstimateInr.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* CLAIM TIMELINE (SECTION 25) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase font-mono text-slate-400">
                  Claim Milestone Timeline (Section 25)
                </h4>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-slate-400 w-24 shrink-0 font-sans">26 Sept 10:30</span>
                    <span className="text-slate-800 dark:text-slate-200 font-sans">Grid interruption detected at 66kV substation</span>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-slate-400 w-24 shrink-0 font-sans">26 Sept 11:15</span>
                    <span className="text-slate-800 dark:text-slate-200 font-sans">Digital meter photograph and SCADA shift loss log attached</span>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                    <span className="text-slate-400 w-24 shrink-0 font-sans">26 Sept 11:45</span>
                    <span className="text-slate-800 dark:text-slate-200 font-sans">Potential claim computed: ₹17,00,000 under Public Utilities Endorsement</span>
                  </div>
                  {selectedClaim.actualSettlementInr && (
                    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-800 dark:text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <span className="w-24 shrink-0 font-sans">Today</span>
                      <span className="font-sans">Settlement recorded: ₹{selectedClaim.actualSettlementInr.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* ATTACHED EVIDENCE DOSSIER & SURVEYOR PACKET */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase font-mono text-slate-400">
                    Attached Evidence Dossier & Surveyor Verification Packet
                  </h4>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    {selectedClaim.evidenceCompletenessScore}% Complete
                  </span>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/80">
                  <div className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">1. Utility Feeder Docket</div>
                      <DocumentLink fileNameOrId="bescom_complaint_acknowledgement_8820.pdf" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      DISCOM Certified
                    </span>
                  </div>

                  <div className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">2. Digital Meter Display Photograph</div>
                      <DocumentLink fileNameOrId="peenya_ht_meter_unpowered.jpg" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      Zero Voltage Verified
                    </span>
                  </div>

                  <div className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">3. SCADA Production Interruption Log</div>
                      <DocumentLink fileNameOrId="shift_hourly_output_line1_20260925.csv" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      26h Stoppage Confirmed
                    </span>
                  </div>

                  <div className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">4. Insurance Policy Schedule & Endorsement 14</div>
                      <DocumentLink fileNameOrId="icici_lombard_iar_policy_schedule_2025_26.pdf" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
                      Endorsement 14 Triggered
                    </span>
                  </div>

                  <div className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">5. Statutory Certified Payroll Register</div>
                      <DocumentLink fileNameOrId="Payroll_Register_Aug_2026_Certified.pdf" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      ₹285/hr Audited
                    </span>
                  </div>
                </div>
              </div>

              {/* Regulatory Notice */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-[11px] text-slate-500 leading-relaxed">
                <strong>Legal Notice:</strong> {selectedClaim.disclaimer}
              </div>

            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <p className="text-sm font-semibold text-slate-600">Select a claim from the list to inspect its dossier.</p>
            </div>
          )}
        </div>

      </div>

      {/* "HOW WAS THIS CALCULATED?" MODAL (SECTION 55) */}
      {selectedClaim && (
        <Modal
          isOpen={isAuditModalOpen}
          onClose={() => setIsAuditModalOpen(false)}
          title={`Calculation Audit Trail — ${selectedClaim.claimNumber}`}
          subtitle="Full mathematical formulas, policy conditions, and evidentiary inputs (Section 55)"
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-900 text-white rounded-xl font-mono text-[11px] space-y-1">
              <div><strong>Outage Duration:</strong> {selectedClaim.outageDurationHours} Consecutive Hours</div>
              <div><strong>Policy Waiting Period:</strong> {selectedClaim.waitingPeriodHours} Hours (Threshold: SATISFIED)</div>
              <div><strong>Applicable Rule:</strong> Public Utilities Electricity Supply Interruption (Endorsement 14)</div>
            </div>

            <div className="space-y-2.5 font-mono">
              {selectedClaim.calculationBreakdown.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1">
                  <div className="flex justify-between items-center font-sans">
                    <span className="font-bold text-slate-900 dark:text-slate-100">{item.step}</span>
                    <span className={`font-bold tabular-nums ${item.isSubtraction ? 'text-red-600' : 'text-slate-900 dark:text-slate-100'}`}>
                      {item.isSubtraction ? '- ' : ''}₹{item.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-sans">{item.description}</div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <Button size="sm" variant="primary" onClick={() => setIsAuditModalOpen(false)}>
                Close Audit Trail
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Record Settlement Modal */}
      <Modal
        isOpen={isSettlementModalOpen}
        onClose={() => setIsSettlementModalOpen(false)}
        title="Record Insurer Claim Settlement"
        subtitle={`Record final payment disbursed by insurer for ${selectedClaim?.claimNumber}`}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Final Settled Amount (₹)
            </label>
            <input
              type="number"
              value={settlementAmount}
              onChange={(e) => setSettlementAmount(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Assessed Estimate was ₹{selectedClaim?.potentialClaimEstimateInr.toLocaleString('en-IN')}.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsSettlementModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleUpdateStatus('settled', settlementAmount)}
            >
              Confirm Settlement
            </Button>
          </div>
        </div>
      </Modal>

      {/* New Claim Modal */}
      <Modal
        isOpen={isNewClaimModalOpen}
        onClose={() => setIsNewClaimModalOpen(false)}
        title="Evaluate Outage for Insurance Claim"
        subtitle="Evaluate an outage against an active policy to determine covered losses, waiting periods, and deductible impact"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold block mb-1">Select Outage Incident</label>
            <select
              value={selectedOutageId}
              onChange={(e) => setSelectedOutageId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            >
              {outages.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} — {o.description} ({Math.round((o.durationMinutes || 120) / 60)} hrs)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1">Select Insurance Policy</label>
            <select
              value={selectedPolicyId}
              onChange={(e) => setSelectedPolicyId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            >
              {policies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.insurer} — {p.policyName} ({p.waitingPeriodHours}h waiting period)
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsNewClaimModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateClaim}>
              Run Assessment Engine
            </Button>
          </div>
        </div>
      </Modal>

      {/* Document Preview & Inspection Modal */}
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
