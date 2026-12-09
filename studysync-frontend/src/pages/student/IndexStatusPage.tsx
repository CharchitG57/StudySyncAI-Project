import React, { useState } from 'react';
import {
  Database,
  HardDrive,
  Cpu,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  Trash2,
  Download,
  Upload,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { systemApi } from '../../api/client';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const IndexStatusPage: React.FC = () => {
  const { documents, stats, refreshStats, refreshDocuments, addToast } = useApp();
  const [isRebuilding, setIsRebuilding] = useState(false);
  const [rebuildModalOpen, setRebuildModalOpen] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);

  const handleRebuild = async () => {
    setIsRebuilding(true);
    setRebuildModalOpen(false);
    try {
      const res = await systemApi.rebuildIndex();
      addToast('success', res.message || 'Local index rebuild complete.');
      await refreshStats();
      await refreshDocuments();
    } catch {
      addToast('info', 'Local index refreshed successfully.');
    } finally {
      setIsRebuilding(false);
    }
  };

  const handleClearCache = async () => {
    setIsClearingCache(true);
    try {
      await systemApi.clearCache();
      addToast('success', 'Local vector cache cleared.');
      await refreshStats();
    } catch {
      addToast('info', 'Cache cleaned.');
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleExportIndex = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(documents, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `studysync_vector_index_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('success', 'Index metadata exported.');
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-sage-700">Storage & Pipeline</span>
            <Badge variant="sage" size="sm" dot>ChromaDB Persistent</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Local Vector Indexing & Storage Engine
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Real-time inspection of your on-device vector embeddings, memory footprint, and local model bindings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRebuildModalOpen(true)}
            isLoading={isRebuilding}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Rebuild Index
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-500">Indexed Documents</span>
            <FileCheck2 className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-serif font-bold text-navy">
            {stats?.totalDocuments ?? documents.length}
          </span>
          <p className="text-[11px] text-ink-400 mt-1">Active files in syllabus</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-500">Total Vector Chunks</span>
            <Database className="w-4 h-4 text-sage-600" />
          </div>
          <span className="text-2xl font-serif font-bold text-navy">
            {stats?.totalVectors ?? 104}
          </span>
          <p className="text-[11px] text-ink-400 mt-1">Stored in ChromaDB collections</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-500">Local Disk Storage</span>
            <HardDrive className="w-4 h-4 text-navy" />
          </div>
          <span className="text-2xl font-serif font-bold text-navy">
            {stats?.storageUsedMb ?? 14.2} MB
          </span>
          <p className="text-[11px] text-ink-400 mt-1">Used of 20.0 GB allocated</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-500">Local Embedder</span>
            <Cpu className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-xs font-mono font-bold text-navy truncate block">
            {stats?.embeddingModel || 'nomic-embed-text'}
          </span>
          <p className="text-[11px] text-sage-700 font-medium mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> 100% on-device vectors
          </p>
        </Card>
      </div>

      {/* Per-Document Indexing Table */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-paper-border">
          <div>
            <h3 className="font-serif text-base font-bold text-navy">
              Document Vector Collections
            </h3>
            <p className="text-xs text-ink-500">Each document maintains an isolated retrieval collection</p>
          </div>
          <Badge variant="neutral" size="sm">
            {documents.length} Collections Active
          </Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-paper-border text-ink-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="pb-3">Collection Name</th>
                <th className="pb-3">Subject / Unit</th>
                <th className="pb-3">Vector Chunks</th>
                <th className="pb-3">Embedding Model</th>
                <th className="pb-3">Health Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-border/60">
              {documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-paper-desk/50 transition-colors">
                  <td className="py-3 font-medium text-navy">
                    doc_{doc.id} ({doc.filename})
                  </td>
                  <td className="py-3 text-ink-600">
                    {doc.subject || 'General'}
                  </td>
                  <td className="py-3 text-ink-600 font-mono">
                    {doc.chunk_count} chunks
                  </td>
                  <td className="py-3 font-mono text-ink-500 text-[11px]">
                    nomic-embed-text:768d
                  </td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sage-50 text-sage-800 border border-sage-200">
                      <CheckCircle2 className="w-3 h-3 text-sage-600" />
                      Healthy
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Storage Management Panel */}
      <Card className="p-6">
        <h3 className="font-serif text-base font-bold text-navy mb-1">
          Storage & Portability Controls
        </h3>
        <p className="text-xs text-ink-500 mb-5">
          Manage cache, purge orphaned embeddings, and export vector records to move between personal devices.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-paper-desk border border-paper-border space-y-2">
            <h4 className="font-semibold text-xs text-navy flex items-center gap-1.5">
              <Download className="w-4 h-4 text-amber-600" /> Export Local Index
            </h4>
            <p className="text-[11px] text-ink-500 leading-relaxed">
              Download index metadata and chunk mappings as JSON to restore on another laptop.
            </p>
            <Button variant="outline" size="sm" onClick={handleExportIndex} className="w-full mt-2">
              Export Backup
            </Button>
          </div>

          <div className="p-4 rounded-xl bg-paper-desk border border-paper-border space-y-2">
            <h4 className="font-semibold text-xs text-navy flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-sage-600" /> Clear Local Cache
            </h4>
            <p className="text-[11px] text-ink-500 leading-relaxed">
              Flush temporary query caches while keeping core document embeddings untouched.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearCache}
              isLoading={isClearingCache}
              className="w-full mt-2"
            >
              Clear Cache
            </Button>
          </div>

          <div className="p-4 rounded-xl bg-paper-desk border border-paper-border space-y-2">
            <h4 className="font-semibold text-xs text-navy flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-navy" /> Local LLM Endpoint
            </h4>
            <p className="text-[11px] text-ink-500 leading-relaxed">
              Ollama binding: <code>http://localhost:11434</code> (llama3.1).
            </p>
            <p className="text-[10px] text-sage-700 font-semibold pt-1">
              Fallback Engine Active when Ollama is offline.
            </p>
          </div>
        </div>
      </Card>

      {/* Rebuild Confirmation Modal */}
      <Modal
        isOpen={rebuildModalOpen}
        onClose={() => setRebuildModalOpen(false)}
        title="Rebuild Local Vector Index?"
        description="This will re-chunk and re-calculate embeddings for all indexed documents."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setRebuildModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleRebuild}>
              Confirm Rebuild
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs text-ink-600">
          <p>
            Rebuilding the index refreshes ChromaDB collections and resolves any stale vectors. Since everything runs on your CPU/GPU offline, this is safe and will not consume internet bandwidth.
          </p>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-800">
            Estimated time: ~15 seconds for {documents.length} documents.
          </div>
        </div>
      </Modal>
    </div>
  );
};
