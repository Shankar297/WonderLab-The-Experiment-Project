# Phase 0 Documentation: Technical Architecture & System Blueprint

## 1. Core Technology Stack
- **Framework & Build System**: React 18/19 + TypeScript + Vite 5+
- **Routing**: React Router v6 (`createBrowserRouter`)
- **Global & Local State**: Zustand (with `persist` middleware for favorites & settings)
- **Animation & Layout**: Framer Motion (for DOM layout/page morphs) + GSAP (for complex canvas timeline sequences where appropriate)
- **3D Graphics & Shaders**: Three.js + React Three Fiber (R3F) + `@react-three/drei` (scoped exclusively to 3D experiments like *Planet Generator*)
- **2D Canvas Rendering**: Native HTML5 2D Context with custom `requestAnimationFrame` loops
- **Audio Engine**: Web Audio API (procedural audio synthesis & audio node graph)
- **Styling**: Tailwind CSS + Custom CSS Modules / Design Tokens (`src/styles/tokens.css`)

---

## 2. Directory Structure Blueprint
```
src/
├── app/
│   ├── App.tsx                     # Top-level provider wrapper & router outlet
│   ├── routes.tsx                  # Application route definitions
│   └── main.tsx                    # Entry point & global style import
├── components/
│   ├── ui/                         # Atomic reusable UI components (Buttons, Modals, Sliders)
│   ├── navigation/                 # Header, Footer, CategoryNav, CommandPalette
│   ├── cursor/                     # CustomCursor, CursorContext
│   ├── cards/                      # ExperimentCard, FeaturedCard, CardMicroPreview
│   └── shell/                      # ExperimentShell, LoadingOverlay, ErrorBoundary
├── experiments/                    # Isolated Experiment Plugin Modules
│   ├── deep-ocean/                 # Flagship Experiment 1
│   │   ├── DeepOcean.tsx           # Entry component
│   │   ├── components/             # Sub-components (Creature, DepthGauge)
│   │   ├── hooks/                  # Custom hooks (useUnderwaterPhysics)
│   │   └── styles/                 # Scoped CSS module
│   ├── scale-universe/             # Experiment 2
│   ├── human-timeline/             # Experiment 3
│   ├── gravity-playground/         # Experiment 4
│   ├── perfect-shape/              # Experiment 5
│   ├── planet-generator/           # Experiment 6
│   ├── infinite-canvas/            # Experiment 7
│   ├── color-psychology/           # Experiment 8
│   ├── weather-simulator/          # Experiment 9
│   ├── particle-playground/        # Experiment 10
│   ├── time-machine/               # Experiment 11
│   └── sound-visualizer/           # Experiment 12
├── pages/
│   ├── HomePage.tsx                # Discovery hub & catalog grid
│   ├── ExperimentPage.tsx          # Dynamic shell route handler
│   └── NotFoundPage.tsx            # Playful 404
├── animation/
│   ├── variants.ts                 # Standard Framer Motion variants
│   ├── springs.ts                  # Shared spring dynamics configs
│   └── hooks/                      # useCursorFollower, useInViewAnimation
├── interaction/
│   ├── KeyboardManager.tsx         # Global shortcut listener (Cmd+K, /, Esc)
│   └── TouchManager.tsx            # Normalizer for swipe & pinch gestures
├── state/
│   ├── useAppStore.ts              # Global app settings (sound, theme, cursor)
│   ├── useUserStore.ts             # Visited, favorites, easter egg progress
│   └── useExperimentStore.ts       # Active experiment metadata & loading
├── data/
│   └── experiments.json            # Authoritative project catalog metadata
├── hooks/
│   ├── useAudioSynth.ts            # Web Audio API synthesizer helper
│   ├── useAnimationFrame.ts        # Optimized rAF loop hook
│   └── useMeasure.ts               # ResizeObserver boundary hook
├── utils/
│   ├── analytics.ts                # Abstract tracking facade (trackEvent)
│   ├── math.ts                     # Lerp, clamp, mapRange, simplex noise
│   └── format.ts                   # Number & unit formatting helpers
└── styles/
    ├── tokens.css                  # Design system variables (colors, radii, shadows)
    ├── globals.css                 # Base resets & font definitions
    └── typography.css              # Typography classes
```

---

## 3. Plugin Architecture (`ExperimentShell` & `ExperimentRegistry`)

### 3.1 `<ExperimentShell />` Interface
Every experiment is rendered inside `<ExperimentShell />` to enforce universal platform utilities without repeating boilerplate code:

```tsx
interface ExperimentShellProps {
  id: string;
  title: string;
  category: string;
  accentColor: string;
  children: React.ReactNode;
}

export const ExperimentShell: React.FC<ExperimentShellProps> = ({
  id,
  title,
  category,
  accentColor,
  children,
}) => {
  return (
    <ErrorBoundary fallback={<ExperimentErrorFallback id={id} />}>
      <div className="experiment-shell-container" style={{ '--accent': accentColor }}>
        <ExperimentTopNav title={title} category={category} />
        <main className="experiment-canvas-viewport">{children}</main>
        <ExperimentControlsBar id={id} />
      </div>
    </ErrorBoundary>
  );
};
```

---

## 4. Global State Architecture (Zustand)

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  visited: string[];
  favorites: string[];
  markVisited: (id: string) => void;
  toggleFavorite: (id: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      visited: [],
      favorites: [],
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
    }),
    { name: 'wonderlab-user-data' }
  )
);
```

---

## 5. Analytics Abstraction Layer (`utils/analytics.ts`)

```typescript
export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
}

export const analytics = {
  track: (event: string, properties?: Record<string, any>) => {
    if (import.meta.env.DEV) {
      console.log(`[Analytics Event]: ${event}`, properties);
    }
    // Future integration point for PostHog / Plausible / GA4
  },
};
```
