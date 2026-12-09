import React from 'react';
import { ShieldAlert, Lock, AlertTriangle, ArrowRight, Home, HelpCircle } from 'lucide-react';
import { Button } from '../common/Button';
import { useNavigate } from 'react-router-dom';

interface ProctorLockoutScreenProps {
  quizId: number;
  reason: string;
  flaggedAt?: string;
  studentName?: string;
}

export const ProctorLockoutScreen: React.FC<ProctorLockoutScreenProps> = ({
  quizId,
  reason,
  flaggedAt,
  studentName = 'Student',
}) => {
  const navigate = useNavigate();
  const timeFormatted = flaggedAt ? new Date(flaggedAt).toLocaleTimeString() : new Date().toLocaleTimeString();

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border-2 border-coral-500 max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center animate-in fade-in zoom-in-95 duration-200">
        {/* Shield Icon */}
        <div className="w-20 h-20 rounded-full bg-coral-500/10 border-2 border-coral-500/30 text-coral-600 dark:text-coral-400 flex items-center justify-center mx-auto shadow-[0_0_35px_rgba(228,98,111,0.35)]">
          <ShieldAlert className="w-10 h-10 animate-pulse" />
        </div>

        {/* Title */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-coral-500/15 text-coral-600 dark:text-coral-400 text-xs font-bold uppercase tracking-wider border border-coral-500/30">
            <Lock className="w-3.5 h-3.5" /> Notice: Cheating in the assessment
          </div>
          <h2 className="font-serif text-2xl font-bold text-navy dark:text-slate-100">
            Cheating in the Assessment
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-slate-300 leading-relaxed font-medium">
            The quiz window has been automatically closed and your session has been terminated because an unauthorized person attempted to answer questions.
          </p>
        </div>

        {/* Flag Details Card */}
        <div className="bg-paper-desk dark:bg-slate-800/80 border border-paper-border dark:border-slate-700 rounded-2xl p-4 text-left space-y-2.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-paper-border dark:border-slate-700">
            <span className="text-ink-500 dark:text-slate-400">Attempt Reference:</span>
            <span className="font-mono font-bold text-navy dark:text-slate-100">QUIZ-ID #{quizId}</span>
          </div>
          <div className="flex items-center justify-between pb-2 border-b border-paper-border dark:border-slate-700">
            <span className="text-ink-500 dark:text-slate-400">Registered Student:</span>
            <span className="font-medium text-navy dark:text-slate-100">{studentName}</span>
          </div>
          <div className="flex items-center justify-between pb-2 border-b border-paper-border dark:border-slate-700">
            <span className="text-ink-500 dark:text-slate-400">Timestamp:</span>
            <span className="font-mono text-navy dark:text-slate-100">{timeFormatted}</span>
          </div>
          <div className="space-y-1 pt-1">
            <span className="flex items-center gap-1.5 font-bold text-coral-600 dark:text-coral-400">
              <AlertTriangle className="w-3.5 h-3.5" /> Disciplinary Notice:
            </span>
            <p className="p-2.5 rounded-xl bg-coral-500/10 dark:bg-coral-500/20 text-coral-800 dark:text-coral-200 font-semibold leading-relaxed border border-coral-500/30">
              {reason || 'Cheating in the assessment: Unauthorized person attempted to answer quiz questions instead of registered student.'}
            </p>
          </div>
        </div>

        {/* Notice to Student */}
        <p className="text-xs text-ink-500 dark:text-slate-400 leading-relaxed">
          In accordance with strict academic integrity rules, this quiz window has been permanently locked.
          All inputs are disabled and this violation has been submitted to your course instructor.
        </p>

        {/* Action Button */}
        <div className="pt-2 flex justify-center gap-3">
          <Button
            variant="primary"
            onClick={() => navigate('/home')}
            className="gap-2 px-6 bg-coral-600 hover:bg-coral-700 text-white font-semibold"
          >
            <Home className="w-4 h-4" /> Close Assessment & Exit
          </Button>
        </div>
      </div>
    </div>
  );
};
