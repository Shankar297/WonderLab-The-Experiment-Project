import { create } from 'zustand';

interface ExperimentState {
  activeExperimentId: string | null;
  isLoading: boolean;
  hasError: boolean;
  errorMessage: string | null;
  fullscreen: boolean;

  setActiveExperimentId: (id: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (hasError: boolean, message?: string) => void;
  toggleFullscreen: () => void;
}

export const useExperimentStore = create<ExperimentState>((set) => ({
  activeExperimentId: null,
  isLoading: false,
  hasError: false,
  errorMessage: null,
  fullscreen: false,

  setActiveExperimentId: (activeExperimentId) =>
    set({ activeExperimentId, hasError: false, errorMessage: null }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (hasError, errorMessage = 'Something went wrong while loading this experiment.') =>
    set({ hasError, errorMessage, isLoading: false }),
  toggleFullscreen: () => set((state) => ({ fullscreen: !state.fullscreen })),
}));
