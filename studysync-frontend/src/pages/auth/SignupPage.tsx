import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { UserRole } from '../../types';
import { ShieldCheck, GraduationCap, UserCheck, AlertCircle } from 'lucide-react';

export const SignupPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [teacherCode, setTeacherCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await register(name, email, password, role, role === 'TEACHER' ? teacherCode : undefined);
      navigate('/home');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your inputs.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-navy flex items-center justify-center font-bold font-serif text-xl shadow-sm group-hover:bg-amber-600 transition-colors">
            S
          </div>
          <span className="font-serif text-2xl font-bold text-navy">StudySync AI</span>
        </Link>
        <h2 className="font-serif text-2xl font-bold text-navy">Create your Academic Account</h2>
        <p className="text-xs text-ink-600 mt-1">
          Join your on-device study and curriculum environment.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="academic-card p-8 shadow-elevated bg-white">
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-coral-50 border border-coral-200 text-coral-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-coral-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Role Picker */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-navy mb-2">Select your academic role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('STUDENT')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-left ${
                  role === 'STUDENT'
                    ? 'border-amber-500 bg-amber-50/60 text-navy font-semibold ring-2 ring-amber-500/20'
                    : 'border-paper-border bg-paper-desk/50 text-ink-600 hover:bg-paper-desk'
                }`}
              >
                <UserCheck className={`w-5 h-5 ${role === 'STUDENT' ? 'text-amber-600' : 'text-ink-400'}`} />
                <span className="text-xs">Student</span>
                <span className="text-[10px] text-ink-500 font-normal">Adaptive study & doubts</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('TEACHER')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-left ${
                  role === 'TEACHER'
                    ? 'border-amber-500 bg-amber-50/60 text-navy font-semibold ring-2 ring-amber-500/20'
                    : 'border-paper-border bg-paper-desk/50 text-ink-600 hover:bg-paper-desk'
                }`}
              >
                <GraduationCap className={`w-5 h-5 ${role === 'TEACHER' ? 'text-amber-600' : 'text-ink-400'}`} />
                <span className="text-xs">Instructor</span>
                <span className="text-[10px] text-ink-500 font-normal">Exams, Bloom's & CO</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full px-3 py-2 text-sm bg-paper-desk border border-paper-border rounded-lg text-navy placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Academic Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full px-3 py-2 text-sm bg-paper-desk border border-paper-border rounded-lg text-navy placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••• (at least 8 characters)"
                className="w-full px-3 py-2 text-sm bg-paper-desk border border-paper-border rounded-lg text-navy placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
              />
            </div>

            {role === 'TEACHER' && (
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Teacher Registration Code <span className="text-ink-400 font-normal">(Optional for demo)</span>
                </label>
                <input
                  type="text"
                  value={teacherCode}
                  onChange={(e) => setTeacherCode(e.target.value)}
                  placeholder="Leave blank unless configured by dept"
                  className="w-full px-3 py-2 text-sm bg-paper-desk border border-paper-border rounded-lg text-navy placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                />
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Complete Registration
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-ink-600">
            Already have an account?{' '}
            <Link to="/login" className="text-amber-600 font-semibold hover:underline">
              Sign in
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-ink-400 mt-6 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-sage-600" />
          No external tracking. Data is preserved locally in SQLite.
        </p>
      </div>
    </div>
  );
};
