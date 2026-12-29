import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { Sparkles, Dices, RefreshCw } from 'lucide-react';

export interface TitleItem {
  id: string;
  badge: string;
  badgeIcon: string;
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  gradientClass: string;
  glowColor: string;
  accentColor: string;
}

export const HERO_TITLES: TitleItem[] = [
  {
    id: 'experiments',
    badge: 'An Original Interactive Playground',
    badgeIcon: '✨',
    titlePrefix: 'Experiments & ',
    titleHighlight: 'Things',
    subtitle: 'A collection of strange, useful, educational, and whimsical things made for the modern web. Every project is an interactive world.',
    gradientClass: 'from-blue-600 via-indigo-600 to-purple-600 dark:from-sky-400 dark:via-indigo-300 dark:to-purple-400',
    glowColor: 'rgba(10, 132, 255, 0.25)',
    accentColor: '#0A84FF',
  },
  {
    id: 'curiosities',
    badge: 'Curated Digital Realities',
    badgeIcon: '🔮',
    titlePrefix: 'Curiosities & ',
    titleHighlight: 'Wonders',
    subtitle: 'Step into mind-expanding simulations of cosmic scales, deep sea abysses, and optical illusions.',
    gradientClass: 'from-purple-600 via-fuchsia-500 to-pink-600 dark:from-purple-400 dark:via-fuchsia-300 dark:to-pink-400',
    glowColor: 'rgba(191, 90, 242, 0.25)',
    accentColor: '#BF5AF2',
  },
  {
    id: 'simulations',
    badge: 'Real-Time 60FPS Physics',
    badgeIcon: '⚛️',
    titlePrefix: 'Simulations & ',
    titleHighlight: 'Worlds',
    subtitle: 'Manipulate gravitational orbits, weather systems, and 10,000+ particle velocity vortexes in your browser.',
    gradientClass: 'from-emerald-600 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400',
    glowColor: 'rgba(48, 209, 88, 0.25)',
    accentColor: '#30D158',
  },
  {
    id: 'toys',
    badge: 'Tactile Interactive Toys',
    badgeIcon: '🕹️',
    titlePrefix: 'Mind-Bending ',
    titleHighlight: 'Web Toys',
    subtitle: 'Test your drawing precision, synthesize procedural 3D planets, and craft infinite ideas on an endless canvas.',
    gradientClass: 'from-amber-500 via-orange-500 to-red-500 dark:from-amber-400 dark:via-orange-300 dark:to-rose-400',
    glowColor: 'rgba(255, 149, 0, 0.25)',
    accentColor: '#FF9500',
  },
  {
    id: 'cosmos',
    badge: 'Infinite Scales & Cosmos',
    badgeIcon: '🌌',
    titlePrefix: 'Cosmic & ',
    titleHighlight: 'Microscopic',
    subtitle: 'Journey across 60 orders of magnitude, inspect the 3D Solar System, and travel through human history.',
    gradientClass: 'from-cyan-500 via-sky-500 to-blue-600 dark:from-cyan-300 dark:via-sky-300 dark:to-indigo-300',
    glowColor: 'rgba(100, 210, 255, 0.25)',
    accentColor: '#64D2FF',
  },
  {
    id: 'creative',
    badge: 'Generative Audio & Code',
    badgeIcon: '🎨',
    titlePrefix: 'Creative Code & ',
    titleHighlight: 'Audio Art',
    subtitle: 'Real-time Web Audio spectrum visualizers, dynamic color theory matrices, and kinetic digital physics.',
    gradientClass: 'from-pink-600 via-rose-500 to-purple-600 dark:from-pink-400 dark:via-rose-300 dark:to-purple-400',
    glowColor: 'rgba(255, 55, 95, 0.25)',
    accentColor: '#FF375F',
  },
];

interface Props {
  onTitleChange?: (title: TitleItem) => void;
}

export const DynamicHeroTitle: React.FC<Props> = ({ onTitleChange }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const titleContainerRef = useRef<HTMLDivElement>(null);
  const setCursorState = useAppStore((s) => s.setCursorState);
  const reducedMotion = useAppStore((s) => s.reducedMotion);

  const currentTitle = HERO_TITLES[currentIndex];

  const triggerNextTitle = useCallback((e?: React.MouseEvent) => {
    sound.playPop();

    // Trigger subtle confetti burst
    if (e && typeof window !== 'undefined') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 28,
        spread: 60,
        origin: { x, y },
        colors: [currentTitle.accentColor, '#0A84FF', '#BF5AF2', '#FFD60A', '#30D158'],
        ticks: 200,
        gravity: 1.2,
        scalar: 0.8,
        disableForReducedMotion: true,
      });
    }

    setCurrentIndex((prev) => {
      const next = (prev + 1) % HERO_TITLES.length;
      if (onTitleChange) onTitleChange(HERO_TITLES[next]);
      return next;
    });
  }, [currentTitle.accentColor, onTitleChange]);

  const selectTitleIndex = (idx: number) => {
    sound.playClick(900 + idx * 100);
    setCurrentIndex(idx);
    if (onTitleChange) onTitleChange(HERO_TITLES[idx]);
  };

  // Auto-cycle titles every 4.5 seconds when not hovering
  useEffect(() => {
    if (isHovered || reducedMotion) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % HERO_TITLES.length;
        if (onTitleChange) onTitleChange(HERO_TITLES[next]);
        return next;
      });
    }, 4500);

    return () => clearInterval(timer);
  }, [isHovered, reducedMotion, onTitleChange]);

  return (
    <div
      ref={titleContainerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative text-center max-w-4xl mx-auto space-y-5 pt-4 pb-2 select-none"
    >
      {/* Dynamic Ambient Glow Behind Title */}
      <motion.div
        animate={{
          backgroundColor: currentTitle.glowColor,
          scale: isHovered ? 1.15 : 1,
        }}
        transition={{ duration: 0.8 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-[480px] h-36 rounded-full blur-3xl pointer-events-none -z-10"
      />

      {/* Top Animated Interactive Badge */}
      <div className="flex justify-center">
        <AnimatePresence mode="wait">
          <motion.button
            key={currentTitle.id}
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            onClick={(e) => triggerNextTitle(e)}
            onMouseEnter={() => setCursorState('DISCOVER', 'CLICK')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="group relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/80 hover:bg-secondary border border-border hover:border-accent-blue/40 text-xs font-bold text-foreground shadow-sm transition-all duration-300 cursor-pointer"
          >
            <span className="text-sm">{currentTitle.badgeIcon}</span>
            <span className="bg-gradient-to-r from-foreground to-text-secondary bg-clip-text">
              {currentTitle.badge}
            </span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-accent-blue/10 text-accent-blue text-[10px] font-mono group-hover:scale-105 transition-transform flex items-center gap-1">
              <RefreshCw className="w-2.5 h-2.5 group-hover:rotate-180 transition-transform duration-500" />
              Click to cycle
            </span>
          </motion.button>
        </AnimatePresence>
      </div>

      {/* Main Dynamic Interactive Title */}
      <div className="relative cursor-pointer group py-1" onClick={(e) => triggerNextTitle(e)}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTitle.id}
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)', scale: 0.97 }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
            exit={{ opacity: 0, y: -18, filter: 'blur(6px)', scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setCursorState('HOVER', 'SPARKLE')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="flex flex-wrap items-center justify-center gap-x-3 text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-tight"
          >
            <span className="text-foreground transition-colors duration-300">
              {currentTitle.titlePrefix}
            </span>
            <span
              className={`bg-gradient-to-r ${currentTitle.gradientClass} bg-clip-text text-transparent underline decoration-accent-blue/20 decoration-wavy decoration-from-font group-hover:decoration-accent-blue/60 transition-all duration-300`}
            >
              {currentTitle.titleHighlight}
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Floating Mini Interactive Hint */}
        <div className="absolute -top-3 -right-2 sm:right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-y-0 translate-y-1 pointer-events-none">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-accent-blue text-white shadow-md">
            <Dices className="w-3 h-3 animate-spin-slow" /> Click to morph
          </span>
        </div>
      </div>

      {/* Dynamic Subtitle */}
      <div className="min-h-[50px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={currentTitle.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl mx-auto"
          >
            {currentTitle.subtitle}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Interactive Title Indicators / Switcher Pills */}
      <div className="flex items-center justify-center gap-1.5 pt-1">
        {HERO_TITLES.map((t, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={t.id}
              onClick={() => selectTitleIndex(idx)}
              onMouseEnter={() => setCursorState('HOVER')}
              onMouseLeave={() => setCursorState('DEFAULT')}
              aria-label={`Switch to ${t.titlePrefix}${t.titleHighlight}`}
              className="group relative p-1.5 focus:outline-none"
            >
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-8 bg-accent-blue shadow-sm'
                    : 'w-2 bg-border group-hover:bg-text-muted group-hover:w-3'
                }`}
                style={{
                  backgroundColor: isActive ? t.accentColor : undefined,
                }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
