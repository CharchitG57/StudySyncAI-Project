import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  UploadCloud,
  Database,
  HelpCircle,
  FileText,
  CheckSquare,
  BarChart3,
  Timer,
  TrendingUp,
  FileEdit,
  Layers,
  Network,
  CheckCircle2,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { OfflinePill } from '../common/OfflinePill';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

interface NavLinkItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  alert?: boolean;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed }) => {
  const { user, switchRole, logout } = useAuth();
  const navigate = useNavigate();
  const isTeacher = user?.role === 'TEACHER';

  const studentLinks: NavLinkItem[] = [
    { to: '/home', label: 'Dashboard', icon: BookOpen },
    { to: '/upload', label: 'Document Upload', icon: UploadCloud },
    { to: '/index-status', label: 'Vector Index', icon: Database },
    { to: '/doubt-solver', label: 'Doubt Solver', icon: HelpCircle },
    { to: '/notes', label: 'Smart Notes', icon: FileText },
    { to: '/quiz', label: 'Adaptive Quiz', icon: CheckSquare },
    { to: '/gaps', label: 'Knowledge Gaps', icon: BarChart3 },
    { to: '/focus-session', label: 'Focus Engine', icon: Timer, alert: true },
  ];

  const teacherLinks: NavLinkItem[] = [
    { to: '/home', label: 'Instructor Home', icon: BookOpen },
    { to: '/upload', label: 'Syllabus & Docs', icon: UploadCloud },
    { to: '/exam-trends', label: 'Exam Trends', icon: TrendingUp },
    { to: '/question-paper', label: 'Question Paper AI', icon: FileEdit },
    { to: '/bloom-classification', label: "Bloom's Taxonomy", icon: Layers },
    { to: '/co-mapping', label: 'CO Mapping', icon: Network },
    { to: '/review', label: 'Review & Export', icon: CheckCircle2, badge: 'HITL' },
    { to: '/index-status', label: 'Vector Storage', icon: Database },
  ];

  const currentLinks: NavLinkItem[] = isTeacher ? teacherLinks : studentLinks;


  const handleRoleToggle = () => {
    const newRole = isTeacher ? 'STUDENT' : 'TEACHER';
    switchRole(newRole);
    navigate('/home');
  };

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-30 flex flex-col bg-navy text-paper-desk border-r border-navy-light
        transition-all duration-200 ease-in-out
        ${isCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-navy-light/60">
        <NavLink to="/home" className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-navy-dark flex items-center justify-center font-bold font-serif text-lg shadow-sm flex-shrink-0">
            S
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-serif font-bold text-base tracking-tight text-paper">StudySync AI</span>
              <span className="text-[10px] text-amber-400 font-sans tracking-wide uppercase font-semibold">Offline Academic</span>
            </div>
          )}
        </NavLink>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex p-1.5 rounded-lg text-ink-400 hover:text-paper hover:bg-navy-light transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Role Indicator & Quick Switcher */}
      <div className="p-3 border-b border-navy-light/40">
        <div
          onClick={handleRoleToggle}
          className={`
            group cursor-pointer rounded-lg p-2 transition-all duration-150
            ${isTeacher ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-sage-500/10 border border-sage-500/30'}
            hover:bg-navy-light flex items-center gap-2.5
          `}
          title="Click to switch role (Student <-> Instructor)"
        >
          <div className={`p-1.5 rounded-md ${isTeacher ? 'bg-amber-500 text-navy' : 'bg-sage-500 text-white'}`}>
            {isTeacher ? <GraduationCap className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-paper truncate">
                  {isTeacher ? 'Instructor Mode' : 'Student Mode'}
                </span>
                <span className="text-[10px] text-ink-400 group-hover:text-amber-400 underline">
                  Switch
                </span>
              </div>
              <p className="text-[11px] text-ink-400 truncate">
                {isTeacher ? 'Course & Exam Tools' : 'Adaptive Study Tools'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {!isCollapsed && (
          <div className="px-3 pb-2 text-[10px] font-semibold text-ink-500 uppercase tracking-wider">
            {isTeacher ? 'Curriculum & Assessment' : 'Study Modules'}
          </div>
        )}

        {currentLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                ${
                  isActive
                    ? 'bg-amber-500 text-navy font-semibold shadow-sm'
                    : 'text-ink-300 hover:text-paper hover:bg-navy-light/80'
                }
              `}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="truncate flex-1">{item.label}</span>
              )}
              {!isCollapsed && item.alert && (
                <span className="w-2 h-2 rounded-full bg-coral-500 animate-pulse" />
              )}
              {!isCollapsed && item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Offline Status Badge */}
      {!isCollapsed && (
        <div className="p-3 mx-2.5 mb-2 rounded-xl bg-navy-light/60 border border-navy-light">
          <OfflinePill showDetails={true} className="w-full justify-center" />
        </div>
      )}

      {/* User Footer */}
      <div className="p-3 border-t border-navy-light/60 flex items-center justify-between">
        <NavLink
          to="/settings"
          className="flex items-center gap-2.5 overflow-hidden hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 rounded-full bg-paper-desk text-navy flex items-center justify-center font-semibold text-xs flex-shrink-0 border border-amber-400/40">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          {!isCollapsed && (
            <div className="truncate">
              <p className="text-xs font-medium text-paper truncate">{user?.name || 'Guest Scholar'}</p>
              <p className="text-[10px] text-ink-400 truncate">{user?.email || 'Local session'}</p>
            </div>
          )}
        </NavLink>

        {!isCollapsed && (
          <div className="flex items-center gap-1">
            <NavLink
              to="/settings"
              className="p-1.5 rounded-lg text-ink-400 hover:text-paper hover:bg-navy-light transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </NavLink>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-ink-400 hover:text-coral-400 hover:bg-navy-light transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
