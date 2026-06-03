import { useLazyGetAllDocumentsQuery, useLazyGetDocumentQuery } from '@/redux/features/disbursement/disbursementApi';
import { triggerDownload } from '@/utils/download';
import { FileText, Download, Eye, CheckCircle, AlertCircle, ZoomIn, ZoomOut, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function Documents({ data }: { data: any }) {
  const { id } = useParams();
  const [getDocument] = useLazyGetDocumentQuery();
  const [getAllDocs, { isFetching: isZipLoading }] = useLazyGetAllDocumentsQuery();

  // Per-document loading states (separate view vs download)
  const [viewingId, setViewingId] = useState<number | string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | string | null>(null);

  // Modal / viewer state
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    url: string | null;
    type: string | null;
    name: string | null;
    zoom: number;
  }>({
    isOpen: false,
    url: null,
    type: null,
    name: null,
    zoom: 1,
  });

  const closeViewer = () => {
    setViewerState(prev => {
      if (prev.url) URL.revokeObjectURL(prev.url);
      return { isOpen: false, url: null, type: null, name: null, zoom: 1 };
    });
  };

  const onView = async (documentId: number | string) => {
    if (viewingId === documentId) return;
    setViewingId(documentId);
    try {
      const file = await getDocument(String(documentId)).unwrap();

      // Resolve effective MIME from filename extension when the server returns a
      // generic type like application/octet-stream (common on UAT/staging backends).
      const ext = file.filename?.split('.').pop()?.toLowerCase() ?? '';
      const extMimeMap: Record<string, string> = {
        pdf: 'application/pdf',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        gif: 'image/gif',
        webp: 'image/webp',
        bmp: 'image/bmp',
        svg: 'image/svg+xml',
      };
      const effectiveType =
        file.contentType && !file.contentType.startsWith('application/octet-stream')
          ? file.contentType
          : (extMimeMap[ext] ?? file.contentType);

      const isViewable =
        effectiveType.startsWith('application/pdf') ||
        effectiveType.startsWith('image/');

      if (isViewable) {
        // Re-create the blob with the correct MIME so the browser renders it properly
        const viewableBlob = new Blob([file.blob], { type: effectiveType });
        const url = URL.createObjectURL(viewableBlob);
        setViewerState({
          isOpen: true,
          url,
          type: effectiveType,
          name: file.filename,
          zoom: 1,
        });
      } else {
        // Word, Excel, etc. — fall back to download
        triggerDownload(file.blob, file.filename);
      }
    } catch (e) {
      console.error('View document failed', e);
      toast.error('Unable to view document. It may not be accessible.');
    } finally {
      setViewingId(null);
    }
  };

  const onDownload = async (documentId: number | string, filename?: string) => {
    if (downloadingId === documentId) return;
    setDownloadingId(documentId);
    try {
      const file = await getDocument(String(documentId)).unwrap();
      triggerDownload(file.blob, file.filename || filename || 'document');
    } catch (e) {
      console.error('Download failed', e);
      alert('Unable to download document.');
    } finally {
      setDownloadingId(null);
    }
  };

  const onDownloadZip = async () => {
    if (!id) return;
    try {
      const file = await getAllDocs(id).unwrap();
      triggerDownload(file.blob, file.filename);
    } catch (e) {
      console.error('Zip download failed', e);
      alert('Unable to download ZIP.');
    }
  };

  const docList = Array.isArray(data) ? data : [];

  return (
    <div className="space-y-3 pt-2">
      {/* Actions Bar */}
      <div className="bg-white border border-gray-200 p-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Document Repository</h3>
            <p className="text-sm text-gray-600 mt-1">
              {docList.length} document{docList.length !== 1 ? 's' : ''} uploaded
            </p>
          </div>
          <button
            onClick={onDownloadZip}
            disabled={isZipLoading}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-60"
          >
            {isZipLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{isZipLoading ? 'Downloading…' : 'Download All'}</span>
          </button>
        </div>
      </div>

      {/* Documents Grid */}
      {docList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <FileText className="w-10 h-10 mb-2 opacity-40" />
          <p className="text-sm">No documents uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {docList.map((doc: any) => {
            const isViewing = viewingId === doc.id;
            const isDownloading = downloadingId === doc.id;

            return (
              <div
                key={doc.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl bg-blue-100 text-blue-600 flex-shrink-0">
                    📄
                  </div>

                  {/* Document Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 truncate" title={doc.doc_type}>
                          {doc.doc_type}
                        </h4>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                          <span>{doc.doc_format}</span>
                          {doc.file_size && (
                            <>
                              <span>•</span>
                              <span>{doc.file_size}</span>
                            </>
                          )}
                        </div>
                      </div>
                      {doc.is_verified !== '0' ? (
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                      <span>Uploaded: { doc?.created_at ? new Date(doc?.created_at).toLocaleDateString("en-GB") : "-" }</span>
                      {doc.version && (
                        <span className="text-blue-600">{doc.version}</span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors disabled:opacity-50"
                        onClick={() => onView(doc.id)}
                        disabled={isViewing || isDownloading}
                      >
                        {isViewing ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                        <span>{isViewing ? 'Loading…' : 'View'}</span>
                      </button>

                      <button
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors disabled:opacity-50"
                        onClick={() => onDownload(doc.id, doc.doc_type)}
                        disabled={isViewing || isDownloading}
                      >
                        {isDownloading ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Download className="w-3 h-3" />
                        )}
                        <span>{isDownloading ? 'Saving…' : 'Download'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Document Viewer Modal */}
      <Dialog
        open={viewerState.isOpen}
        onOpenChange={(open) => {
          if (!open) closeViewer();
        }}
      >
        <DialogContent className="max-w-[90vw] w-full h-[90vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-4 border-b flex-row items-center justify-between space-y-0 shrink-0">
            <DialogTitle className="text-base font-medium truncate pr-4 flex-1">
              {viewerState.name || 'Document Viewer'}
            </DialogTitle>
            <div className="flex items-center gap-2 mr-8">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  setViewerState(prev => ({
                    ...prev,
                    zoom: Math.max(0.2, parseFloat((prev.zoom - 0.2).toFixed(1))),
                  }))
                }
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm min-w-[3rem] text-center">
                {Math.round(viewerState.zoom * 100)}%
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  setViewerState(prev => ({
                    ...prev,
                    zoom: Math.min(3, parseFloat((prev.zoom + 0.2).toFixed(1))),
                  }))
                }
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex-1 bg-gray-100 overflow-auto flex items-start justify-center p-4">
            {viewerState.url && (
              <div
                style={{
                  transform: `scale(${viewerState.zoom})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.2s ease-out',
                }}
                className="shadow-2xl bg-white"
              >
                {viewerState.type?.startsWith('application/pdf') ? (
                  <iframe
                    src={`${viewerState.url}#toolbar=0&navpanes=0&scrollbar=0`}
                    className="w-[70vw] h-[75vh]"
                    title="PDF Viewer"
                  />
                ) : (
                  <img
                    src={viewerState.url}
                    alt="Document"
                    className="max-w-full h-auto block"
                  />
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
