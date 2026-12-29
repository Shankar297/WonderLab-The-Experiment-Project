import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CursorState } from '../types/experiment';
import { sound } from '../utils/sound';

interface AppState {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  reducedMotion: boolean;
  customCursorEnabled: boolean;
  cursorState: CursorState;
  cursorText: string;
  searchOpen: boolean;
  commandPaletteOpen: boolean;

  toggleTheme: () => void;
  toggleSound: () => void;
  toggleReducedMotion: () => void;
  setCursorState: (state: CursorState, text?: string) => void;
  setSearchOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      soundEnabled: true,
      reducedMotion: false,
      customCursorEnabled: true,
      cursorState: 'DEFAULT',
      cursorText: '',
      searchOpen: false,
      commandPaletteOpen: false,

      toggleTheme: () => set((state) => {
        const nextTheme = state.theme === 'light' ? 'dark' : 'light';
        if (typeof document !== 'undefined') {
          if (nextTheme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
        return { theme: nextTheme };
      }),

      toggleSound: () => set((state) => {
        const nextSound = !state.soundEnabled;
        sound.setSoundEnabled(nextSound);
        return { soundEnabled: nextSound };
      }),

      toggleReducedMotion: () => set((state) => ({ reducedMotion: !state.reducedMotion })),

      setCursorState: (cursorState, cursorText = '') => set({ cursorState, cursorText }),

      setSearchOpen: (searchOpen) => set({ searchOpen }),
      
      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
    }),
    {
      name: 'wonderlab-app-storage',
      partialize: (state) => ({
        theme: state.theme,
        soundEnabled: state.soundEnabled,
        reducedMotion: state.reducedMotion,
        customCursorEnabled: state.customCursorEnabled,
      }),
      onRehydrateStorage: () => (state) => {
        if (typeof document !== 'undefined') {
          if (state?.theme === 'light') {
            document.documentElement.classList.remove('dark');
          } else {
            document.documentElement.classList.add('dark');
          }
        }
      },
    }
  )
);
