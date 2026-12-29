import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ExperimentMetadata } from '../../types/experiment';
import { CardMicroPreview } from './CardMicroPreview';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { Sparkles, ArrowRight, Play } from 'lucide-react';

interface Props {
  experiment: ExperimentMetadata;
}

export const FeaturedCard: React.FC<Props> = ({ experiment }) => {
  const navigate = useNavigate();
  const setCursorState = useAppStore((s) => s.setCursorState);
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    sound.playClick(1100);
    setCursorState('CLICK');
    navigate(experiment.route);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      onMouseEnter={() => {
        setIsHovered(true);
        setCursorState('HOVER', 'FLAGSHIP');
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setCursorState('DEFAULT');
      }}
      onClick={handleClick}
      className="group relative w-full bg-card rounded-3xl p-6 sm:p-8 border border-border hover:border-accent-blue/40 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer overflow-hidden my-8"
    >
      {/* Dynamic Background Glow */}
      <div
        className="absolute -right-20 -top-20 w-96 h-96 rounded-full blur-3xl opacity-20 group-hover:opacity-35 transition-opacity duration-700 pointer-events-none"
        style={{ backgroundColor: experiment.accentColor }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Text Information Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-accent-blue text-white shadow-sm">
              <Sparkles className="w-3.5 h-3.5" /> Featured Experiment
            </span>
            <span className="text-xs font-mono text-text-muted">
              {experiment.estimatedTime} experience
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight group-hover:text-accent-blue transition-colors">
            {experiment.title}
          </h2>

          <p className="text-base text-text-secondary leading-relaxed max-w-xl">
            {experiment.description}
          </p>

          <div className="pt-2 flex items-center gap-4">
            <button
              onClick={handleClick}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-bold text-sm shadow-md hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <Play className="w-4 h-4 fill-current" /> Enter Experiment
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <span className="text-xs text-text-muted font-mono hidden sm:inline-block">
              Interactive 60FPS simulation
            </span>
          </div>
        </div>

        {/* Live Canvas Preview Column */}
        <div className="lg:col-span-6 h-[240px] sm:h-[280px] w-full rounded-2xl bg-secondary/50 border border-border/50 overflow-hidden relative group-hover:scale-[1.01] transition-transform duration-300">
          <CardMicroPreview
            previewType={experiment.previewType}
            accentColor={experiment.accentColor}
            isHovered={isHovered}
          />
          <div className="absolute bottom-3 right-3 bg-background/80 backdrop-blur-md border border-border text-text-secondary text-[11px] font-mono px-3 py-1 rounded-full">
            Live Preview (Hover to accelerate)
          </div>
        </div>
      </div>
    </motion.div>
  );
};
