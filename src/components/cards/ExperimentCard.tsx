import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ExperimentMetadata } from '../../types/experiment';
import { CardMicroPreview } from './CardMicroPreview';
import { useAppStore } from '../../state/useAppStore';
import { useUserStore } from '../../state/useUserStore';
import { sound } from '../../utils/sound';
import { Heart, Sparkles, Clock, Compass } from 'lucide-react';

interface Props {
  experiment: ExperimentMetadata;
  index: number;
}

export const ExperimentCard: React.FC<Props> = ({ experiment, index }) => {
  const navigate = useNavigate();
  const setCursorState = useAppStore((s) => s.setCursorState);
  const { favorites, toggleFavorite, visited } = useUserStore();

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const isFavorite = favorites.includes(experiment.id);
  const hasVisited = visited.includes(experiment.id);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    // Calculate max tilt 8 degrees
    const rotateY = (x / (rect.width / 2)) * 8;
    const rotateX = -(y / (rect.height / 2)) * 8;

    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    setCursorState('HOVER', 'EXPLORE');
    sound.playPop();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
    setCursorState('DEFAULT');
  };

  const handleClick = () => {
    sound.playClick(1000);
    setCursorState('CLICK');
    navigate(experiment.route);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      style={{
        transformStyle: 'preserve-3d',
        perspective: 1000,
      }}
      className="group relative cursor-pointer"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0px)`,
          transition: isHovered ? 'none' : 'transform 0.5s ease-out',
        }}
        className="relative bg-card rounded-3xl p-5 border border-border hover:border-border-hover shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-[360px] overflow-hidden"
      >
        {/* Top Badges */}
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            {experiment.badge && (
              <span
                className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full text-white shadow-sm"
                style={{ backgroundColor: experiment.accentColor }}
              >
                {experiment.badge}
              </span>
            )}
            {hasVisited && (
              <span className="text-[10px] font-semibold text-text-muted bg-secondary px-2 py-0.5 rounded-full flex items-center gap-1">
                <Compass className="w-2.5 h-2.5" /> Visited
              </span>
            )}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(experiment.id);
              sound.playClick(1200);
            }}
            className="p-2 rounded-full bg-secondary/80 hover:bg-secondary text-text-muted hover:text-accent-pink transition-colors z-20"
            aria-label="Favorite experiment"
          >
            <Heart
              className={`w-4 h-4 transition-transform duration-200 ${
                isFavorite ? 'fill-accent-pink text-accent-pink scale-110' : ''
              }`}
            />
          </button>
        </div>

        {/* Micro-Canvas Interactive Thumbnail */}
        <div className="relative my-3 h-[150px] w-full rounded-2xl bg-secondary/40 overflow-hidden flex items-center justify-center border border-border/40 group-hover:scale-[1.02] transition-transform duration-300">
          <CardMicroPreview
            previewType={experiment.previewType}
            accentColor={experiment.accentColor}
            isHovered={isHovered}
          />
          {/* Subtle Gradient Overlay */}
          <div
            className="absolute inset-0 opacity-15 transition-opacity duration-300 group-hover:opacity-30 pointer-events-none"
            style={{
              background: `radial-gradient(circle at center, ${experiment.accentColor}, transparent 70%)`,
            }}
          />
        </div>

        {/* Card Metadata Details */}
        <div className="z-10 space-y-1.5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground group-hover:text-accent-blue transition-colors line-clamp-1">
              {experiment.title}
            </h3>
            <span className="text-xs text-text-muted flex items-center gap-1 font-mono">
              <Clock className="w-3 h-3" /> {experiment.estimatedTime}
            </span>
          </div>

          <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
            {experiment.description}
          </p>

          <div className="pt-2 flex items-center gap-1.5 flex-wrap">
            {experiment.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-mono text-text-muted bg-secondary/80 px-2 py-0.5 rounded-md"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
