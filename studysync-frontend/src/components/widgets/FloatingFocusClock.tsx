import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFocus } from '../../context/FocusContext';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const FloatingFocusClock: React.FC = () => {
  const location = useLocation();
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
    graceSecondsRemaining,
    soundEnabled,
    pauseSession,
    resumeSession,
    stopSession,
    resetGracePeriod,
    toggleSound,
  } = useFocus();

  const [isMinimized, setIsMinimized] = useState(false);

  // If no session active OR we are already on the full focus page, don't show the floating widget
  if (!isSessionActive || location.pathname === '/focus-session') {
    return null;
  }

  // Format MM:SS
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTargetSec = targetMinutes * 60;
  const progressPct = Math.min(100, Math.max(0, (secondsElapsed / totalTargetSec) * 100));
  const streakMins = Math.floor(currentStreakSeconds / 60);

  const isDistracted = sessionStatus === 'distracted';
  const isPaused = sessionStatus === 'paused';

  // SVG Circular math
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  // Ring colors
  let ringColor = '#5C8374'; // Sage
  let ringBg = '#E2EBE6';
  let badgeText = 'Focused';

  if (isDistracted) {
    ringColor = '#E4626F'; // Coral
    ringBg = '#FCEAEB';
    badgeText = 'Distracted';
  } else if (isPaused) {
    ringColor = '#E8A33D'; // Amber
    ringBg = '#FDF6EC';
    badgeText = 'Paused';
  }

  // If ultra-minimized to floating pill
  if (isMinimized) {
    return (
      <div
        onClick={() => setIsMinimized(false)}
        className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-3 py-2 rounded-full shadow-elevated cursor-pointer transition-all duration-300 select-none ${
          isDistracted
            ? 'bg-coral-600 text-white animate-bounce'
            : isPaused
            ? 'bg-amber-600 text-navy'
            : 'bg-navy text-paper hover:bg-navy-800'
        }`}
        title="Click to expand Stay Focused Watch"
      >
        <div className={`w-2.5 h-2.5 rounded-full ${isDistracted ? 'bg-white animate-ping' : 'bg-sage-400'}`} />
        <span className="font-mono text-xs font-bold tracking-tight">
          {formatTime(secondsRemaining)}
        </span>
        <span className="text-[10px] opacity-85 truncate max-w-[80px]">
          {selectedSubject}
        </span>
        <Maximize2 className="w-3 h-3 opacity-70 ml-0.5" />
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans animate-in fade-in slide-in-from-bottom-3 duration-300">
      <div
        className={`w-80 rounded-2xl shadow-elevated border transition-all duration-200 backdrop-blur-md overflow-hidden ${
          isDistracted
            ? 'bg-white/95 border-coral-500 ring-4 ring-coral-200'
            : isPaused
            ? 'bg-white/95 border-amber-400 ring-2 ring-amber-100'
            : 'bg-white/95 border-paper-border hover:border-amber-400/50'
        }`}
      >
        {/* Top Header Row */}
        <div
          className={`px-3.5 py-2 flex items-center justify-between border-b text-xs ${
            isDistracted
              ? 'bg-coral-50 border-coral-200 text-coral-900'
              : 'bg-paper-desk border-paper-border text-navy'
          }`}
        >
          <div className="flex items-center gap-1.5 font-medium truncate">
            <span
              className={`w-2 h-2 rounded-full ${
                isDistracted
                  ? 'bg-coral-600 animate-ping'
                  : isPaused
                  ? 'bg-amber-500'
                  : 'bg-sage-600'
              }`}
            />
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Stay Focused Clock
            </span>
            <span className="text-ink-400">•</span>
            <span className="text-[11px] text-ink-600 truncate max-w-[110px]">
              {selectedSubject}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleSound}
              className="p-1 rounded text-ink-400 hover:text-navy hover:bg-paper transition-colors"
              title={soundEnabled ? 'Mute Chimes' : 'Unmute Chimes'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 rounded text-ink-400 hover:text-navy hover:bg-paper transition-colors"
              title="Minimize to Pill"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/focus-session')}
              className="p-1 rounded text-ink-400 hover:text-navy hover:bg-paper transition-colors"
              title="Expand to Full Focus Desk"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Distraction Alert Banner if Active */}
        {isDistracted && (
          <div className="p-3 bg-coral-500 text-white flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 animate-bounce flex-shrink-0" />
              <div>
                <div className="font-bold text-[11px]">Distraction Detected!</div>
                <div className="text-[10px] text-coral-100">
                  Grace penalty in: <span className="font-mono font-bold text-white text-xs">{graceSecondsRemaining}s</span>
                </div>
              </div>
            </div>
            <button
              onClick={resetGracePeriod}
              className="px-2.5 py-1 bg-white text-coral-700 hover:bg-coral-50 rounded-lg text-[11px] font-bold shadow-sm transition-colors flex-shrink-0"
            >
              I'm Back (Reset)
            </button>
          </div>
        )}

        {/* Main Clock Face & Controls */}
        <div className="p-3.5 flex items-center gap-4">
          {/* Circular SVG Mini Clock Dial */}
          <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
            <svg className="w-16 h-16 -rotate-90 transform" viewBox="0 0 64 64">
              {/* Background Track */}
              <circle
                cx="32"
                cy="32"
                r={radius}
                stroke={ringBg}
                strokeWidth="5"
                fill="none"
              />
              {/* Animated Progress Ring */}
              <circle
                cx="32"
                cy="32"
                r={radius}
                stroke={ringColor}
                strokeWidth="5"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-500 ease-out"
              />
            </svg>
            {/* Center Play/Pause state or small icon */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold text-ink-500 leading-none">
                {Math.round(progressPct)}%
              </span>
            </div>
          </div>

          {/* Clock Text & Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-2xl font-bold text-navy tracking-tight">
                {formatTime(secondsRemaining)}
              </span>
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                  isDistracted
                    ? 'bg-coral-100 text-coral-700'
                    : isPaused
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-sage-100 text-sage-800'
                }`}
              >
                {badgeText}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-1 text-[11px] text-ink-500">
              <span className="flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-500" />
                <span>{streakMins}m streak</span>
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-sage-600" />
                <span>{distractionsCaught} alerts</span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls Bar */}
        <div className="px-3.5 py-2.5 bg-paper-desk/60 border-t border-paper-border flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            {isPaused ? (
              <button
                onClick={resumeSession}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-navy font-semibold rounded-lg flex items-center gap-1.5 transition-colors shadow-subtle"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Resume</span>
              </button>
            ) : (
              <button
                onClick={pauseSession}
                className="px-3 py-1 bg-white hover:bg-paper-border text-navy font-semibold border border-paper-border rounded-lg flex items-center gap-1.5 transition-colors shadow-subtle"
              >
                <Pause className="w-3 h-3" />
                <span>Pause</span>
              </button>
            )}

            <button
              onClick={stopSession}
              className="px-2.5 py-1 text-coral-700 hover:bg-coral-50 rounded-lg font-medium transition-colors"
              title="Stop Focus Session"
            >
              End Session
            </button>
          </div>

          <button
            onClick={() => navigate('/focus-session')}
            className="text-[11px] font-semibold text-navy hover:text-amber-700 transition-colors flex items-center gap-1"
          >
            <span>Full Desk</span>
            <Maximize2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
