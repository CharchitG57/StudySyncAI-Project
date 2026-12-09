import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileNav } from './MobileNav';
import { FloatingFocusClock } from '../widgets/FloatingFocusClock';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const AppShell: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { toasts, removeToast } = useApp();

  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      {/* Persistent Left Sidebar */}
      <Sidebar isCollapsed={isSidebarCollapsed} setIsCollapsed={setIsSidebarCollapsed} />

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar isSidebarCollapsed={isSidebarCollapsed} />

        <main
          className={`
            flex-1 p-4 md:p-8 pb-20 md:pb-8 transition-all duration-200 ease-in-out
            ${isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}
          `}
        >
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Persistent Floating Stay-Focused Watch (Active across all site routes) */}
      <FloatingFocusClock />

      {/* Global Toast Notifications Container */}
      <div className="fixed bottom-16 md:bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              pointer-events-auto p-3.5 rounded-xl border shadow-elevated flex items-start gap-3 text-xs
              animate-in slide-in-from-bottom-3 duration-200 bg-white
              ${
                toast.type === 'success'
                  ? 'border-sage-300 text-navy'
                  : toast.type === 'error'
                  ? 'border-coral-300 text-navy'
                  : 'border-paper-border text-navy'
              }
            `}
          >
            <div className="flex-shrink-0 mt-0.5">
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-sage-600" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-coral-600" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-amber-600" />}
            </div>
            <div className="flex-1 min-w-0">
              {toast.title && <p className="font-semibold mb-0.5 text-navy">{toast.title}</p>}
              <p className="text-ink-600 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 text-ink-400 hover:text-navy rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
