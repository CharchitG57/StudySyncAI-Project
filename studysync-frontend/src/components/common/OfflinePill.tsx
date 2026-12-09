import React from 'react';
import { ShieldCheck, HardDrive } from 'lucide-react';

interface OfflinePillProps {
  className?: string;
  showDetails?: boolean;
}

export const OfflinePill: React.FC<OfflinePillProps> = ({ className = '', showDetails = false }) => {
  return (
    <div
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sage-50 border border-sage-200 text-sage-800 text-xs font-medium ${className}`}
      title="All data stays on your device. Retrieval and inference run offline."
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sage-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-sage-600"></span>
      </span>
      <span className="flex items-center gap-1">
        <ShieldCheck className="w-3.5 h-3.5 text-sage-600" />
        <span>100% On-Device</span>
      </span>
      {showDetails && (
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-sage-700 pl-1 border-l border-sage-300">
          <HardDrive className="w-3 h-3" />
          <span>Local RAG</span>
        </span>
      )}
    </div>
  );
};
