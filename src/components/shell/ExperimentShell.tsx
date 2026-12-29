import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../../state/useAppStore';
import { useExperimentStore } from '../../state/useExperimentStore';
import { useUserStore } from '../../state/useUserStore';
import { sound } from '../../utils/sound';
import { ArrowLeft, Maximize2, Minimize2, Volume2, VolumeX, Share2, RotateCcw, Check, Copy, Heart } from 'lucide-react';

interface Props {
  id: string;
  title: string;
  category: string;
  accentColor: string;
  onRestart?: () => void;
  children: React.ReactNode;
}

export const ExperimentShell: React.FC<Props> = ({
  id,
  title,
  category,
  accentColor,
  onRestart,
  children,
}) => {
  const navigate = useNavigate();
  const { soundEnabled, toggleSound, setCursorState } = useAppStore();
  const { fullscreen, toggleFullscreen, setActiveExperimentId } = useExperimentStore();
  const { markVisited, favorites, toggleFavorite } = useUserStore();

  const [shareCopied, setShareCopied] = useState(false);
  const isFavorite = favorites.includes(id);

  useEffect(() => {
    setActiveExperimentId(id);
    markVisited(id);
    return () => {
      setActiveExperimentId(null);
    };
  }, [id, setActiveExperimentId, markVisited]);

  const handleBack = () => {
    sound.playClick(900);
    navigate('/');
  };

  const handleShare = () => {
    sound.playPop();
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  return (
    <div
      className={`relative min-h-screen bg-background text-foreground flex flex-col transition-colors duration-300 ${
        fullscreen ? 'fixed inset-0 z-[9999] overflow-hidden' : ''
      }`}
      style={{ '--experiment-accent': accentColor } as React.CSSProperties}
    >
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/50 px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            onMouseEnter={() => setCursorState('HOVER', 'BACK')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card hover:bg-secondary border border-border text-xs font-bold text-foreground transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>

          <div className="h-4 w-px bg-border hidden sm:block" />

          <div className="flex flex-col">
            <h1 className="text-sm font-extrabold text-foreground flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              {title}
            </h1>
            <span className="text-[10px] font-mono text-text-muted capitalize hidden sm:inline-block">
              Category: {category}
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {onRestart && (
            <button
              onClick={() => {
                sound.playPop();
                onRestart();
              }}
              onMouseEnter={() => setCursorState('HOVER')}
              onMouseLeave={() => setCursorState('DEFAULT')}
              className="p-2 rounded-full bg-card hover:bg-secondary border border-border text-text-secondary hover:text-foreground transition-colors"
              title="Restart Experiment"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => {
              toggleFavorite(id);
              sound.playClick(1100);
            }}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="p-2 rounded-full bg-card hover:bg-secondary border border-border text-text-secondary hover:text-accent-pink transition-colors"
            title="Favorite"
          >
            <Heart
              className={`w-4 h-4 ${
                isFavorite ? 'fill-accent-pink text-accent-pink scale-110' : ''
              }`}
            />
          </button>

          <button
            onClick={handleShare}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card hover:bg-secondary border border-border text-xs font-bold text-text-secondary hover:text-foreground transition-colors"
            title="Share Link"
          >
            {shareCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-accent-green" />
                <span className="text-accent-green">Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>

          <button
            onClick={toggleSound}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="p-2 rounded-full bg-card hover:bg-secondary border border-border text-text-secondary hover:text-foreground transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-accent-green" /> : <VolumeX className="w-4 h-4 text-text-muted" />}
          </button>

          <button
            onClick={toggleFullscreen}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="p-2 rounded-full bg-card hover:bg-secondary border border-border text-text-secondary hover:text-foreground transition-colors"
            title={fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Canvas / Experiment Viewport */}
      <main className="flex-1 relative w-full overflow-hidden flex flex-col">{children}</main>
    </div>
  );
};
