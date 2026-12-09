import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  UploadCloud,
  HelpCircle,
  FileText,
  CheckSquare,
  Timer,
  FileEdit,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const MobileNav: React.FC = () => {
  const { user } = useAuth();
  const isTeacher = user?.role === 'TEACHER';

  const studentActions = [
    { to: '/home', label: 'Home', icon: BookOpen },
    { to: '/upload', label: 'Upload', icon: UploadCloud },
    { to: '/doubt-solver', label: 'Doubts', icon: HelpCircle },
    { to: '/notes', label: 'Notes', icon: FileText },
    { to: '/quiz', label: 'Quiz', icon: CheckSquare },
    { to: '/focus-session', label: 'Focus', icon: Timer },
  ];

  const teacherActions = [
    { to: '/home', label: 'Home', icon: BookOpen },
    { to: '/upload', label: 'Syllabus', icon: UploadCloud },
    { to: '/exam-trends', label: 'Trends', icon: TrendingUp },
    { to: '/question-paper', label: 'Papers', icon: FileEdit },
    { to: '/review', label: 'Review', icon: CheckCircle2 },
  ];

  const actions = isTeacher ? teacherActions : studentActions;

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-paper-border py-1 px-2 flex items-center justify-around shadow-elevated">
      {actions.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors
              ${isActive ? 'text-amber-600 font-semibold' : 'text-ink-500 hover:text-navy'}
            `}
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
