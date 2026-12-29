import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../state/useAppStore';
import { useUserStore } from '../../state/useUserStore';
import experimentsData from '../../data/experiments.json';
import { sound } from '../../utils/sound';
import { Search, Compass, Heart, Moon, Sun, Volume2, VolumeX, Shuffle, X } from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const { commandPaletteOpen, setCommandPaletteOpen, theme, toggleTheme, soundEnabled, toggleSound } = useAppStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        sound.playPop();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
      if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const filteredExperiments = experimentsData.filter(
    (exp) =>
      exp.title.toLowerCase().includes(query.toLowerCase()) ||
      exp.description.toLowerCase().includes(query.toLowerCase()) ||
      exp.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelectExperiment = (route: string) => {
    sound.playClick(1000);
    setCommandPaletteOpen(false);
    navigate(route);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9990] flex items-start justify-center pt-20 px-4 bg-background/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="w-full max-w-2xl bg-card border border-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        >
          {/* Search Header */}
          <div className="p-4 border-b border-border flex items-center gap-3">
            <Search className="w-5 h-5 text-accent-blue" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a command or experiment name..."
              autoFocus
              className="w-full bg-transparent text-foreground placeholder:text-text-muted focus:outline-none text-base font-medium"
            />
            <button
              onClick={() => setCommandPaletteOpen(false)}
              className="p-1 rounded-full text-text-muted hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Action List */}
          <div className="p-2 overflow-y-auto space-y-1">
            {/* Quick Actions */}
            {!query && (
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-text-muted">
                System Commands
              </div>
            )}
            {!query && (
              <>
                <button
                  onClick={() => {
                    toggleTheme();
                    setCommandPaletteOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-secondary text-left text-sm font-medium transition-colors"
                >
                  <span className="flex items-center gap-3">
                    {theme === 'dark' ? <Sun className="w-4 h-4 text-accent-yellow" /> : <Moon className="w-4 h-4 text-accent-purple" />}
                    Toggle Theme ({theme === 'dark' ? 'Light' : 'Dark'})
                  </span>
                  <kbd className="font-mono text-xs text-text-muted">Theme</kbd>
                </button>

                <button
                  onClick={() => {
                    toggleSound();
                    setCommandPaletteOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-secondary text-left text-sm font-medium transition-colors"
                >
                  <span className="flex items-center gap-3">
                    {soundEnabled ? <VolumeX className="w-4 h-4 text-text-muted" /> : <Volume2 className="w-4 h-4 text-accent-green" />}
                    Toggle Sound ({soundEnabled ? 'Enabled' : 'Muted'})
                  </span>
                  <kbd className="font-mono text-xs text-text-muted">Audio</kbd>
                </button>
              </>
            )}

            {/* Experiment Results */}
            <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-text-muted">
              Experiments ({filteredExperiments.length})
            </div>

            {filteredExperiments.map((exp) => (
              <button
                key={exp.id}
                onClick={() => handleSelectExperiment(exp.route)}
                className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-secondary text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: exp.accentColor }}
                  />
                  <div>
                    <p className="text-sm font-bold text-foreground group-hover:text-accent-blue">
                      {exp.title}
                    </p>
                    <p className="text-xs text-text-muted line-clamp-1">{exp.description}</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-text-muted capitalize">{exp.category}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
