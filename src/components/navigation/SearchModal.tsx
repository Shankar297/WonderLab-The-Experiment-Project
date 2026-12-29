import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../state/useAppStore';
import experimentsData from '../../data/experiments.json';
import { sound } from '../../utils/sound';
import { Search, X, Compass } from 'lucide-react';

export const SearchModal: React.FC = () => {
  const navigate = useNavigate();
  const { searchOpen, setSearchOpen } = useAppStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !searchOpen && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        sound.playPop();
        setSearchOpen(true);
      }
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const results = experimentsData.filter(
    (exp) =>
      exp.title.toLowerCase().includes(query.toLowerCase()) ||
      exp.description.toLowerCase().includes(query.toLowerCase()) ||
      exp.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9990] flex items-start justify-center pt-24 px-4 bg-background/70 backdrop-blur-lg">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="w-full max-w-xl bg-card border border-border rounded-3xl shadow-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Search className="w-4 h-4 text-accent-blue" /> Search Experiments
            </h3>
            <button
              onClick={() => setSearchOpen(false)}
              className="p-1 rounded-full text-text-muted hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by keyword, category, or title..."
            autoFocus
            className="w-full px-4 py-3 rounded-2xl bg-secondary text-foreground placeholder:text-text-muted border border-border focus:outline-none focus:border-accent-blue font-medium"
          />

          <div className="max-h-64 overflow-y-auto space-y-2">
            {results.map((exp) => (
              <div
                key={exp.id}
                onClick={() => {
                  sound.playClick(1000);
                  setSearchOpen(false);
                  navigate(exp.route);
                }}
                className="p-3 rounded-2xl bg-secondary/50 hover:bg-secondary border border-border/50 hover:border-accent-blue/40 cursor-pointer flex items-center justify-between transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: exp.accentColor }}
                  />
                  <div>
                    <h4 className="text-sm font-bold text-foreground group-hover:text-accent-blue">
                      {exp.title}
                    </h4>
                    <p className="text-xs text-text-muted line-clamp-1">{exp.description}</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-text-muted">{exp.estimatedTime}</span>
              </div>
            ))}
            {results.length === 0 && (
              <p className="text-center text-xs text-text-muted py-6">
                No matching experiments found for "{query}".
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
