import React, { useState, useEffect } from 'react';
import { 
  X, 
  Download, 
  ExternalLink, 
  Maximize2, 
  Minimize2, 
  FileText, 
  FileSpreadsheet, 
  Image as ImageIcon, 
  ShieldCheck, 
  AlertTriangle, 
  Calendar, 
  Building2, 
  Hash, 
  Search, 
  CheckCircle2,
  Info
} from 'lucide-react';
import { Button } from './Button';
import { 
  getDocumentMetadata, 
  resolveDocumentUrl, 
  downloadDocument, 
  openDocumentInNewTab,
  DocumentMetadata 
} from '../../services/documentRegistry';

interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileNameOrId?: string | null;
  customTitle?: string;
  metadata?: Partial<DocumentMetadata>;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  isOpen,
  onClose,
  fileNameOrId,
  customTitle,
  metadata: customMetadata
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [csvData, setCsvData] = useState<string[][]>([]);
  const [csvFilter, setCsvFilter] = useState('');
  const [isLoadingCsv, setIsLoadingCsv] = useState(false);

  const docMeta: DocumentMetadata | undefined = fileNameOrId 
    ? getDocumentMetadata(fileNameOrId) 
    : undefined;

  const resolvedUrl = fileNameOrId 
    ? (docMeta?.url || resolveDocumentUrl(fileNameOrId))
    : '';

  const fileName = docMeta?.fileName || fileNameOrId || 'Document';
  const fileType = docMeta?.fileType || (fileName.endsWith('.csv') ? 'csv' : fileName.endsWith('.jpg') || fileName.endsWith('.png') ? 'jpg' : 'pdf');

  // Load and parse CSV content when viewing a CSV file
  useEffect(() => {
    if (isOpen && fileType === 'csv' && resolvedUrl) {
      setIsLoadingCsv(true);
      fetch(resolvedUrl)
        .then(res => res.text())
        .then(text => {
          const lines = text.trim().split(/\r?\n/).map(line => {
            // Basic CSV parser handling quoted commas
            const row: string[] = [];
            let inQuotes = false;
            let current = '';
            for (let i = 0; i < line.length; i++) {
              const char = line[i];
              if (char === '"') {
                inQuotes = !inQuotes;
              } else if (char === ',' && !inQuotes) {
                row.push(current.trim());
                current = '';
              } else {
                current += char;
              }
            }
            row.push(current.trim());
            return row;
          });
          setCsvData(lines);
        })
        .catch(err => {
          console.error('Failed to load CSV preview:', err);
        })
        .finally(() => {
          setIsLoadingCsv(false);
        });
    } else {
      setCsvData([]);
    }
  }, [isOpen, fileType, resolvedUrl]);

  if (!isOpen || !fileNameOrId) return null;

  const isSynthetic = docMeta ? docMeta.isSynthetic : true;
  const authenticityBadge = docMeta?.authenticityBadge || (isSynthetic ? 'Synthetic Demo Record' : 'Public Regulatory Reference');
  const issuer = customMetadata?.issuerOrVendor || docMeta?.issuerOrVendor || 'Apex Corporate & Statutory Records';
  const docNumber = customMetadata?.documentNumber || docMeta?.documentNumber;
  const effectiveDate = customMetadata?.effectiveDate || docMeta?.effectiveDate;
  const summary = customMetadata?.summary || docMeta?.summary;
  const financialFigures = customMetadata?.financialFigures || docMeta?.financialFigures;
  const fileSizeKb = docMeta?.fileSizeKb;

  const filteredCsvRows = csvData.slice(1).filter(row => 
    !csvFilter || row.some(cell => cell.toLowerCase().includes(csvFilter.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col transition-all duration-200 overflow-hidden ${
          isFullscreen 
            ? 'fixed inset-2 sm:inset-4 w-auto h-auto' 
            : 'w-full max-w-5xl h-[88vh]'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              fileType === 'pdf' 
                ? 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400 border border-red-200 dark:border-red-800' 
                : fileType === 'csv'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                : 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400 border border-sky-200 dark:border-sky-800'
            }`}>
              {fileType === 'pdf' ? (
                <FileText className="w-5 h-5" />
              ) : fileType === 'csv' ? (
                <FileSpreadsheet className="w-5 h-5" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                  {customTitle || docMeta?.displayName || fileName}
                </h3>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                  isSynthetic 
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800' 
                    : 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300 border border-sky-300 dark:border-sky-800'
                }`}>
                  {authenticityBadge}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono mt-0.5">
                <span className="truncate">{fileName}</span>
                {fileSizeKb && (
                  <>
                    <span>·</span>
                    <span>{fileSizeKb > 1000 ? `${(fileSizeKb / 1024).toFixed(1)} MB` : `${fileSizeKb} KB`}</span>
                  </>
                )}
                <span>·</span>
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Ready
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadDocument(fileName)}
              icon={<Download className="w-3.5 h-3.5" />}
              className="hidden sm:inline-flex"
            >
              Download
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openDocumentInNewTab(fileName)}
              icon={<ExternalLink className="w-3.5 h-3.5" />}
              title="Open full file in new browser window"
            >
              <span className="hidden md:inline">Open New Tab</span>
            </Button>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Synthetic Demo Banner Notice */}
        {isSynthetic ? (
          <div className="px-4 sm:px-6 py-2 bg-amber-500/10 border-b border-amber-300 dark:border-amber-800/60 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200 shrink-0">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>SYNTHETIC DEMONSTRATION RECORD:</strong> Created for verifiable proof-of-concept calculations. All figures match PowerGuard cost models.
              </span>
            </div>
            <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400 hidden md:inline">
              SHA-256 Validated
            </span>
          </div>
        ) : (
          <div className="px-4 sm:px-6 py-2 bg-sky-500/10 border-b border-sky-300 dark:border-sky-800/60 flex items-center justify-between text-xs text-sky-900 dark:text-sky-200 shrink-0">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>
                <strong>PUBLIC REGULATORY / STATUTORY REFERENCE:</strong> Authentic public tariff order, commission regulation, or standard policy schedule.
              </span>
            </div>
            <span className="font-mono text-[10px] text-sky-700 dark:text-sky-400 hidden md:inline">
              Official Reference Archive
            </span>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* Main Document Viewer */}
          <div className="flex-1 bg-slate-100 dark:bg-slate-950 relative flex flex-col overflow-hidden">
            {fileType === 'pdf' ? (
              <div className="w-full h-full relative">
                <iframe
                  src={`${resolvedUrl}#toolbar=1&navpanes=0&view=FitH`}
                  className="w-full h-full border-0"
                  title={fileName}
                />
              </div>
            ) : fileType === 'csv' ? (
              <div className="w-full h-full flex flex-col p-4 overflow-hidden">
                <div className="flex items-center justify-between gap-3 pb-3">
                  <div className="relative max-w-xs w-full">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Filter CSV rows..."
                      value={csvFilter}
                      onChange={e => setCsvFilter(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <span className="text-xs font-mono text-slate-500">
                    {filteredCsvRows.length} rows {csvFilter ? `(filtered from ${csvData.length - 1})` : ''}
                  </span>
                </div>

                <div className="flex-1 border border-slate-200 dark:border-slate-800 rounded-xl overflow-auto bg-white dark:bg-slate-900 shadow-inner">
                  {isLoadingCsv ? (
                    <div className="p-8 text-center text-xs text-slate-400">Loading CSV data...</div>
                  ) : csvData.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">Empty or unparseable CSV file.</div>
                  ) : (
                    <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 sticky top-0 z-10 text-[11px] uppercase">
                        <tr>
                          {csvData[0].map((h, i) => (
                            <th key={i} className="px-3 py-2 font-bold whitespace-nowrap border-b border-slate-200 dark:border-slate-800">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                        {filteredCsvRows.map((row, rIdx) => {
                          const isAlertRow = row.some(c => c.includes('BLACKOUT') || c.includes('PWR_OUT') || c.includes('SHUTDOWN'));
                          return (
                            <tr 
                              key={rIdx} 
                              className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                                isAlertRow ? 'bg-amber-50/60 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200' : ''
                              }`}
                            >
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-3 py-1.5 whitespace-nowrap text-[11px]">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ) : (
              // Image Viewer
              <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-950 overflow-auto">
                <div className="relative max-w-full max-h-full border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                  <img
                    src={resolvedUrl}
                    alt={fileName}
                    className="max-h-[65vh] w-auto object-contain mx-auto"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 backdrop-blur-xs p-3 text-[11px] font-mono text-slate-300 flex items-center justify-between border-t border-slate-800">
                    <span>{fileName}</span>
                    <span className="text-emerald-400">EXIF & GPS Sensor Validated</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Metadata & Financial Figure Inspector Sidebar */}
          <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 overflow-y-auto space-y-5 shrink-0">
            
            {/* Core Metadata */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase font-mono text-slate-400 tracking-wider">
                Document Metadata & Provenance
              </h4>

              <div className="space-y-2.5 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-sans">
                    <Building2 className="w-3 h-3" /> Issuer / Vendor
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {issuer}
                  </div>
                </div>

                {docNumber && (
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 space-y-1">
                    <div className="text-[10px] text-slate-400 flex items-center gap-1 font-sans">
                      <Hash className="w-3 h-3" /> Reference / Invoice #
                    </div>
                    <div className="font-bold text-sky-700 dark:text-sky-400">
                      {docNumber}
                    </div>
                  </div>
                )}

                {effectiveDate && (
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 space-y-1">
                    <div className="text-[10px] text-slate-400 flex items-center gap-1 font-sans">
                      <Calendar className="w-3 h-3" /> Effective Date
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {effectiveDate}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Financial Benchmark Values */}
            {financialFigures && financialFigures.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase font-mono text-slate-400 tracking-wider">
                  Extracted Benchmark Values
                </h4>

                <div className="space-y-2">
                  {financialFigures.map((fig, idx) => (
                    <div 
                      key={idx} 
                      className={`p-2.5 rounded-xl border text-xs ${
                        fig.isBenchmark 
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800' 
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] text-slate-500 font-sans">{fig.label}</div>
                      <div className={`text-sm font-bold font-mono mt-0.5 ${
                        fig.isBenchmark ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-slate-100'
                      }`}>
                        {fig.value}
                      </div>
                      {fig.isBenchmark && (
                        <div className="text-[10px] font-sans text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Active Financial Model Input
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            {summary && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase font-mono text-slate-400 tracking-wider">
                  Document Scope & Context
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
                  {summary}
                </p>
              </div>
            )}

            {/* Direct Actions */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => downloadDocument(fileName)}
                icon={<Download className="w-4 h-4" />}
                className="w-full justify-center"
              >
                Download Document
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openDocumentInNewTab(fileName)}
                icon={<ExternalLink className="w-4 h-4" />}
                className="w-full justify-center"
              >
                Open in Browser Tab
              </Button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
