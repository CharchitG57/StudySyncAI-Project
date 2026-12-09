import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { ShieldCheck, BookOpen, AlertCircle, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/home');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (role: 'STUDENT' | 'TEACHER') => {
    loginAsDemo(role);
    navigate('/home');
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
        <h2 className="font-serif text-2xl font-bold text-navy">Sign in to your Academic Desk</h2>
        <p className="text-xs text-ink-600 mt-1">
          Access your locally indexed notes, doubt history, and focus logs.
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Email address</label>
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
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-navy">Password</label>
                <span className="text-[11px] text-ink-500">Min 8 characters</span>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm bg-paper-desk border border-paper-border rounded-lg text-navy placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Sign In
            </Button>
          </form>

          {/* Instant 1-Click Demo Accounts */}
          <div className="mt-6 pt-6 border-t border-paper-border text-center space-y-3">
            <p className="text-[11px] uppercase font-bold text-ink-400 tracking-wider">
              Instant Demo Access (No backend needed)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('STUDENT')}
                className="px-3 py-2 text-xs rounded-lg border border-sage-300 bg-sage-50 text-sage-800 font-semibold hover:bg-sage-100 transition-colors"
              >
                Enter as Student
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('TEACHER')}
                className="px-3 py-2 text-xs rounded-lg border border-amber-300 bg-amber-50 text-amber-800 font-semibold hover:bg-amber-100 transition-colors"
              >
                Enter as Instructor
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-ink-600">
            Don't have an account?{' '}
            <Link to="/signup" className="text-amber-600 font-semibold hover:underline">
              Create account
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-ink-400 mt-6 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-sage-600" />
          Credentials authenticated locally against SQLite database
        </p>
      </div>
    </div>
  );
};
