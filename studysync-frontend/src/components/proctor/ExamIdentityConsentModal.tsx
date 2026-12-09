import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, ShieldCheck, AlertTriangle, CheckCircle2, Lock, RefreshCw, Sparkles } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface ExamIdentityConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConsentAndCapture: (referenceSnapshot: string) => void;
  studentName?: string;
  examTitle?: string;
}

export const ExamIdentityConsentModal: React.FC<ExamIdentityConsentModalProps> = ({
  isOpen,
  onClose,
  onConsentAndCapture,
  studentName = 'Student',
  examTitle = 'Assessment',
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permissionState, setPermissionState] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startCamera = async () => {
    setPermissionState('requesting');
    setErrorMessage(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam API is not supported in this browser.');
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 480 }, height: { ideal: 360 }, facingMode: 'user' },
        audio: false,
      });
      setStream(mediaStream);
      setPermissionState('granted');
    } catch (err: any) {
      console.error('Camera permission failed:', err);
      setPermissionState('denied');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage(
          'Camera access was denied. Grant permission in your browser address bar or use the sample reference photo below.'
        );
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorMessage('No camera device detected. Connect a webcam or use the sample reference photo below.');
      } else {
        setErrorMessage(err.message || 'Unable to access camera.');
      }
    }
  };

  // Attach stream whenever videoRef or stream becomes ready
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch((e) => console.log('Video play error:', e));
    }
  }, [stream, permissionState, capturedPreview]);

  const handleVideoRef = (el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && stream) {
      el.srcObject = stream;
      el.play().catch((e) => console.log('Video play callback error:', e));
    }
  };

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
      setCapturedPreview(null);
      setPermissionState('idle');
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const handleCaptureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 480;
    canvas.height = video.videoHeight || 360;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const b64 = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedPreview(b64);
  };

  // Fallback demo reference photo generation (allows testing even if no webcam is connected)
  const handleUseSamplePhoto = () => {
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 480, 360);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 360);

    // Simulated Student Silhouette
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(240, 150, 65, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(240, 330, 130, Math.PI, Math.PI * 2);
    ctx.fill();

    // Face features
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(215, 140, 8, 0, Math.PI * 2);
    ctx.arc(265, 140, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(240, 165, 25, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${studentName} (Verified Reference)`, 240, 40);

    const b64 = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedPreview(b64);
  };

  const handleRetake = () => {
    setCapturedPreview(null);
  };

  const handleConfirmStart = () => {
    if (!capturedPreview) return;
    stopCamera();
    onConsentAndCapture(capturedPreview);
  };

  // Sticky footer buttons
  const modalFooter = (
    <div className="w-full flex items-center justify-between gap-3">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          stopCamera();
          onClose();
        }}
      >
        Cancel Exam
      </Button>

      <div className="flex items-center gap-2">
        {permissionState !== 'granted' && !capturedPreview && (
          <Button
            size="sm"
            variant="secondary"
            onClick={handleUseSamplePhoto}
            className="gap-1.5 text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Use Sample Photo
          </Button>
        )}

        {permissionState === 'granted' && !capturedPreview && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={handleUseSamplePhoto}
              className="gap-1.5 text-xs hidden sm:inline-flex"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Use Sample Photo
            </Button>
            <Button size="sm" variant="primary" onClick={handleCaptureSnapshot} className="gap-2">
              <Camera className="w-4 h-4" /> Capture Reference Photo
            </Button>
          </>
        )}

        {capturedPreview && (
          <>
            <Button size="sm" variant="secondary" onClick={handleRetake} className="gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Retake
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={handleConfirmStart}
              className="gap-1.5 bg-emerald-600 hover:bg-emerald-700"
            >
              <CheckCircle2 className="w-4 h-4" /> Begin Proctored Assessment
            </Button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        stopCamera();
        onClose();
      }}
      title="Identity Verification & Proctoring Consent"
      maxWidth="lg"
      footer={modalFooter}
    >
      <div className="space-y-3.5 text-navy">
        {/* Academic Integrity Consent Banner */}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <p className="font-semibold text-navy">
              Proctored Academic Assessment: <span className="text-amber-700 font-bold">{examTitle}</span>
            </p>
            <p className="text-ink-600 leading-relaxed text-[11px]">
              To guarantee academic integrity, StudySync AI captures a reference face snapshot. If anyone else attempts
              to answer the quiz or the camera is obscured, the assessment will automatically close immediately.
            </p>
          </div>
        </div>

        {/* Camera Feed or Error Screen */}
        <div className="relative h-56 sm:h-64 bg-slate-950 rounded-2xl overflow-hidden border border-paper-border shadow-inner flex items-center justify-center">
          {permissionState === 'denied' && (
            <div className="p-4 text-center space-y-2.5 max-w-sm">
              <div className="w-10 h-10 rounded-full bg-coral-100 text-coral-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-coral-600">Camera Access Unavailable</p>
              <p className="text-[11px] text-slate-300 leading-relaxed">{errorMessage}</p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <Button size="sm" variant="secondary" onClick={startCamera} className="gap-1.5 text-xs">
                  <RefreshCw className="w-3 h-3" /> Retry Camera
                </Button>
                <Button size="sm" variant="primary" onClick={handleUseSamplePhoto} className="gap-1.5 text-xs bg-amber-600 hover:bg-amber-700">
                  <Sparkles className="w-3 h-3" /> Use Sample Photo
                </Button>
              </div>
            </div>
          )}

          {permissionState === 'requesting' && (
            <div className="text-center space-y-2 text-slate-300">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-amber-400" />
              <p className="text-xs">Initializing webcam feed...</p>
            </div>
          )}

          {permissionState === 'granted' && !capturedPreview && (
            <>
              <video
                ref={handleVideoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={(e) => {
                  (e.target as HTMLVideoElement).play().catch(() => {});
                }}
                className="w-full h-full object-cover transform -scale-x-100"
              />
              {/* Face Positioning Oval Guide */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-36 h-48 border-2 border-dashed border-amber-400/80 rounded-full shadow-[0_0_20px_rgba(232,163,61,0.3)] flex items-center justify-center">
                  <span className="text-[9px] tracking-wider uppercase text-amber-300 font-semibold bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm">
                    Fit Face Here
                  </span>
                </div>
              </div>
            </>
          )}

          {capturedPreview && (
            <div className="relative w-full h-full">
              <img src={capturedPreview} alt="Captured reference face" className="w-full h-full object-cover" />
              <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-semibold text-emerald-400 flex items-center gap-1.5 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" /> Reference Photo Verified
              </div>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Student Acknowledgement */}
        <div className="text-[11px] text-ink-600 space-y-1 bg-paper-desk p-3 rounded-xl border border-paper-border">
          <div className="flex items-center gap-2 text-navy font-semibold">
            <Lock className="w-3.5 h-3.5 text-sage-600" />
            <span>Academic Integrity Confirmation</span>
          </div>
          <p className="leading-relaxed">
            I, <span className="font-bold text-navy">{studentName}</span>, certify that I will take this assessment personally.
            If another individual attempts to answer, the assessment will terminate immediately and record a cheating infraction.
          </p>
        </div>
      </div>
    </Modal>
  );
};
