import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HardDrive, Lock, Heart } from 'lucide-react';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-navy text-paper border-t border-navy-light pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-navy-dark flex items-center justify-center font-bold font-serif text-base">
                S
              </div>
              <span className="font-serif font-bold text-xl tracking-tight text-paper">StudySync AI</span>
            </div>
            <p className="text-xs text-ink-300 max-w-sm leading-relaxed">
              An offline-first, on-device academic intelligence platform for students and instructors.
              All vectors, embeddings, and inference remain 100% on your local machine.
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-light text-sage-300 border border-sage-500/30">
                <ShieldCheck className="w-3.5 h-3.5" /> No cloud data leaks
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-light text-amber-300 border border-amber-500/30">
                <HardDrive className="w-3.5 h-3.5" /> Local ChromaDB & Ollama
              </span>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-paper uppercase tracking-wider">Product</h4>
            <ul className="space-y-2 text-xs text-ink-300">
              <li><Link to="/upload" className="hover:text-amber-400 transition-colors">Document Ingestion</Link></li>
              <li><Link to="/doubt-solver" className="hover:text-amber-400 transition-colors">Offline RAG Solver</Link></li>
              <li><Link to="/notes" className="hover:text-amber-400 transition-colors">Smart Notes & Flashcards</Link></li>
              <li><Link to="/quiz" className="hover:text-amber-400 transition-colors">Adaptive Quizzes</Link></li>
              <li><Link to="/focus-session" className="hover:text-amber-400 transition-colors">Focus Engine</Link></li>
            </ul>
          </div>

          {/* Instructor Tools */}
          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-paper uppercase tracking-wider">For Instructors</h4>
            <ul className="space-y-2 text-xs text-ink-300">
              <li><Link to="/exam-trends" className="hover:text-amber-400 transition-colors">Past Exam Trends</Link></li>
              <li><Link to="/question-paper" className="hover:text-amber-400 transition-colors">Question Paper AI</Link></li>
              <li><Link to="/bloom-classification" className="hover:text-amber-400 transition-colors">Bloom's Taxonomy</Link></li>
              <li><Link to="/co-mapping" className="hover:text-amber-400 transition-colors">CO Outcome Matrix</Link></li>
              <li><Link to="/review" className="hover:text-amber-400 transition-colors">Human-in-the-Loop Review</Link></li>
            </ul>
          </div>

          {/* Privacy & Architecture */}
          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-paper uppercase tracking-wider">Architecture</h4>
            <ul className="space-y-2 text-xs text-ink-300">
              <li className="flex items-center gap-1.5"><Lock className="w-3 h-3 text-sage-400" /> Local Vector DB</li>
              <li>RAG Pipeline Specs</li>
              <li>Offline LLM Runtime</li>
              <li>Zero Data Transmission</li>
              <li>University Syllabi Support</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-navy-light/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-400">
          <p>© {new Date().getFullYear()} StudySync AI. Built with care for students and instructors.</p>
          <div className="flex items-center gap-6">
            <span>Built for academic excellence</span>
            <span>•</span>
            <span className="text-sage-400 font-medium">100% Local & Offline</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
