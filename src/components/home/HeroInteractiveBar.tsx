import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../state/useAppStore';
import { useUserStore } from '../../state/useUserStore';
import { sound } from '../../utils/sound';
import experimentsData from '../../data/experiments.json';
import {
  Search,
  Sparkles,
  Shuffle,
  Volume2,
  VolumeX,
  Flame,
  Zap,
  Globe2,
  Trophy,
  Activity,
  Heart,
  X
} from 'lucide-react';
import { CategoryId } from '../../types/experiment';

interface Props {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  totalResults: number;
  filterFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
}

const QUICK_TOPICS = [
  { label: '3D Solar System', route: '/experiments/solar-system', emoji: '🪐', color: '#FFD60A' },
  { label: 'Deep Ocean Abyss', route: '/experiments/deep-ocean', emoji: '🌊', color: '#0A84FF' },
  { label: 'Scale of Cosmos', route: '/experiments/scale-universe', emoji: '🌌', color: '#BF5AF2' },
  { label: 'Perfect Shape', route: '/experiments/perfect-shape', emoji: '🎯', color: '#FF375F' },
  { label: 'Gravity Sandbox', route: '/experiments/gravity-playground', emoji: '⚛️', color: '#30D158' },
  { label: 'Sound Waves', route: '/experiments/sound-visualizer', emoji: '🎵', color: '#32ADE6' },
];

export const HeroInteractiveBar: React.FC<Props> = ({
  searchQuery,
  onSearchChange,
  totalResults,
  filterFavoritesOnly,
  onToggleFavoritesOnly,
}) => {
  const navigate = useNavigate();
  const { soundEnabled, toggleSound, setCursorState } = useAppStore();
  const favorites = useUserStore((s) => s.favorites);
  const visited = useUserStore((s) => s.visited);

  const handleRandomRoll = () => {
    sound.playPop();
    const randomIndex = Math.floor(Math.random() * experimentsData.length);
    const randomExp = experimentsData[randomIndex];
    setCursorState('DISCOVER', 'ROLL');
    navigate(randomExp.route);
  };

  const handleTopicClick = (route: string) => {
    sound.playClick(1000);
    navigate(route);
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Quick Interactive Highlight Pills */}
      <div className="flex items-center justify-center gap-2 flex-wrap pb-1">
        <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted flex items-center gap-1 mr-1">
          <Zap className="w-3 h-3 text-accent-yellow fill-accent-yellow" /> Instant Jumps:
        </span>
        {QUICK_TOPICS.map((topic) => (
          <button
            key={topic.route}
            onClick={() => handleTopicClick(topic.route)}
            onMouseEnter={() => setCursorState('HOVER', 'WARP')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-card hover:bg-secondary border border-border hover:border-accent-blue/30 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-foreground"
          >
            <span>{topic.emoji}</span>
            <span>{topic.label}</span>
          </button>
        ))}
      </div>

      {/* Hero Stats & Interactive Action Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-card/60 backdrop-blur-md p-3 sm:p-4 rounded-3xl border border-border shadow-sm">
        {/* Search Input Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search all 12 simulations, topics, 3D, physics..."
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-full bg-secondary/80 focus:bg-background border border-transparent focus:border-accent-blue focus:outline-none text-foreground placeholder:text-text-muted transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Live Interactive Stats & Toggles */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Favorite filter toggle */}
          <button
            onClick={() => {
              sound.playClick(1050);
              onToggleFavoritesOnly();
            }}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
              filterFavoritesOnly
                ? 'bg-accent-pink text-white shadow-sm'
                : 'bg-secondary text-text-secondary hover:text-foreground'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${filterFavoritesOnly ? 'fill-white' : ''}`} />
            <span>Saved ({favorites.length})</span>
          </button>

          {/* Randomizer Button */}
          <button
            onClick={handleRandomRoll}
            onMouseEnter={() => setCursorState('DISCOVER', 'ROLL')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-accent-blue/10 hover:bg-accent-blue text-accent-blue hover:text-white border border-accent-blue/20 transition-all duration-200"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Surprise Roulette</span>
          </button>

          {/* Sound Synthesizer Chip */}
          <button
            onClick={toggleSound}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono bg-secondary hover:bg-secondary/80 text-text-secondary hover:text-foreground transition-colors"
            title="Toggle interactive Web Audio synth"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3 h-3 text-accent-green" />
                <span className="text-[11px] text-accent-green font-bold">Audio FX On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3 h-3 text-text-muted" />
                <span className="text-[11px]">Audio FX Muted</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
