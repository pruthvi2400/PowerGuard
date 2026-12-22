import React, { useState } from 'react';
import { 
  FileText, 
  FileSpreadsheet, 
  Image as ImageIcon, 
  ExternalLink, 
  Download,
  Eye,
  ShieldCheck
} from 'lucide-react';
import { 
  getDocumentMetadata, 
  downloadDocument, 
  openDocumentInNewTab,
  DocumentMetadata 
} from '../../services/documentRegistry';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface DocumentLinkProps {
  fileNameOrId: string;
  displayName?: string;
  className?: string;
  variant?: 'inline' | 'badge' | 'button' | 'card';
  showDownloadAction?: boolean;
  showPreviewAction?: boolean;
  customMetadata?: Partial<DocumentMetadata>;
}

export const DocumentLink: React.FC<DocumentLinkProps> = ({
  fileNameOrId,
  displayName,
  className = '',
  variant = 'inline',
  showDownloadAction = true,
  showPreviewAction = true,
  customMetadata
}) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!fileNameOrId) return null;

  const docMeta = getDocumentMetadata(fileNameOrId);
  const nameToDisplay = displayName || docMeta?.displayName || docMeta?.fileName || fileNameOrId;
  const fileName = docMeta?.fileName || fileNameOrId;
  const fileType = docMeta?.fileType || (fileName.endsWith('.csv') ? 'csv' : fileName.endsWith('.jpg') || fileName.endsWith('.png') ? 'jpg' : 'pdf');

  const getIcon = () => {
    switch (fileType) {
      case 'csv':
      case 'xlsx':
        return <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />;
      case 'jpg':
      case 'png':
        return <ImageIcon className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />;
      case 'pdf':
      default:
        return <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />;
    }
  };

  const handleOpenPreview = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPreviewOpen(true);
  };

  const handleDirectDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    downloadDocument(fileName);
  };

  const handleOpenNewTab = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openDocumentInNewTab(fileName);
  };

  return (
    <>
      {variant === 'inline' && (
        <span className={`inline-flex items-center gap-1.5 font-mono text-xs group ${className}`}>
          <button
            type="button"
            onClick={handleOpenPreview}
            className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-200 hover:underline cursor-pointer font-medium max-w-[220px] truncate"
            title={`Preview ${fileName}`}
          >
            {getIcon()}
            <span className="truncate">{nameToDisplay}</span>
          </button>

          <span className="inline-flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
            {showPreviewAction && (
              <button
                type="button"
                onClick={handleOpenPreview}
                className="p-0.5 rounded text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
                title="Preview document"
              >
                <Eye className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenNewTab}
              className="p-0.5 rounded text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
              title="Open in new window"
            >
              <ExternalLink className="w-3 h-3" />
            </button>
            {showDownloadAction && (
              <button
                type="button"
                onClick={handleDirectDownload}
                className="p-0.5 rounded text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 cursor-pointer"
                title="Download file"
              >
                <Download className="w-3 h-3" />
              </button>
            )}
          </span>
        </span>
      )}

      {variant === 'badge' && (
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-xs ${className}`}>
          <button
            type="button"
            onClick={handleOpenPreview}
            className="flex items-center gap-1.5 text-sky-800 dark:text-sky-300 hover:underline cursor-pointer font-mono font-medium truncate max-w-[200px]"
          >
            {getIcon()}
            <span className="truncate">{nameToDisplay}</span>
          </button>
          <button
            type="button"
            onClick={handleDirectDownload}
            className="text-slate-400 hover:text-sky-700 dark:hover:text-sky-300 ml-1 cursor-pointer"
            title="Download document"
          >
            <Download className="w-3 h-3" />
          </button>
        </div>
      )}

      {variant === 'button' && (
        <button
          type="button"
          onClick={handleOpenPreview}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs font-mono font-medium text-slate-800 dark:text-slate-200 shadow-2xs transition-colors cursor-pointer ${className}`}
        >
          {getIcon()}
          <span className="truncate max-w-[180px]">{nameToDisplay}</span>
          <ExternalLink className="w-3 h-3 text-slate-400 ml-0.5" />
        </button>
      )}

      {variant === 'card' && (
        <div className={`p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-2 ${className}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center shrink-0">
                {getIcon()}
              </div>
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={handleOpenPreview}
                  className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:underline hover:text-sky-600 block truncate text-left cursor-pointer"
                >
                  {nameToDisplay}
                </button>
                <div className="text-[10px] text-slate-400 font-mono truncate">
                  {docMeta?.issuerOrVendor || 'Verified Document'}
                </div>
              </div>
            </div>
            {docMeta?.isSynthetic && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                DEMO
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
            <button
              type="button"
              onClick={handleOpenPreview}
              className="text-sky-600 dark:text-sky-400 text-[11px] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Eye className="w-3 h-3" /> Inspect Document
            </button>
            <button
              type="button"
              onClick={handleDirectDownload}
              className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3 h-3" /> Download
            </button>
          </div>
        </div>
      )}

      {/* Embedded Document Preview Modal */}
      {isPreviewOpen && (
        <DocumentPreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          fileNameOrId={fileName}
          customTitle={displayName || docMeta?.displayName}
          metadata={customMetadata}
        />
      )}
    </>
  );
};
