import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { Shield, ShieldAlert, ShieldCheck, Camera, AlertTriangle, Eye, ChevronDown, ChevronUp, RefreshCw, UserX } from 'lucide-react';
import { Badge } from '../common/Badge';

export interface ProctorMonitorWidgetHandle {
  captureCurrentFrame: () => string;
}

interface ProctorMonitorWidgetProps {
  quizId: number;
  isActive: boolean;
  consecutiveMismatches: number;
  maxMismatches: number;
  lastSimilarity: number;
  isVerifying: boolean;
  onVerifyFrame: (frameBase64: string, simMismatch?: boolean, simNoFace?: boolean, isAnswerAttempt?: boolean) => void;
  onTriggerCheatingLockout?: () => void;
  checkIntervalSeconds?: number;
}

export const ProctorMonitorWidget = forwardRef<ProctorMonitorWidgetHandle, ProctorMonitorWidgetProps>(({
  quizId,
  isActive,
  consecutiveMismatches,
  maxMismatches,
  lastSimilarity,
  isVerifying,
  onVerifyFrame,
  onTriggerCheatingLockout,
  checkIntervalSeconds = 25,
}, ref) => {
  const [secondsUntilCheck, setSecondsUntilCheck] = useState(checkIntervalSeconds);
  const [isExpanded, setIsExpanded] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize background webcam feed for monitoring
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    async function initCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
          audio: false,
        });
        activeStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.warn('Proctor background camera init error:', err);
      }
    }

    if (isActive) {
      initCamera();
    }

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isActive]);

  const captureCurrentFrame = (): string => {
    if (!videoRef.current || !canvasRef.current) return '';
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = 160;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.7);
  };

  useImperativeHandle(ref, () => ({
    captureCurrentFrame,
  }));
  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setSecondsUntilCheck((prev) => {
        if (prev <= 1) {
          const frame = captureCurrentFrame();
          onVerifyFrame(frame);
          return checkIntervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, onVerifyFrame, checkIntervalSeconds]);

  if (!isActive) return null;

  const hasViolations = consecutiveMismatches > 0;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      <div
        className={`bg-paper-card border rounded-2xl shadow-2xl transition-all duration-300 overflow-hidden ${
          hasViolations ? 'border-coral-500/80 ring-2 ring-coral-500/30' : 'border-paper-line'
        } ${isExpanded ? 'w-80' : 'w-72'}`}
      >
        {/* Header Bar */}
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className={`px-3 py-2.5 flex items-center justify-between cursor-pointer select-none border-b transition-colors ${
            hasViolations
              ? 'bg-coral-500/10 border-coral-500/30 text-coral-600 dark:text-coral-400'
              : 'bg-paper-surface/80 border-paper-line text-paper-contrast'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  hasViolations ? 'bg-coral-400' : 'bg-emerald-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  hasViolations ? 'bg-coral-500' : 'bg-emerald-500'
                }`}
              />
            </span>
            <div className="flex items-center gap-1.5 font-semibold text-xs">
              {hasViolations ? <ShieldAlert className="w-4 h-4 text-coral-500" /> : <ShieldCheck className="w-4 h-4 text-emerald-500" />}
              <span>{hasViolations ? `Identity Alert (${consecutiveMismatches}/${maxMismatches})` : 'AI Proctor Active'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-paper-muted">
              {isVerifying ? (
                <span className="flex items-center gap-1 text-amber-500">
                  <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Verifying
                </span>
              ) : (
                `in ${secondsUntilCheck}s`
              )}
            </span>
            {isExpanded ? <ChevronDown className="w-4 h-4 text-paper-muted" /> : <ChevronUp className="w-4 h-4 text-paper-muted" />}
          </div>
        </div>

        {/* Video Preview Box */}
        <div className="relative aspect-video bg-black/90 overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform -scale-x-100"
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Verification Scanning Overlay */}
          {isVerifying && (
            <div className="absolute inset-0 bg-amber-500/20 backdrop-blur-[1px] flex items-center justify-center">
              <div className="text-[11px] font-semibold text-amber-300 bg-black/70 px-2.5 py-1 rounded-full border border-amber-400/30 flex items-center gap-1.5 shadow-lg">
                <RefreshCw className="w-3 h-3 animate-spin" /> Comparing face descriptor...
              </div>
            </div>
          )}

          {/* Mini Status Pill */}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
            <span className="bg-black/70 text-white/90 text-[10px] px-2 py-0.5 rounded backdrop-blur-sm">
              Match: {(lastSimilarity * 100).toFixed(0)}%
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded font-medium backdrop-blur-sm ${
                consecutiveMismatches === 0
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30'
                  : 'bg-red-950/80 text-red-300 border border-red-500/30'
              }`}
            >
              Strikes: {consecutiveMismatches} / {maxMismatches}
            </span>
          </div>
        </div>

        {/* Expanded Details & Testing Simulator */}
        {isExpanded && (
          <div className="p-3 bg-paper-card text-xs space-y-2.5 border-t border-paper-line">
            <div className="text-[11px] text-paper-muted flex items-center justify-between">
              <span>Exam Attempt #{quizId}</span>
              <span className="text-emerald-500 font-medium">Locked to Student</span>
            </div>

            {hasViolations && (
              <div className="p-2 bg-coral-500/10 border border-coral-500/20 rounded-lg text-coral-600 dark:text-coral-400 text-[11px] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>
                  Warning: {consecutiveMismatches} failed checks. Exam will auto-terminate at {maxMismatches}!
                </span>
              </div>
            )}

            {/* Test Simulation Controls */}
            <div className="pt-1.5 border-t border-paper-line/50 space-y-1.5">
              <span className="text-[10px] font-semibold text-paper-muted tracking-wide uppercase">
                Integrity Simulator (Testing)
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const f = captureCurrentFrame();
                    onVerifyFrame(f, true, false);
                  }}
                  className="px-2 py-1 text-[11px] font-medium rounded-lg bg-coral-500/10 hover:bg-coral-500/20 text-coral-500 border border-coral-500/30 transition-colors text-left"
                >
                  ⚡ Simulate Mismatch
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const f = captureCurrentFrame();
                    onVerifyFrame(f, false, true);
                  }}
                  className="px-2 py-1 text-[11px] font-medium rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 transition-colors text-left"
                >
                  ⚡ Simulate No Face
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onTriggerCheatingLockout) {
                      onTriggerCheatingLockout();
                    } else {
                      const f = captureCurrentFrame();
                      onVerifyFrame(f, true, false, true);
                    }
                  }}
                  className="col-span-2 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-red-600/15 hover:bg-red-600/25 text-red-600 dark:text-red-400 border border-red-500/30 transition-colors flex items-center justify-center gap-1.5"
                >
                  <UserX className="w-3.5 h-3.5" /> 🚨 Test Impostor Answering (Cheating Notice)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

ProctorMonitorWidget.displayName = 'ProctorMonitorWidget';
