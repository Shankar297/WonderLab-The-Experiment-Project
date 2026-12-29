import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppStore } from '../../state/useAppStore';
import { useUserStore } from '../../state/useUserStore';
import { sound } from '../../utils/sound';
import experimentsData from '../../data/experiments.json';
import { Search, Command, Moon, Sun, Volume2, VolumeX, Shuffle, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme, soundEnabled, toggleSound, setSearchOpen, setCommandPaletteOpen, setCursorState } = useAppStore();
  const unlockEasterEgg = useUserStore((s) => s.unlockEasterEgg);

  const handleRandomExperiment = () => {
    sound.playPop();
    const randomIndex = Math.floor(Math.random() * experimentsData.length);
    const randomExp = experimentsData[randomIndex];
    setCursorState('DISCOVER', 'RANDOM');
    navigate(randomExp.route);
  };

  const handleLogoClick = () => {
    sound.playClick(1200);
    unlockEasterEgg('logo_click');
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border/50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Title */}
        <Link
          to="/"
          onClick={handleLogoClick}
          onMouseEnter={() => setCursorState('HOVER', 'HOME')}
          onMouseLeave={() => setCursorState('DEFAULT')}
          className="flex items-center gap-3 group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent-blue to-accent-purple p-0.5 shadow-sm group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-accent-blue group-hover:rotate-45 transition-transform duration-500" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tight text-foreground group-hover:text-accent-blue transition-colors">
              WonderLab
            </span>
            <span className="text-[10px] font-mono text-text-muted hidden sm:inline-block -mt-1">
              Interactive Web Playground
            </span>
          </div>
        </Link>

        {/* Center Search & Command Trigger */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="flex items-center gap-3 px-4 py-2 rounded-full bg-card border border-border text-xs text-text-muted hover:text-foreground hover:border-border-hover shadow-sm transition-all duration-200 w-64 justify-between"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" /> Search experiments...
            </span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-secondary border border-border">
              /
            </kbd>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* I'M FEELING CURIOUS Button */}
          <button
            onClick={handleRandomExperiment}
            onMouseEnter={() => setCursorState('DISCOVER', 'SURPRISE')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-accent-blue/10 to-accent-purple/10 border border-accent-blue/20 text-xs font-extrabold text-accent-blue hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">I'm Feeling Curious</span>
          </button>

          {/* Cmd + K Trigger */}
          <button
            onClick={() => setCommandPaletteOpen(true)}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="p-2 rounded-full bg-card border border-border text-text-secondary hover:text-foreground hover:bg-secondary transition-colors"
            title="Command Palette (Cmd+K)"
          >
            <Command className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="p-2 rounded-full bg-card border border-border text-text-secondary hover:text-foreground hover:bg-secondary transition-colors"
            title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-accent-green" /> : <VolumeX className="w-4 h-4 text-text-muted" />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            onMouseEnter={() => setCursorState('HOVER')}
            onMouseLeave={() => setCursorState('DEFAULT')}
            className="p-2 rounded-full bg-card border border-border text-text-secondary hover:text-foreground hover:bg-secondary transition-colors"
            title="Toggle Light / Dark Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-accent-yellow" /> : <Moon className="w-4 h-4 text-accent-purple" />}
          </button>
        </div>
      </div>
    </header>
  );
};
