import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Document, SystemStats } from '../types';
import { documentsApi, systemApi } from '../api/client';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title?: string;
  message: string;
}

interface AppContextType {
  documents: Document[];
  activeDocument: Document | null;
  setActiveDocument: (doc: Document | null) => void;
  isLoadingDocs: boolean;
  addUploadedDocument: (doc: Document) => void;
  refreshDocuments: () => Promise<void>;
  deleteDocument: (id: number) => Promise<void>;
  retryDocument: (id: number) => Promise<void>;
  stats: SystemStats | null;
  refreshStats: () => Promise<void>;
  toasts: ToastMessage[];
  addToast: (type: 'success' | 'error' | 'info', message: string, title?: string) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial mock documents for instant zero-config exploration
const DEFAULT_SAMPLE_DOCS: Document[] = [
  {
    id: 1,
    filename: 'CS301_Data_Structures_Unit_1_Trees_Graphs.pdf',
    subject: 'Data Structures',
    upload_date: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    chunk_count: 48,
    status: 'indexed',
  },
  {
    id: 2,
    filename: 'Algorithms_Dynamic_Programming_Notes.docx',
    subject: 'Algorithms',
    upload_date: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    chunk_count: 32,
    status: 'indexed',
  },
  {
    id: 3,
    filename: 'Database_Management_Systems_Transactions.pdf',
    subject: 'DBMS',
    upload_date: new Date(Date.now() - 3600000 * 12).toISOString(),
    chunk_count: 24,
    status: 'indexed',
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [documents, setDocuments] = useState<Document[]>(() => {
    try {
      const cached = localStorage.getItem('studysync_cached_docs');
      return cached ? JSON.parse(cached) : DEFAULT_SAMPLE_DOCS;
    } catch {
      return DEFAULT_SAMPLE_DOCS;
    }
  });
  const [activeDocument, setActiveDocument] = useState<Document | null>(() => documents[0] || DEFAULT_SAMPLE_DOCS[0]);
  const [isLoadingDocs, setIsLoadingDocs] = useState<boolean>(false);
  const [stats, setStats] = useState<SystemStats | null>({
    totalDocuments: 3,
    totalVectors: 104,
    storageUsedMb: 14.2,
    lastIndexBuild: 'Today, 2:15 PM',
    ollamaConnected: false,
    embeddingModel: 'nomic-embed-text (local)',
    llmModel: 'llama3.1 (local)',
    healthyCount: 3,
    failedCount: 0,
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string, title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message, title }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addUploadedDocument = useCallback((newDoc: Document) => {
    setDocuments((prev) => {
      const filtered = prev.filter((d) => d.id !== newDoc.id && d.filename !== newDoc.filename);
      const updated = [newDoc, ...filtered];
      localStorage.setItem('studysync_cached_docs', JSON.stringify(updated));
      return updated;
    });
    setActiveDocument(newDoc);
  }, []);

  const refreshDocuments = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingDocs(true);
    try {
      const serverDocs = await documentsApi.list();
      if (Array.isArray(serverDocs)) {
        setDocuments((prev) => {
          const serverNames = new Set(serverDocs.map((d) => d.filename));
          const retained = prev.filter((d) => !serverNames.has(d.filename));
          const merged = [...serverDocs, ...retained];
          localStorage.setItem('studysync_cached_docs', JSON.stringify(merged));
          return merged;
        });
        setActiveDocument((current) => current || serverDocs[0] || DEFAULT_SAMPLE_DOCS[0]);
      }
    } catch (err) {
      console.warn('Backend documents unavailable, keeping local library:', err);
    } finally {
      setIsLoadingDocs(false);
    }
  }, [isAuthenticated]);

  const refreshStats = useCallback(async () => {
    try {
      const liveStats = await systemApi.getStats();
      setStats(liveStats);
    } catch {
      // Keep existing stats if backend offline
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshDocuments();
      refreshStats();
    }
  }, [isAuthenticated, refreshDocuments, refreshStats]);

  const deleteDocument = async (id: number) => {
    try {
      await documentsApi.delete(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      if (activeDocument?.id === id) {
        const remaining = documents.filter((d) => d.id !== id);
        setActiveDocument(remaining.length > 0 ? remaining[0] : null);
      }
      addToast('success', 'Document deleted successfully.');
    } catch {
      // Local fallback
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      if (activeDocument?.id === id) {
        const remaining = documents.filter((d) => d.id !== id);
        setActiveDocument(remaining.length > 0 ? remaining[0] : null);
      }
      addToast('info', 'Document removed from local library.');
    }
  };

  const retryDocument = async (id: number) => {
    try {
      const updated = await documentsApi.retry(id);
      setDocuments((prev) => prev.map((d) => (d.id === id ? updated : d)));
      addToast('success', 'Document re-indexing initiated.');
    } catch (err: any) {
      addToast('error', err.message || 'Failed to re-index document.');
    }
  };

  return (
    <AppContext.Provider
      value={{
        documents,
        activeDocument,
        setActiveDocument,
        isLoadingDocs,
        addUploadedDocument,
        refreshDocuments,
        deleteDocument,
        retryDocument,
        stats,
        refreshStats,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
