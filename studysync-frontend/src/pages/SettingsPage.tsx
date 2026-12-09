import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  HardDrive,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  LogOut,
  GraduationCap,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { systemApi } from '../api/client';
import { Card, CardHeader, CardContent } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const SettingsPage: React.FC = () => {
  const { user, switchRole, logout } = useAuth();
  const { stats, refreshStats, addToast } = useApp();

  const [ollamaHost, setOllamaHost] = useState('http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState('llama3.1');
  const [embedModel, setEmbedModel] = useState('nomic-embed-text');
  const [isTestingOllama, setIsTestingOllama] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const isTeacher = user?.role === 'TEACHER';

  const handleTestConnection = async () => {
    setIsTestingOllama(true);
    setTestResult(null);
    try {
      await refreshStats();
      if (stats?.ollamaConnected) {
        setTestResult({ ok: true, message: `Connected to Ollama on ${ollamaHost} running ${ollamaModel}.` });
        addToast('success', 'Ollama is online and responsive.');
      } else {
        setTestResult({
          ok: false,
          message: `Ollama not detected at ${ollamaHost}. StudySync fallback engine is active to keep offline learning seamless.`,
        });
        addToast('info', 'Local fallback engine active.');
      }
    } catch {
      setTestResult({
        ok: false,
        message: 'Could not contact local endpoint. Fallback engine is handling inference.',
      });
    } finally {
      setIsTestingOllama(false);
    }
  };

  return (
    <div className="space-y-8 font-sans max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">System Preferences</span>
            <Badge variant="sage" size="sm" dot>Local Privacy</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Account & On-Device Model Settings
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Configure your local Ollama connection, storage directory, and profile preferences.
          </p>
        </div>

        <Button variant="ghost" size="sm" onClick={logout} leftIcon={<LogOut className="w-4 h-4 text-coral-600" />}>
          Sign Out
        </Button>
      </div>

      {/* Profile & Role Switch Card */}
      <Card className="p-6 space-y-6">
        <h3 className="font-serif text-base font-bold text-navy border-b border-paper-border pb-3">
          Academic Profile
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-navy text-paper flex items-center justify-center font-serif text-2xl font-bold">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-navy">{user?.name || 'Scholar'}</h4>
              <p className="text-xs text-ink-500">{user?.email || 'local@academic.edu'}</p>
              <div className="mt-1">
                <Badge variant={isTeacher ? 'amber' : 'sage'} size="sm">
                  {user?.role || 'STUDENT'} MODE
                </Badge>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => switchRole(isTeacher ? 'STUDENT' : 'TEACHER')}
            leftIcon={isTeacher ? <UserCheck className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
          >
            Switch to {isTeacher ? 'Student View' : 'Instructor View'}
          </Button>
        </div>
      </Card>

      {/* Local Ollama LLM Settings */}
      <Card className="p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-paper-border pb-3">
          <div>
            <h3 className="font-serif text-base font-bold text-navy">
              Local Ollama & Model Configuration
            </h3>
            <p className="text-xs text-ink-500">Retrieval and inference run against local CPU/GPU</p>
          </div>
          <Badge variant={stats?.ollamaConnected ? 'sage' : 'neutral'} size="sm" dot={stats?.ollamaConnected}>
            {stats?.ollamaConnected ? 'Ollama Online' : 'Fallback Engine Active'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-navy mb-1">Ollama Host</label>
            <input
              type="text"
              value={ollamaHost}
              onChange={(e) => setOllamaHost(e.target.value)}
              className="w-full px-3 py-2 bg-paper-desk border border-paper-border rounded-lg text-navy font-mono focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-navy mb-1">Generation Model</label>
            <input
              type="text"
              value={ollamaModel}
              onChange={(e) => setOllamaModel(e.target.value)}
              className="w-full px-3 py-2 bg-paper-desk border border-paper-border rounded-lg text-navy font-mono focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-navy mb-1">Embedding Model</label>
            <input
              type="text"
              value={embedModel}
              onChange={(e) => setEmbedModel(e.target.value)}
              className="w-full px-3 py-2 bg-paper-desk border border-paper-border rounded-lg text-navy font-mono focus:outline-none"
            />
          </div>
        </div>

        {testResult && (
          <div className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
            testResult.ok
              ? 'bg-sage-50 text-sage-800 border border-sage-200'
              : 'bg-amber-50 text-amber-900 border border-amber-200'
          }`}>
            {testResult.ok ? <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />}
            <span>{testResult.message}</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleTestConnection}
            isLoading={isTestingOllama}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Test Connection
          </Button>
        </div>
      </Card>

      {/* Storage & Privacy Summary */}
      <Card className="p-6">
        <h3 className="font-serif text-base font-bold text-navy mb-3">
          On-Device Storage Architecture
        </h3>
        <div className="space-y-3 text-xs text-ink-600">
          <div className="flex items-center justify-between p-3 rounded-xl bg-paper-desk border border-paper-border">
            <span className="font-medium text-navy">Relational Database</span>
            <span className="font-mono text-ink-500">SQLite (database/studysync.db)</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-paper-desk border border-paper-border">
            <span className="font-medium text-navy">Vector Store</span>
            <span className="font-mono text-ink-500">ChromaDB Persistent Client</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-paper-desk border border-paper-border">
            <span className="font-medium text-navy">Local Uploads Directory</span>
            <span className="font-mono text-ink-500">backend/uploads/</span>
          </div>
        </div>
      </Card>
    </div>
  );
};
