import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../common/Button';
import { OfflinePill } from '../common/OfflinePill';

export const LandingNav: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-paper/90 backdrop-blur-md border-b border-paper-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-navy-dark flex items-center justify-center font-bold font-serif text-lg shadow-sm group-hover:bg-amber-600 transition-colors">
            S
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-bold text-lg text-navy tracking-tight">StudySync AI</span>
            <span className="text-[10px] text-ink-500 font-sans tracking-wide -mt-0.5">Offline-First Learning</span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink-700">
          <a href="#features" className="hover:text-navy transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-navy transition-colors">How It Works</a>
          <a href="#instructors" className="hover:text-navy transition-colors">For Instructors</a>
          <a href="#focus-engine" className="hover:text-navy transition-colors">Focus Engine</a>
          <OfflinePill showDetails={false} />
        </nav>

        {/* Auth CTAs */}
        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button variant="ghost" size="sm">
              Log in
            </Button>
          </Link>
          <Link to="/signup">
            <Button variant="primary" size="sm">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
};
