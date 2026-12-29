import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  visited: string[];
  favorites: string[];
  unlockedEasterEggs: string[];
  markVisited: (id: string) => void;
  toggleFavorite: (id: string) => void;
  unlockEasterEgg: (eggId: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      visited: [],
      favorites: [],
      unlockedEasterEggs: [],
      markVisited: (id) =>
        set((state) => ({
          visited: state.visited.includes(id) ? state.visited : [...state.visited, id],
        })),
      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((f) => f !== id)
            : [...state.favorites, id],
        })),
      unlockEasterEgg: (eggId) =>
        set((state) => ({
          unlockedEasterEggs: state.unlockedEasterEggs.includes(eggId)
            ? state.unlockedEasterEggs
            : [...state.unlockedEasterEggs, eggId],
        })),
    }),
    { name: 'wonderlab-user-storage' }
  )
);
