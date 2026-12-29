# Phase 0 Documentation: Animation & Motion Principles

## 1. Core Motion Philosophy
Animations in **WonderLab** serve three fundamental roles:
1. **Anticipation & Feedback**: Letting the user know an element is interactive before and after touch.
2. **Spatial Continuity**: Guiding the user's eye seamlessly from the discovery grid into an immersive experiment.
3. **Ambient Life**: Ensuring the platform feels alive even when idle through subtle background physics and ambient particle movements.

---

## 2. Shared Layout Transitions (Framer Motion Orchestration)

### 2.1 Card-to-Experiment Expansion
When a card is selected, Framer Motion's `layoutId` mechanism bridges the card thumbnail into the full-screen experiment viewport:

```tsx
// Homepage Card
<motion.div
  layoutId={`experiment-card-${id}`}
  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
  onClick={() => navigate(`/experiments/${id}`)}
>
  <motion.h3 layoutId={`experiment-title-${id}`}>{title}</motion.h3>
</motion.div>

// Experiment Shell Page
<motion.div
  layoutId={`experiment-card-${id}`}
  className="experiment-fullscreen-shell"
>
  <motion.h3 layoutId={`experiment-title-${id}`}>{title}</motion.h3>
</motion.div>
```

### 2.2 Page Transition Variants
- **Fade & Scale**: Grid cards stagger into view upon initial load (`staggerChildren: 0.05s`).
- **Shared Morph**: Background accent colors morph smoothly (`transition: color 0.4s ease-out`).

---

## 3. Dynamic Ambient Background System (`<AmbientBackground />`)

### 3.1 Physics & Particle Emitter Mechanics
The homepage background hosts a zero-friction HTML5 2D Canvas ambient layer:
- **Particle Count**: 50 floating nodes (desktop), 25 (mobile).
- **Behavior**: Nodes float according to Simplex Noise field vectors:
  $$\theta = \text{Noise}(x \cdot 0.002, y \cdot 0.002, t \cdot 0.0005) \cdot 2\pi$$
  $$v_x = \cos(\theta) \cdot v_{\text{base}}, \quad v_y = \sin(\theta) \cdot v_{\text{base}}$$
- **Mouse Repulsion**: When mouse moves within a 150px radius, nodes accelerate away along the radial vector with damping.

---

## 4. Physics Engine & Math Curves

### 4.1 Spring Motion Profiles
- **Snappy UI Feedback**: `stiffness: 400, damping: 28, mass: 0.8` (Buttons, Cursor tooltips).
- **Fluid Card Tilting**: `stiffness: 200, damping: 20, mass: 1` (3D perspective cards).
- **Gentle Environmental Transitions**: `stiffness: 100, damping: 18, mass: 1.2` (Background color shifts).

### 4.2 Framer Motion Spring Config Reference
```typescript
export const MOTION_SPRINGS = {
  snappy: { type: 'spring', stiffness: 400, damping: 28 },
  gentle: { type: 'spring', stiffness: 120, damping: 14 },
  bouncy: { type: 'spring', stiffness: 300, damping: 12 },
  modal:  { type: 'spring', stiffness: 260, damping: 22 },
};
```

---

## 5. Reduced Motion Compliance (`prefers-reduced-motion`)
When `prefers-reduced-motion: reduce` is detected via CSS media query or global app state:
- Spring transforms collapse to standard opacity cross-fades (`duration: 0.15s`).
- Canvas ambient particle velocities are set to zero.
- 3D perspective card tilt is disabled.
- Page transition morphs use simple linear fades.
