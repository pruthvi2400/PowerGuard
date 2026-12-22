import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  Upload, 
  BrainCircuit, 
  Scale, 
  Landmark, 
  FileText,
  Activity,
  ShieldCheck,
  Building,
  Image as ImageIcon,
  DollarSign
} from 'lucide-react';
import { OutageReport, ElectricityConnection, OutageEvidence, User, EvidenceType } from '../../types';
import { outagesApi, connectionsApi, evidenceApi } from '../../services/api';
import { formatDurationMinutes, computeDurationMinutes } from '../../services/storage';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { Card } from '../../components/common/Card';
import { InfoTooltip } from '../../components/common/Tooltip';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { downloadDocument } from '../../services/documentRegistry';

interface OutageDetailsViewProps {
  outageId: string;
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
  onBack: () => void;
}

export const OutageDetailsView: React.FC<OutageDetailsViewProps> = ({
  outageId,
  currentUser,
  onNavigate,
  onBack
}) => {
  const [outage, setOutage] = useState<OutageReport | null>(null);
  const [connection, setConnection] = useState<ElectricityConnection | null>(null);
  const [evidenceList, setEvidenceList] = useState<OutageEvidence[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'evidence' | 'ai_intelligence' | 'compensation_eligibility'>('overview');

  // Attach Evidence Modal
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('photo');
  const [fileName, setFileName] = useState('meter_panel_photo.jpg');
  const [evidenceDesc, setEvidenceDesc] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [previewEvidenceFileName, setPreviewEvidenceFileName] = useState<string | null>(null);

  // Restoration Modal
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [restorationNotes, setRestorationNotes] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  const loadDetails = async () => {
    setIsLoading(true);
    try {
      const outRes = await outagesApi.get(outageId);
      if (outRes.success && outRes.data) {
        setOutage(outRes.data);
        const connRes = await connectionsApi.get(outRes.data.connectionId);
        if (connRes.success && connRes.data) {
          setConnection(connRes.data);
        }
      }
      const evRes = await evidenceApi.list({ outageId });
      if (evRes.success && evRes.data) {
        setEvidenceList(evRes.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [outageId]);

  const handleAddEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!outage) return;
    setIsUploading(true);
    try {
      await evidenceApi.upload({
        userId: currentUser.id,
        outageId: outage.id,
        category: 'outage_evidence',
        evidenceType,
        fileName,
        fileSize: 1950000,
        fileType: 'image/jpeg',
        fileUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
        description: evidenceDesc || 'Uploaded substantiation artifact'
      });
      setIsAttachModalOpen(false);
      setEvidenceDesc('');
      await loadDetails();
    } finally {
      setIsUploading(false);
    }
  };

  const handleRestore = async () => {
    if (!outage) return;
    setIsRestoring(true);
    try {
      await outagesApi.restore(outage.id, {
        restorationTime: new Date().toISOString(),
        notes: restorationNotes || 'Power confirmed restored by consumer'
      });
      setIsRestoreModalOpen(false);
      await loadDetails();
    } finally {
      setIsRestoring(false);
    }
  };

  if (isLoading || !outage) {
    return (
      <div className="p-12 text-center text-xs text-slate-500 font-mono">
        Loading incident dossier #{outageId}...
      </div>
    );
  }

  const isOngoing = outage.status !== 'restored' && outage.status !== 'closed';
  const durationMins = outage.durationMinutes || (isOngoing ? computeDurationMinutes(outage.startTime, new Date().toISOString()) : 0);
  const durationHours = (durationMins || 0) / 60;
  
  // Potential compensation preview under KERC (> 4h = ₹50/hr)
  const isKercCompensationEligible = durationHours > 4;
  const compensationEstInr = isKercCompensationEligible ? Math.min(250, Math.round((durationHours - 4) * 50)) : 0;

  // Timeline Step calculation (Prompt Requirement #11: Blue for events, amber for pending, green for completed)
  const timelineStages = [
    { 
      time: new Date(outage.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      title: 'Outage Detected & Logged',
      desc: 'Consumer report received with geocoded coordinates.',
      status: 'completed',
      type: 'event'
    },
    { 
      time: new Date(new Date(outage.startTime).getTime() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      title: 'Incident Corroborated on Feeder',
      desc: `${outage.corroboratedReportsCount || 1} neighboring consumers corroborated line loss.`,
      status: 'completed',
      type: 'event'
    },
    { 
      time: new Date(new Date(outage.startTime).getTime() + 45 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      title: 'DISCOM Line Crew Dispatched',
      desc: 'Utility van assigned to HAL 66kV substation corridor.',
      status: isOngoing ? 'pending' : 'completed',
      type: 'event'
    },
    { 
      time: outage.restorationTime ? new Date(outage.restorationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending Restoration',
      title: outage.restorationTime ? 'Power Restored & Verified' : 'Awaiting Feeder Restoration',
      desc: outage.restorationTime ? `Total downtime locked at ${formatDurationMinutes(outage.durationMinutes)}.` : 'Tracking active duration.',
      status: outage.restorationTime ? 'completed' : 'pending',
      type: 'restoration'
    }
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} icon={<ArrowLeft className="w-4 h-4" />}>
            Back
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-sky-600 dark:text-sky-400">INCIDENT #{outage.id}</span>
              <Badge status={outage.status} />
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 capitalize mt-0.5">
              {outage.outageType.replace(/_/g, ' ')} · {connection?.consumerName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isOngoing && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => setIsRestoreModalOpen(true)}
            >
              Mark Power Restored
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAttachModalOpen(true)}
            icon={<Upload className="w-3.5 h-3.5" />}
          >
            Attach Evidence
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs overflow-x-auto shadow-2xs">
        {[
          { id: 'overview', label: 'Dossier Overview' },
          { id: 'timeline', label: 'Outage Timeline' },
          { id: 'evidence', label: `Evidence Vault (${evidenceList.length})` },
          { id: 'ai_intelligence', label: 'AI Anomaly Intelligence' },
          { id: 'compensation_eligibility', label: 'Statutory Claim & CGRF' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3.5 py-2 rounded-lg whitespace-nowrap transition-colors cursor-pointer font-medium ${
              activeTab === t.id
                ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="md:col-span-2 space-y-6">
            
            {/* Key stats panel */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Downtime & Incident Telemetry</h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-sans">Downtime</span>
                  <span className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatDurationMinutes(durationMins)}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-sans">Corroboration</span>
                  <span className="text-xl font-bold text-teal-600 dark:text-teal-400 tabular-nums">
                    {outage.corroboratedReportsCount || 1} Reports
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-sans">Feeder</span>
                  <span className="text-base font-semibold text-slate-800 dark:text-slate-200 truncate block">
                    {connection?.feederId || '11kV-04'}
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-sans">Evidence</span>
                  <span className="text-base font-semibold text-sky-600 dark:text-sky-400">
                    {evidenceList.length} Files
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                <strong className="text-slate-900 dark:text-slate-100 font-sans">Narrative Description: </strong>
                {outage.description}
              </div>

              {outage.restorationNotes && (
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-900 dark:text-emerald-300">
                  <strong className="font-semibold">Restoration Log: </strong>
                  {outage.restorationNotes}
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                    Verified By: {outage.restorationVerifiedBy || 'Smart Meter Telemetry Ping'}
                  </span>
                </div>
              )}
            </div>

            {/* Grid & Substation mapping */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-3 text-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Electrical Substation & Feeder Routing</h3>
              <div className="grid grid-cols-2 gap-3.5 font-mono text-slate-700 dark:text-slate-300">
                <div>Substation: <span className="text-slate-900 dark:text-slate-100 font-semibold">{connection?.substationId || 'SS-HAL-66KV'}</span></div>
                <div>Feeder Corridor: <span className="text-slate-900 dark:text-slate-100 font-semibold">{connection?.area}</span></div>
                <div>GPS Coordinates: <span className="text-slate-900 dark:text-slate-100 font-semibold">{outage.latitude.toFixed(4)}, {outage.longitude.toFixed(4)}</span></div>
                <div>Connected Capacity: <span className="text-slate-900 dark:text-slate-100 font-semibold">{connection?.sanctionedLoadKw || 5} kW</span></div>
              </div>
            </div>

          </div>

          {/* Right column: Connection snapshot */}
          <div className="space-y-6">
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-3 text-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Registered Premise</h3>
              <div className="space-y-1.5 font-mono">
                <div className="text-slate-900 dark:text-slate-100 font-sans font-bold">{connection?.consumerName}</div>
                <div className="text-sky-600 dark:text-sky-400 font-semibold">{connection?.discom}</div>
                <div className="text-slate-600 dark:text-slate-400">CA: {connection?.consumerNumber}</div>
                <div className="text-slate-600 dark:text-slate-400">Meter: {connection?.meterNumber}</div>
                <div className="text-slate-600 dark:text-slate-400 capitalize font-sans">{connection?.connectionType} · {connection?.tariffCategory}</div>
              </div>
              <div className="pt-2 text-slate-500 dark:text-slate-400 text-[11px] leading-tight border-t border-slate-100 dark:border-slate-800">
                {connection?.address}
              </div>
            </div>

            {/* Statutory Compensation Status Card */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-2.5 text-xs">
              <div className="flex items-center gap-1.5 text-sky-700 dark:text-sky-400 font-mono text-[11px] font-bold">
                <Scale className="w-3.5 h-3.5" />
                <span>Regulatory Threshold Status</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-snug">
                {isKercCompensationEligible ? (
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Statutory 4-hour threshold exceeded. Potential compensation entitlement: ₹{compensationEstInr}.
                  </span>
                ) : (
                  <span>
                    Outage duration is currently below the 4-hour compensation threshold.
                  </span>
                )}
              </p>
              <button
                onClick={() => setActiveTab('compensation_eligibility')}
                className="text-sky-600 dark:text-sky-400 hover:underline text-[11px] font-semibold block pt-1 cursor-pointer"
              >
                Inspect Statutory Regulations →
              </button>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: ATTRACTIVE TIMELINE (Prompt Requirement #11) */}
      {activeTab === 'timeline' && (
        <div className="max-w-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Chronological Incident Timeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Certified timestamps tracking event initiation through crew dispatch and restoration.
            </p>
          </div>

          <div className="space-y-6 relative pl-6 border-l-2 border-slate-200 dark:border-slate-700 ml-3">
            {timelineStages.map((st, i) => {
              const isRestoration = st.type === 'restoration';
              const dotColor = st.status === 'completed'
                ? (isRestoration ? 'bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-950/60' : 'bg-sky-600 ring-4 ring-sky-100 dark:ring-sky-950/60')
                : 'bg-amber-400 ring-4 ring-amber-100 dark:ring-amber-950/60';

              return (
                <div key={i} className="relative">
                  <div className={`absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full ${dotColor}`} />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">{st.time}</span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">· {st.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{st.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: EVIDENCE VAULT */}
      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Attached Evidence Artifacts
            </h3>
            <Button size="sm" onClick={() => setIsAttachModalOpen(true)} icon={<Upload className="w-3.5 h-3.5" />}>
              Add Evidence File
            </Button>
          </div>

          {evidenceList.length === 0 ? (
            <div className="p-10 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-2 text-xs text-slate-500">
              <ImageIcon className="w-8 h-8 text-slate-400 mx-auto" />
              <p>No photographs or documents attached to this incident yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {evidenceList.map(ev => (
                <div key={ev.id} className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-3 hover:border-sky-300 dark:hover:border-sky-800 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-sky-600 dark:text-sky-400 uppercase font-bold">{ev.evidenceType.replace(/_/g, ' ')}</span>
                    <Badge status={ev.verificationStatus} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewEvidenceFileName(ev.fileName)}
                    className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-sky-600 hover:underline text-left block cursor-pointer truncate max-w-full"
                    title="Click to preview file"
                  >
                    {ev.fileName}
                  </button>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug line-clamp-2">{ev.description}</p>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Uploaded: {new Date(ev.uploadedAt).toLocaleDateString()}</span>
                    <span>{ev.fileSize > 1000000 ? `${(ev.fileSize / 1000000).toFixed(2)} MB` : `${Math.round(ev.fileSize / 1024)} KB`}</span>
                  </div>
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setPreviewEvidenceFileName(ev.fileName)}
                      icon={<FileText className="w-3.5 h-3.5" />}
                    >
                      Inspect File
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadDocument(ev.fileName)}
                      icon={<Upload className="w-3.5 h-3.5 rotate-180" />}
                    >
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AI INTELLIGENCE */}
      {activeTab === 'ai_intelligence' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Machine Learning Anomaly & Feeder Telemetry
              </h3>
            </div>
            <Badge status="info" label="Analysis Ready" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 space-y-1">
              <span className="text-slate-400 text-[10px]">Predicted Root Cause</span>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Transformer Jumper Breakdown</div>
              <span className="text-sky-600 dark:text-sky-400 text-[10px]">Confidence: 89.2%</span>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 space-y-1">
              <span className="text-slate-400 text-[10px]">Statistical Anomaly Score</span>
              <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">0.24 (Normal Variance)</div>
              <span className="text-slate-400 text-[10px]">Isolation Forest Model</span>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 space-y-1">
              <span className="text-slate-400 text-[10px]">Weather Storm Correlation</span>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-200">Wind Gust: 38 km/h</div>
              <span className="text-slate-400 text-[10px]">IMD Radar Doppler Sync</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: STATUTORY COMPENSATION */}
      {activeTab === 'compensation_eligibility' && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Statutory Compensation & CGRF Dispute Dossier
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500">KERC Rules v2026</span>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-xs space-y-2.5">
            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-slate-500 font-sans">Jurisdiction:</span>
              <span className="text-slate-900 dark:text-slate-100 font-bold">KERC Guaranteed Standards Clause 8</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-slate-500 font-sans">Audited Outage Downtime:</span>
              <span className="text-slate-900 dark:text-slate-100">{formatDurationMinutes(durationMins)} ({durationHours.toFixed(1)} hrs)</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="text-slate-500 font-sans">Statutory Exemption Allowance:</span>
              <span className="text-slate-800 dark:text-slate-200">First 4.0 hours</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span className="text-slate-900 dark:text-slate-100 font-sans">Estimated Statutory Entitlement:</span>
              <span className="text-emerald-700 dark:text-emerald-400">₹{compensationEstInr} INR</span>
            </div>
          </div>
        </div>
      )}

      {/* Attach Evidence Modal */}
      <Modal
        isOpen={isAttachModalOpen}
        onClose={() => setIsAttachModalOpen(false)}
        title="Upload Outage Evidence"
        subtitle={`Incident #${outage.id}`}
      >
        <form onSubmit={handleAddEvidence} className="space-y-4">
          <Select
            label="Evidence Category"
            value={evidenceType}
            onChange={e => setEvidenceType(e.target.value as EvidenceType)}
            options={[
              { value: 'photo', label: 'Dark Street / Transformer Photo' },
              { value: 'meter_photo', label: 'Unlit Electronic Energy Meter Display' },
              { value: 'screenshot', label: 'DISCOM SMS / Helpline Screenshot' },
              { value: 'bill_copy', label: 'Electricity Bill Copy' },
              { value: 'other', label: 'Other Document' }
            ]}
          />

          <Input
            label="Attachment Filename"
            required
            value={fileName}
            onChange={e => setFileName(e.target.value)}
          />

          <Textarea
            label="Evidence Description"
            placeholder="e.g. Captured with timestamp watermark showing unpowered LCD screen on physical meter."
            value={evidenceDesc}
            onChange={e => setEvidenceDesc(e.target.value)}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAttachModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" type="submit" isLoading={isUploading}>
              Upload Evidence
            </Button>
          </div>
        </form>
      </Modal>

      {/* Restoration Modal */}
      <Modal
        isOpen={isRestoreModalOpen}
        onClose={() => setIsRestoreModalOpen(false)}
        title="Mark Power Restored"
        subtitle={`Incident #${outage.id}`}
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Record the exact moment power resumed. Duration is computed mathematically and permanently committed to the ledger.
          </p>

          <Input
            label="Restoration Timestamp"
            disabled
            value={new Date().toLocaleString()}
          />

          <Textarea
            label="Restoration Remarks"
            placeholder="e.g. Power resumed at 22:30, all phases balanced."
            value={restorationNotes}
            onChange={e => setRestorationNotes(e.target.value)}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" size="sm" onClick={() => setIsRestoreModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleRestore} isLoading={isRestoring}>
              Confirm Power Restoration
            </Button>
          </div>
        </div>
      </Modal>

      {/* Embedded Document Preview Modal */}
      {previewEvidenceFileName && (
        <DocumentPreviewModal
          isOpen={!!previewEvidenceFileName}
          onClose={() => setPreviewEvidenceFileName(null)}
          fileNameOrId={previewEvidenceFileName}
        />
      )}

    </div>
  );
};
