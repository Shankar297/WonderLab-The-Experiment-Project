# Phase 0 Documentation: Performance Optimization Strategy

## 1. Performance Goals & FPS Targets
- **Desktop Target**: Steady 60 FPS across all interactive canvas rendering and UI transitions.
- **Mobile Target**: 45–60 FPS on iOS (Safari) and Android (Chrome) devices.
- **Initial Bundle Target**: Main entry bundle size under 150 KB gzipped.
- **Lighthouse Scores**: 95+ Performance, 100 Accessibility, 100 Best Practices, 100 SEO.

---

## 2. Rendering Optimization & React Render Safety

### 2.1 State Separation (Zustand vs Ref Mutability)
- High-frequency animation loops (mouse coordinates, frame tickers, canvas particle velocities) **MUST NOT** trigger React state setter hooks (`useState` or Zustand state setters).
- Mouse position coordinates and frame delta times are stored in mutable `useRef` objects or typed buffers (`Float32Array`).
- React state is updated ONLY for low-frequency events (e.g. route transitions, modal opens, sound toggle, category filter changes).

### 2.2 Dynamic Code Splitting & Dynamic Imports
Every experiment is lazy-loaded using `React.lazy()` and Vite dynamic imports (`import()`). Opening an individual experiment downloads only its isolated JavaScript chunk and scoped CSS:

```typescript
const DeepOcean = React.lazy(() => import('../experiments/deep-ocean/DeepOcean'));
```

---

## 3. HTML5 Canvas & WebGL Performance Strategies

### 3.1 Object Pooling (Zero GC Allocation)
In particle-heavy experiments (*Particle Playground*, *Deep Ocean*, *Gravity Playground*), particles are pre-allocated in fixed object pools or typed array buffers (`Float32Array`) to prevent Garbage Collection (GC) pauses during frame updates:

```typescript
class ParticlePool {
  private particles: Float32Array;
  constructor(maxParticles: number) {
    // Stores x, y, vx, vy, life, size for each particle in contiguous memory
    this.particles = new Float32Array(maxParticles * 6);
  }
}
```

### 3.2 Offscreen Canvas & Spatial Hashing
- Static canvas backgrounds (grid lines, ocean depth gradients) are rendered once onto an `OffscreenCanvas` or hidden buffer canvas and blitted onto the main viewport canvas via `drawImage()`.
- Collision detection in *Gravity Playground* uses Spatial Hash Grids (\(\mathcal{O}(N)\) complexity instead of brute-force \(\mathcal{O}(N^2)\)).

---

## 4. Mobile GPU Scoping & Adaptive Quality Scaling
The system detects lower-powered mobile devices or high DPR displays (`window.devicePixelRatio > 2`) and dynamically scales parameters:
- `devicePixelRatio` capped at `Math.min(window.devicePixelRatio, 2)` for WebGL render targets.
- Ambient homepage particles reduced from 50 -> 20.
- Canvas blur filters disabled on mobile viewports.
