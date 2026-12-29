import React from 'react';
import { useAppStore } from '../../state/useAppStore';
import { Sparkles, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);

  return (
    <footer className="mt-20 border-t border-border/50 py-12 bg-background/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-accent-blue/10 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-accent-blue" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">WonderLab</p>
            <p className="text-xs text-text-muted">An original digital experiment playground.</p>
          </div>
        </div>

        <p className="text-xs text-text-muted flex items-center gap-1">
          Built with <Heart className="w-3 h-3 text-accent-pink fill-accent-pink inline" /> using React, TypeScript, Three.js & Framer Motion.
        </p>

        <div className="flex items-center gap-4 text-xs font-mono text-text-muted">
          <span className="hover:text-foreground cursor-default">60 FPS Engine</span>
          <span>•</span>
          <span className="hover:text-foreground cursor-default">Zero Tracking</span>
          <span>•</span>
          <span className="hover:text-foreground cursor-default">100% Original</span>
        </div>
      </div>
    </footer>
  );
};
