import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  ExternalLink, 
  ShieldCheck,
  FileCheck,
  FileSpreadsheet,
  Image as ImageIcon
} from 'lucide-react';
import { User, OutageEvidence } from '../../types';
import { evidenceApi } from '../../services/api';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input, Select } from '../../components/common/FormFields';
import { Modal } from '../../components/common/Modal';
import { InfoTooltip } from '../../components/common/Tooltip';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { downloadDocument, openDocumentInNewTab } from '../../services/documentRegistry';

interface EvidenceManagerViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

export const EvidenceManagerView: React.FC<EvidenceManagerViewProps> = ({ currentUser, onNavigate }) => {
  const [evidenceList, setEvidenceList] = useState<OutageEvidence[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Preview Modal
  const [previewItem, setPreviewItem] = useState<OutageEvidence | null>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const res = await evidenceApi.list();
        if (res.success && res.data) {
          setEvidenceList(res.data);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const filtered = evidenceList.filter(e => {
    const matchesType = filterType === 'all' || e.evidenceType === filterType;
    const matchesSearch = 
      e.fileName.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      (e.outageId ? e.outageId.toLowerCase().includes(search.toLowerCase()) : false);
    return matchesType && matchesSearch;
  });

  const isFiltered = search !== '' || filterType !== 'all';

  return (
    <div className="space-y-6 pb-12">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center">
            Outage Evidence & Claim Dossier Vault
            <InfoTooltip content="Cryptographically timestamped photographic and sensor evidence repository for insurance claims and SERC arbitration." size="xs" />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Photographic, sensor, and documentary repository supporting statutory compensation and insurance settlement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge status="operational" label={`${evidenceList.length} Archived Artifacts`} />
        </div>
      </div>

      {/* Filter and Search */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="sm:col-span-2">
            <Input
              placeholder="Search by filename, incident ID, or notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            options={[
              { value: 'all', label: 'All Artifact Types' },
              { value: 'photo', label: 'Photographs (Street / Transformer)' },
              { value: 'meter_photo', label: 'Electronic Meter Screen' },
              { value: 'screenshot', label: 'Helpline SMS Screenshots' },
              { value: 'bill_copy', label: 'Electricity Bills' }
            ]}
          />
        </div>

        {isFiltered && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-500 font-mono text-[11px]">Showing {filtered.length} of {evidenceList.length} artifacts</span>
            <button
              onClick={() => { setSearch(''); setFilterType('all'); }}
              className="text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Evidence Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(item => (
          <div
            key={item.id}
            className="p-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xs space-y-3 hover:shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs text-sky-600 dark:text-sky-400 font-bold uppercase">{item.evidenceType.replace(/_/g, ' ')}</span>
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-sky-600 hover:underline mt-0.5 truncate max-w-xs block text-left cursor-pointer"
                  title="Inspect artifact"
                >
                  {item.fileName}
                </button>
              </div>
              <Badge status={item.verificationStatus} />
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
              {item.description}
            </p>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 font-mono text-[11px] grid grid-cols-2 gap-2 text-slate-500 dark:text-slate-400">
              <div>Incident: {item.outageId ? <button onClick={() => onNavigate('outage_details', item.outageId)} className="text-sky-600 dark:text-sky-400 hover:underline font-semibold">{item.outageId}</button> : <span>Facility Root</span>}</div>
              <div>Size: {item.fileSize > 1000000 ? `${(item.fileSize / 1000000).toFixed(2)} MB` : `${Math.round(item.fileSize / 1024)} KB`}</div>
              <div>Geo-Tagged: {item.metadata?.geoTagged ? 'Yes (Verified)' : 'Standard'}</div>
              <div>Uploaded: {new Date(item.uploadedAt).toLocaleDateString()}</div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs gap-2">
              <span className="text-[10px] text-slate-400 font-mono truncate">
                SHA-256 Validated
              </span>
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => downloadDocument(item.fileName)}
                  icon={<ExternalLink className="w-3.5 h-3.5" />}
                >
                  Download
                </Button>
                <Button 
                  size="sm" 
                  variant="primary" 
                  onClick={() => setPreviewItem(item)}
                  icon={<FileCheck className="w-3.5 h-3.5" />}
                >
                  Inspect Artifact
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Real Fullscreen Document & Evidence Preview Modal */}
      {previewItem && (
        <DocumentPreviewModal
          isOpen={!!previewItem}
          onClose={() => setPreviewItem(null)}
          fileNameOrId={previewItem.fileName}
          customTitle={previewItem.fileName}
          metadata={{
            summary: previewItem.description,
            effectiveDate: previewItem.timestamp || new Date(previewItem.uploadedAt).toISOString().slice(0, 10),
            issuerOrVendor: previewItem.source || 'Facility Evidence Repository'
          }}
        />
      )}

    </div>
  );
};
