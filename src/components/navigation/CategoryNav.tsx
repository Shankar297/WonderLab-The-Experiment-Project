import React from 'react';
import { motion } from 'framer-motion';
import { CategoryId } from '../../types/experiment';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { LayoutGrid, Atom, Sparkles, Trophy, Cpu, Volume2, Globe } from 'lucide-react';

interface CategoryItem {
  id: CategoryId;
  label: string;
  icon: React.ElementType;
}

const CATEGORIES: CategoryItem[] = [
  { id: 'all', label: 'All Experiments', icon: LayoutGrid },
  { id: 'science', label: 'Science & Cosmos', icon: Globe },
  { id: 'physics', label: 'Physics & Gravity', icon: Atom },
  { id: 'visual', label: 'Visual & Art', icon: Sparkles },
  { id: 'games', label: 'Mini Games', icon: Trophy },
  { id: 'generators', label: '3D Generators', icon: Cpu },
  { id: 'audio', label: 'Audio & Sound', icon: Volume2 },
];

interface Props {
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
}

export const CategoryNav: React.FC<Props> = ({ activeCategory, onSelectCategory }) => {
  const setCursorState = useAppStore((s) => s.setCursorState);

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-4 pt-2 no-scrollbar scroll-smooth">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategory === cat.id;

        return (
          <button
            key={cat.id}
            onClick={() => {
              sound.playClick(900);
              onSelectCategory(cat.id);
            }}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              isActive
                ? 'text-white shadow-sm'
                : 'bg-card text-text-secondary hover:text-foreground hover:bg-secondary border border-border'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="active-category-pill"
                className="absolute inset-0 bg-accent-blue rounded-full -z-0"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <Icon className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
};
