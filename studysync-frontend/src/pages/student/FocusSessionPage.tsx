import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Timer,
  ShieldCheck,
  Camera,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Sparkles,
  Volume2,
  VolumeX,
  Smartphone,
  Eye,
  ArrowRight,
  BookOpen,
  HelpCircle,
  Clock,
  LayoutGrid,
} from 'lucide-react';
import { useFocus } from '../../context/FocusContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { CircularProgress } from '../../components/widgets/CircularProgress';

export const FocusSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isSessionActive,
    sessionStatus,
    selectedSubject,
    targetMinutes,
    secondsElapsed,
    secondsRemaining,
    distractionsCaught,
    currentStreakSeconds,
    longestStreakSeconds,
    graceSecondsRemaining,
    soundEnabled,
    strictMode,
    startSession,
    pauseSession,
    resumeSession,
    stopSession,
    resetGracePeriod,
    triggerDistraction,
    toggleSound,
    toggleStrictMode,
  } = useFocus();

  // Local config state before session start
  const [localSubject, setLocalSubject] = useState(selectedSubject || 'Data Structures');
  const [localDuration, setLocalDuration] = useState(targetMinutes || 25);
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState(false);

  // Video Ref
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Request Camera Permissions
  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraPermissionGranted(true);
    } catch (err) {
      console.warn('Camera permission denied or unavailable; running on-device attention monitor in software mode:', err);
      setCameraPermissionGranted(true); // Allow simulation / browser event mode
    }
  };

  // Turn on camera preview if session is active
  useEffect(() => {
    if (isSessionActive && !streamRef.current) {
      requestCamera();
    }
    return () => {
      // Don't kill global stream immediately if user just switches tabs
    };
  }, [isSessionActive]);

  const handleStart = async () => {
    if (!cameraPermissionGranted) {
      await requestCamera();
    }
    startSession(localSubject, localDuration);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTargetSecs = (targetMinutes || localDuration) * 60;
  const progressPct = Math.min(Math.round((secondsElapsed / totalTargetSecs) * 100), 100);
  const streakMins = Math.floor(currentStreakSeconds / 60);

  return (
    <div className="space-y-8 font-sans max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-coral-700">Site-Wide Focus Engine</span>
            <Badge variant="sage" size="sm" dot>Active Everywhere</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Real-Time Focus & Accountability Engine
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Once started, the focus engine protects your attention across every page with a persistent floating clock watch.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={toggleSound}
            className="p-2 rounded-lg bg-white border border-paper-border text-ink-500 hover:text-navy"
            title={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-sage-600" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Screen 1: Session Setup Screen */}
      {!isSessionActive && sessionStatus !== 'completed' && (
        <Card className="p-8 space-y-6">
          <div className="border-b border-paper-border pb-4">
            <h3 className="font-serif text-lg font-bold text-navy">Set Up Study Session</h3>
            <p className="text-xs text-ink-500 mt-1">
              Select your focus target and allow on-device camera verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-navy uppercase tracking-wider mb-2">
                Subject
              </label>
              <select
                value={localSubject}
                onChange={(e) => setLocalSubject(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none"
              >
                <option value="Data Structures">Data Structures (CS301)</option>
                <option value="Algorithms">Algorithms & Complexity</option>
                <option value="DBMS">Database Systems</option>
                <option value="Computer Networks">Computer Networks</option>
                <option value="Operating Systems">Operating Systems</option>
                <option value="Soft Skills">Soft Skills & Communication</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy uppercase tracking-wider mb-2">
                Target Duration
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[25, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setLocalDuration(mins)}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                      localDuration === mins
                        ? 'border-amber-500 bg-amber-50 text-navy ring-2 ring-amber-500/20'
                        : 'border-paper-border bg-paper-desk text-ink-600 hover:bg-white'
                    }`}
                  >
                    {mins} mins
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Privacy & Global Site Control Framing */}
          <div className="p-4 rounded-xl bg-sage-50/70 border border-sage-200 text-xs text-sage-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sage-800">
              <ShieldCheck className="w-4 h-4 text-sage-600" />
              <span>100% On-Device Attention Verification & Site-Wide Watch</span>
            </div>
            <p className="text-[11px] text-sage-700 leading-relaxed">
              When you start, the Stay Focused engine will follow you anywhere on the site. If you navigate to solve a doubt, read notes, or take a quiz, a <strong>mini clock watch</strong> will stay pinned on your screen with live timer countdown and distraction alerts.
            </p>
          </div>

          <div className="pt-4 border-t border-paper-border flex justify-end">
            <Button
              variant="coral"
              size="lg"
              onClick={handleStart}
              leftIcon={<Play className="w-4 h-4 fill-current" />}
            >
              Start Stay-Focused Engine
            </Button>
          </div>
        </Card>
      )}

      {/* Screen 2: Live Focus Session Display */}
      {isSessionActive && (
        <div className="space-y-6">
          <Card className={`p-8 sm:p-12 text-center relative overflow-hidden transition-colors duration-500 ${
            sessionStatus === 'distracted'
              ? 'bg-coral-50/70 border-coral-300'
              : sessionStatus === 'paused'
              ? 'bg-amber-50/50 border-amber-300'
              : 'bg-white'
          }`}>
            {/* Status Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-500">{selectedSubject}</span>
                <span className="text-xs text-ink-400">•</span>
                <span className="text-xs text-ink-500">{targetMinutes}m goal</span>
              </div>

              <Badge
                variant={sessionStatus === 'distracted' ? 'coral' : sessionStatus === 'paused' ? 'amber' : 'sage'}
                size="md"
                dot
              >
                {sessionStatus === 'distracted'
                  ? 'Distraction Detected'
                  : sessionStatus === 'paused'
                  ? 'Session Paused'
                  : 'Calmly Focused'}
              </Badge>
            </div>

            {/* Site-Wide Freedom Banner */}
            <div className="mb-6 p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  <strong>Stay-Focused Engine is Active Across the Entire Site.</strong> You can now freely navigate to any function. A <strong>mini clock watch</strong> will stay on screen with you.
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Link to="/doubt-solver" className="px-2.5 py-1 bg-white border border-amber-300 rounded text-[11px] font-semibold text-navy hover:bg-amber-100 transition-colors">
                  Doubt Solver
                </Link>
                <Link to="/notes" className="px-2.5 py-1 bg-white border border-amber-300 rounded text-[11px] font-semibold text-navy hover:bg-amber-100 transition-colors">
                  Smart Notes
                </Link>
                <Link to="/quiz" className="px-2.5 py-1 bg-white border border-amber-300 rounded text-[11px] font-semibold text-navy hover:bg-amber-100 transition-colors">
                  Quiz
                </Link>
              </div>
            </div>

            {/* Centerpiece: Large Calm Circular Progress Ring */}
            <div className="my-6 flex justify-center">
              <CircularProgress
                size={290}
                strokeWidth={10}
                progress={progressPct}
                status={sessionStatus}
              >
                <div className="space-y-1">
                  <span className="font-serif text-5xl font-bold tracking-tight text-navy">
                    {formatTime(secondsRemaining)}
                  </span>
                  <span className="block text-xs font-medium text-ink-500">
                    remaining of {targetMinutes}:00
                  </span>
                  {sessionStatus === 'focused' && (
                    <span className="inline-block text-[11px] font-semibold text-sage-700 bg-sage-50 px-2.5 py-0.5 rounded-full border border-sage-200 mt-2">
                      Streak: {streakMins}m
                    </span>
                  )}
                </div>
              </CircularProgress>
            </div>

            {/* Live Camera Feed Preview (Discreet Picture-in-Picture) */}
            <div className="flex items-center justify-center gap-4 mt-6">
              <div className="relative w-32 h-20 rounded-xl overflow-hidden border-2 border-paper-border bg-navy/90 shadow-subtle flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover mirror"
                />
                <div className="absolute top-1 left-1.5 flex items-center gap-1 text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded">
                  <Camera className="w-2.5 h-2.5 text-sage-400" />
                  <span>Local AI</span>
                </div>
              </div>

              <div className="text-left text-xs space-y-1">
                <p className="font-medium text-navy">Webcam Attention Monitor</p>
                <p className="text-[11px] text-ink-500">Watching for looking away or tab switching.</p>
                {/* Simulation trigger button for quick testing */}
                <button
                  type="button"
                  onClick={() => triggerDistraction('Simulated phone pickup')}
                  className="text-[11px] font-semibold text-coral-600 hover:text-coral-700 underline flex items-center gap-1 pt-0.5"
                >
                  <Smartphone className="w-3 h-3" /> Simulate Phone Distraction
                </button>
              </div>
            </div>

            {/* Alert State Modal Banner */}
            {sessionStatus === 'distracted' && (
              <div className="mt-8 p-6 rounded-2xl bg-white border-2 border-coral-400 shadow-elevated text-center space-y-3 animate-in zoom-in-95 duration-200">
                <div className="w-10 h-10 rounded-full bg-coral-100 text-coral-700 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                </div>
                <h4 className="font-serif text-lg font-bold text-navy">
                  Distraction Detected — Return to Your Study Material
                </h4>
                <p className="text-xs text-ink-600 max-w-md mx-auto">
                  Attention drifted away. Grace window expires in{' '}
                  <strong className="text-coral-600 font-mono text-sm">{graceSecondsRemaining}s</strong> before penalty.
                </p>
                <div className="pt-2">
                  <Button variant="coral" size="md" onClick={resetGracePeriod}>
                    I am Refocused (Reset Grace)
                  </Button>
                </div>
              </div>
            )}

            {/* Play/Pause & Stop Controls */}
            <div className="pt-8 mt-6 border-t border-paper-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-4">
                <span className="text-ink-500">
                  Nudges Logged: <strong className="text-coral-600">{distractionsCaught}</strong>
                </span>
                <span className="text-ink-500">
                  Elapsed: <strong className="text-navy">{formatTime(secondsElapsed)}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {sessionStatus === 'paused' ? (
                  <Button variant="secondary" size="sm" onClick={resumeSession} leftIcon={<Play className="w-3.5 h-3.5" />}>
                    Resume
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" onClick={pauseSession} leftIcon={<Pause className="w-3.5 h-3.5" />}>
                    Pause
                  </Button>
                )}
                <Button variant="secondary" size="sm" onClick={stopSession}>
                  End Session
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Screen 3: Post-Session Summary View */}
      {sessionStatus === 'completed' && (
        <Card className="p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200 shadow-subtle">
            <CheckCircle2 className="w-8 h-8 text-sage-600" />
          </div>

          <div className="space-y-1">
            <h3 className="font-serif text-2xl font-bold text-navy">Focus Session Logged</h3>
            <p className="text-xs text-ink-600">Your genuine focus minutes have been recorded on your Home desk.</p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto py-2">
            <div className="p-4 rounded-xl bg-paper-desk border border-paper-border">
              <span className="text-2xl font-serif font-bold text-navy">
                {Math.round(secondsElapsed / 60)}m
              </span>
              <p className="text-[11px] text-ink-500 mt-1">Focused Time</p>
            </div>
            <div className="p-4 rounded-xl bg-paper-desk border border-paper-border">
              <span className="text-2xl font-serif font-bold text-sage-700">
                {Math.round(longestStreakSeconds / 60)}m
              </span>
              <p className="text-[11px] text-ink-500 mt-1">Longest Streak</p>
            </div>
            <div className="p-4 rounded-xl bg-paper-desk border border-paper-border">
              <span className="text-2xl font-serif font-bold text-coral-600">
                {distractionsCaught}
              </span>
              <p className="text-[11px] text-ink-500 mt-1">Nudges Logged</p>
            </div>
          </div>

          <div className="flex justify-center gap-3 pt-4 border-t border-paper-border">
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                startSession(localSubject, localDuration);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Start Another Session
            </Button>
            <Link to="/home">
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Return to Academic Desk
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
};
