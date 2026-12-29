# Phase 0 Documentation: Information Architecture

## 1. System Overview
The platform **"WonderLab"** is structured around a decoupled, metadata-driven architecture. The homepage acts as a dynamic discovery hub that queries a central JSON registry (`experiments.json`), while individual experiments run inside an isolated `<ExperimentShell />` container.

```
                         [ APP ROUTER ]
                               │
            ┌──────────────────┴──────────────────┐
            │                                     │
    [ Homepage Route / ]               [ Experiment Route /experiments/:id ]
            │                                     │
   ┌────────┴────────┐                   ┌────────┴────────┐
   │ Header & Hero   │                   │ Experiment Shell│
   │ Category Filters│                   │ Top Back Nav    │
   │ Dynamic Search  │                   │ Control Bar     │
   │ Featured Card   │                   │ Error Boundary  │
   │ Project Grid    │                   │ Lazy Component  │
   └─────────────────┘                   └─────────────────┘
```

---

## 2. URL Schema & Routing Model

| Route Pattern | Component Target | Description |
| :--- | :--- | :--- |
| `/` | `HomePage` | Central discovery hub, category filter, search, featured experiment hero card |
| `/experiments/:id` | `ExperimentContainer` | Dynamic route loading the registered experiment component inside `<ExperimentShell />` |
| `/experiments/:id?state=...` | `ExperimentContainer` | Supports shareable seed/state queries (e.g. `?seed=83942` for Planet Generator) |
| `/about` | `AboutPage` | Platform philosophy, original credits, tech stack details, and easter egg triggers |
| `*` | `NotFoundPage` | Playful interactive 404 page featuring a micro particle black-hole physics mini-game |

---

## 3. Data Flow & Registry Architecture

### 3.1 Metadata Contract (`src/data/experiments.json`)
The catalog is strictly data-driven to ensure new experiments can be added without mutating layout code:

```json
[
  {
    "id": "deep-ocean",
    "title": "Into the Deep",
    "description": "Descend into the abyss and discover strange bioluminescent creatures of the deep ocean.",
    "category": "science",
    "tags": ["ocean", "biology", "depth", "interactive"],
    "route": "/experiments/deep-ocean",
    "featured": true,
    "accentColor": "#0A84FF",
    "secondaryColor": "#002B49",
    "previewType": "canvas-particles",
    "difficulty": "Easy",
    "estimatedTime": "3 min",
    "badge": "Flagship",
    "createdDate": "2026-08-19"
  }
]
```

### 3.2 Dynamic Import Flow
```typescript
// Lazy component lookup map
export const experimentComponents: Record<string, React.LazyExoticComponent<any>> = {
  'deep-ocean': React.lazy(() => import('../experiments/deep-ocean/DeepOcean')),
  'scale-universe': React.lazy(() => import('../experiments/scale-universe/ScaleUniverse')),
  'human-timeline': React.lazy(() => import('../experiments/human-timeline/HumanTimeline')),
  'gravity-playground': React.lazy(() => import('../experiments/gravity-playground/GravityPlayground')),
  'perfect-shape': React.lazy(() => import('../experiments/perfect-shape/PerfectShape')),
  'planet-generator': React.lazy(() => import('../experiments/planet-generator/PlanetGenerator')),
  'infinite-canvas': React.lazy(() => import('../experiments/infinite-canvas/InfiniteCanvas')),
  'color-psychology': React.lazy(() => import('../experiments/color-psychology/ColorPsychology')),
  'weather-simulator': React.lazy(() => import('../experiments/weather-simulator/WeatherSimulator')),
  'particle-playground': React.lazy(() => import('../experiments/particle-playground/ParticlePlayground')),
  'time-machine': React.lazy(() => import('../experiments/time-machine/TimeMachine')),
  'sound-visualizer': React.lazy(() => import('../experiments/sound-visualizer/SoundVisualizer')),
};
```

---

## 4. State Management Taxonomy (Zustand Stores)

1. **Global App Store (`useAppStore`)**:
   - `theme`: `'light' | 'dark'`
   - `soundEnabled`: `boolean`
   - `reducedMotion`: `boolean`
   - `customCursorEnabled`: `boolean`
   - `searchOpen`: `boolean`
   - `commandPaletteOpen`: `boolean`

2. **Discovery & Favorites Store (`useUserStore`)**:
   - `visitedExperiments`: `Set<string>` (persisted to localStorage)
   - `favoriteExperiments`: `Set<string>` (persisted to localStorage)
   - `discoveryProgress`: `number` (percentage of total catalog explored)
   - `unlockedEasterEggs`: `string[]`

3. **Active Experiment Store (`useExperimentStore`)**:
   - `currentExperimentId`: `string | null`
   - `isLoading`: `boolean`
   - `loadingProgress`: `number`
   - `hasError`: `boolean`
   - `fullscreen`: `boolean`

---

## 5. Taxonomy & Discovery Categories
* `All` (Default)
* `Science & Nature`
* `Physics & Gravity`
* `Visual & Creative`
* `Games & Challenges`
* `Generators & Tools`
* `Audio & Sound`
