import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { FocusSessionLog } from '../types';

export interface FocusContextType {
  // History & Statistics
  sessions: FocusSessionLog[];
  weeklyFocusMinutes: number;
  studyDaysThisWeek: number;
  totalDistractionsCaught: number;
  longestStreakMinutes: number;
  logSession: (session: Omit<FocusSessionLog, 'id' | 'timestamp'>) => void;

  // Active Global Focus Session State
  isSessionActive: boolean;
  sessionStatus: 'focused' | 'distracted' | 'paused' | 'completed';
  selectedSubject: string;
  targetMinutes: number;
  secondsElapsed: number;
  secondsRemaining: number;
  distractionsCaught: number;
  currentStreakSeconds: number;
  longestStreakSeconds: number;
  graceSecondsRemaining: number;
  soundEnabled: boolean;
  strictMode: boolean;

  // Session Controls
  startSession: (subject: string, minutes: number) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  stopSession: () => void;
  resetGracePeriod: () => void;
  triggerDistraction: (reason?: string) => void;
  resolveDistraction: () => void;
  toggleSound: () => void;
  toggleStrictMode: () => void;
}

const FocusContext = createContext<FocusContextType | undefined>(undefined);

const INITIAL_SESSIONS: FocusSessionLog[] = [
  {
    id: 's1',
    subject: 'Data Structures',
    targetMinutes: 25,
    focusedMinutes: 25,
    distractionsCaught: 1,
    longestStreakMinutes: 24,
    timestamp: new Date(Date.now() - 3600000 * 20).toISOString(),
    status: 'completed',
  },
  {
    id: 's2',
    subject: 'Algorithms',
    targetMinutes: 45,
    focusedMinutes: 42,
    distractionsCaught: 2,
    longestStreakMinutes: 28,
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
    status: 'completed',
  },
  {
    id: 's3',
    subject: 'DBMS',
    targetMinutes: 30,
    focusedMinutes: 30,
    distractionsCaught: 0,
    longestStreakMinutes: 30,
    timestamp: new Date(Date.now() - 3600000 * 72).toISOString(),
    status: 'completed',
  },
];

export const FocusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessions, setSessions] = useState<FocusSessionLog[]>(() => {
    const saved = localStorage.getItem('studysync_focus_sessions');
    return saved ? JSON.parse(saved) : INITIAL_SESSIONS;
  });

  // Active Global Focus Session state
  const [isSessionActive, setIsSessionActive] = useState<boolean>(() => {
    return localStorage.getItem('studysync_active_focus') === 'true';
  });
  const [sessionStatus, setSessionStatus] = useState<'focused' | 'distracted' | 'paused' | 'completed'>('focused');
  const [selectedSubject, setSelectedSubject] = useState<string>(() => {
    return localStorage.getItem('studysync_focus_subject') || 'Data Structures';
  });
  const [targetMinutes, setTargetMinutes] = useState<number>(() => {
    const val = localStorage.getItem('studysync_focus_target');
    return val ? parseInt(val, 10) : 25;
  });
  const [secondsElapsed, setSecondsElapsed] = useState<number>(() => {
    const val = localStorage.getItem('studysync_focus_elapsed');
    return val ? parseInt(val, 10) : 0;
  });
  const [distractionsCaught, setDistractionsCaught] = useState<number>(0);
  const [currentStreakSeconds, setCurrentStreakSeconds] = useState<number>(0);
  const [longestStreakSeconds, setLongestStreakSeconds] = useState<number>(0);
  const [graceSecondsRemaining, setGraceSecondsRemaining] = useState<number>(15);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [strictMode, setStrictMode] = useState<boolean>(true);

  // Audio Beep generator using Web Audio API (100% offline, zero network assets)
  const playChime = useCallback((type: 'alert' | 'resume' | 'success') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'alert') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'resume') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.25);
      } else {
        // Success chord
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch {
      // Audio context might be restricted before first gesture
    }
  }, [soundEnabled]);

  // Persist sessions
  useEffect(() => {
    localStorage.setItem('studysync_focus_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Persist session state
  useEffect(() => {
    localStorage.setItem('studysync_active_focus', isSessionActive ? 'true' : 'false');
    localStorage.setItem('studysync_focus_subject', selectedSubject);
    localStorage.setItem('studysync_focus_target', targetMinutes.toString());
    localStorage.setItem('studysync_focus_elapsed', secondsElapsed.toString());
  }, [isSessionActive, selectedSubject, targetMinutes, secondsElapsed]);

  const logSession = useCallback((sessionData: Omit<FocusSessionLog, 'id' | 'timestamp'>) => {
    const newSession: FocusSessionLog = {
      ...sessionData,
      id: `session_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setSessions((prev) => [newSession, ...prev]);
  }, []);

  const completeSession = useCallback(() => {
    setIsSessionActive(false);
    setSessionStatus('completed');
    playChime('success');

    const focusedMins = Math.max(1, Math.round(secondsElapsed / 60));
    logSession({
      subject: selectedSubject,
      targetMinutes,
      focusedMinutes: focusedMins,
      distractionsCaught,
      longestStreakMinutes: Math.max(1, Math.round(longestStreakSeconds / 60)),
      status: 'completed',
    });
  }, [secondsElapsed, selectedSubject, targetMinutes, distractionsCaught, longestStreakSeconds, logSession, playChime]);

  // Main 1-second timer tick across the entire website
  useEffect(() => {
    let interval: any = null;
    if (isSessionActive && sessionStatus === 'focused') {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => {
          const next = prev + 1;
          if (next >= targetMinutes * 60) {
            completeSession();
            return next;
          }
          return next;
        });

        setCurrentStreakSeconds((prev) => {
          const next = prev + 1;
          setLongestStreakSeconds((l) => (next > l ? next : l));
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSessionActive, sessionStatus, targetMinutes, completeSession]);

  // Grace countdown tick when distracted
  useEffect(() => {
    let graceInterval: any = null;
    if (isSessionActive && sessionStatus === 'distracted') {
      graceInterval = setInterval(() => {
        setGraceSecondsRemaining((prev) => {
          if (prev <= 1) {
            // Grace expired: reset current streak and penalty
            setCurrentStreakSeconds(0);
            setSecondsElapsed((e) => Math.max(0, e - 30)); // 30s penalty
            setGraceSecondsRemaining(15);
            playChime('alert');
            return 15;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(graceInterval);
  }, [isSessionActive, sessionStatus, playChime]);

  // Site-wide tab visibility change: detects if student navigates to other browser tabs or minimizes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isSessionActive && sessionStatus === 'focused' && strictMode) {
        setDistractionsCaught((d) => d + 1);
        setSessionStatus('distracted');
        setGraceSecondsRemaining(15);
        playChime('alert');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isSessionActive, sessionStatus, strictMode, playChime]);

  // Control Actions
  const startSession = (subject: string, minutes: number) => {
    setSelectedSubject(subject);
    setTargetMinutes(minutes);
    setSecondsElapsed(0);
    setCurrentStreakSeconds(0);
    setLongestStreakSeconds(0);
    setDistractionsCaught(0);
    setGraceSecondsRemaining(15);
    setSessionStatus('focused');
    setIsSessionActive(true);
    playChime('resume');
  };

  const pauseSession = () => {
    setSessionStatus('paused');
  };

  const resumeSession = () => {
    setSessionStatus('focused');
    playChime('resume');
  };

  const stopSession = () => {
    if (secondsElapsed > 120) {
      logSession({
        subject: selectedSubject,
        targetMinutes,
        focusedMinutes: Math.round(secondsElapsed / 60),
        distractionsCaught,
        longestStreakMinutes: Math.round(longestStreakSeconds / 60),
        status: 'reset',
      });
    }
    setIsSessionActive(false);
    setSessionStatus('completed');
  };

  const resetGracePeriod = () => {
    setSessionStatus('focused');
    setGraceSecondsRemaining(15);
    playChime('resume');
  };

  const triggerDistraction = (reason?: string) => {
    if (sessionStatus !== 'distracted') {
      setDistractionsCaught((d) => d + 1);
      setSessionStatus('distracted');
      setGraceSecondsRemaining(15);
      playChime('alert');
    }
  };

  const resolveDistraction = () => {
    setSessionStatus('focused');
    setGraceSecondsRemaining(15);
    playChime('resume');
  };

  const toggleSound = () => setSoundEnabled((prev) => !prev);
  const toggleStrictMode = () => setStrictMode((prev) => !prev);

  const secondsRemaining = Math.max(0, targetMinutes * 60 - secondsElapsed);
  const weeklyFocusMinutes = sessions.reduce((acc, s) => acc + s.focusedMinutes, 0);
  const totalDistractionsCaught = sessions.reduce((acc, s) => acc + s.distractionsCaught, 0);
  const longestStreakMinutes = Math.max(...sessions.map((s) => s.longestStreakMinutes), 0);
  const studyDaysThisWeek = Math.min(new Set(sessions.map((s) => new Date(s.timestamp).toDateString())).size, 7);

  return (
    <FocusContext.Provider
      value={{
        sessions,
        weeklyFocusMinutes,
        studyDaysThisWeek,
        totalDistractionsCaught,
        longestStreakMinutes,
        logSession,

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
        resolveDistraction,
        toggleSound,
        toggleStrictMode,
      }}
    >
      {children}
    </FocusContext.Provider>
  );
};

export const useFocus = () => {
  const context = useContext(FocusContext);
  if (!context) {
    throw new Error('useFocus must be used within a FocusProvider');
  }
  return context;
};
