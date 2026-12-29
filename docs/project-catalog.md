# Phase 0 Documentation: Original Project Catalog (12 Web Experiments)

## 1. Catalog Overview
All experiments in **WonderLab** are 100% original, educational, interactive, and visually distinct. Below are the detailed specifications for the initial launch catalog of 12 web experiments.

---

## 2. Detailed Experiment Specifications

### 1. Into the Deep (Deep Ocean Explorer)
* **Category**: Science & Nature
* **Route**: `/experiments/deep-ocean`
* **Mechanics**: Vertical depth scrolling from 0m (sunlight zone) down to 11,000m (Mariana Trench - Hadal zone).
* **Visuals**: Dynamic depth color gradients, procedural sunlight rays, bioluminescent particle rendering, interactive marine creatures (jellyfish, anglerfish, giant squid, siphonophores).
* **Interactions**: Click/tap creatures to trigger bioluminescent flashes, inspect anatomical facts, swim alongside particle schools.
* **Tech**: Canvas 2D / WebGL particle shader, Web Audio ambient underwater sound synthesis.

### 2. Scale of the Cosmos (Scale of Universe)
* **Category**: Science & Nature
* **Route**: `/experiments/scale-universe`
* **Mechanics**: Exponential log-scale zoom slider (\(10^{-35}\)m quantum Planck length to \(10^{26}\)m observable universe).
* **Visuals**: Seamless vector & canvas objects scaling dynamically with smooth spatial positioning.
* **Interactions**: Drag slider, mouse wheel zoom, click items (quarks, DNA, insects, skyscrapers, planets, nebulae) to examine real scale metrics.
* **Tech**: Canvas 2D / Framer Motion transform scaling.

### 3. Human Timeline & Milestones
* **Category**: History & Visualization
* **Route**: `/experiments/human-timeline`
* **Mechanics**: Horizontal interactive timeline traversing key technological, scientific, and cultural human milestones (fire, writing, printing press, industrial revolution, internet, AI).
* **Visuals**: Animated branching milestone nodes with historical illustrations and data popups.
* **Interactions**: Drag timeline, filter categories, play historical progression simulation.
* **Tech**: Framer Motion SVG path draw & layout morphing.

### 4. Gravity & Orbital Playground
* **Category**: Physics & Gravity
* **Route**: `/experiments/gravity-playground`
* **Mechanics**: 2D N-body gravitational physics sandbox.
* **Visuals**: Particle orbits, gravity well heatmaps, velocity trails.
* **Interactions**: Click-drag to spawn celestial bodies with velocity vectors, adjust gravity constant \(G\), toggle collision merging, change planet mass.
* **Tech**: Custom Verlet / RK4 physics integration engine on Canvas 2D.

### 5. Perfect Shape Precision Challenge
* **Category**: Games & Challenges
* **Route**: `/experiments/perfect-shape`
* **Mechanics**: Player draws a circle or custom shape on a blank canvas.
* **Visuals**: Real-time path tracking, radial deviation heatmaps, accuracy score explosion.
* **Interactions**: Draw with mouse/touch; algorithm evaluates circularity score (\%\), symmetry, and closure gap.
* **Tech**: Geometric Fourier / least-squares circle fitting algorithms.

### 6. Procedural Planet Synthesizer
* **Category**: Generators & Tools
* **Route**: `/experiments/planet-generator`
* **Mechanics**: Generates unique procedural 3D planets with customizable parameters (atmosphere, ocean level, terrain roughness, biome colors, ring systems).
* **Visuals**: Rotating 3D procedural planet with atmosphere glow shader.
* **Interactions**: Sliders for climate, random seed reroll (`?seed=...`), high-res image export, shareable URLs.
* **Tech**: React Three Fiber (R3F) / Three.js custom procedural simplex noise shaders.

### 7. Infinite Creative Canvas
* **Category**: Visual & Creative
* **Route**: `/experiments/infinite-canvas`
* **Mechanics**: Infinite pan & zoom drawing board.
* **Visuals**: Vector stroke engine, sticky note nodes, particle brushes.
* **Interactions**: Pan with middle click / two-finger swipe, draw with multi-color brushes, connect nodes with elastic lines.
* **Tech**: HTML5 Canvas matrix transformation transform matrix engine.

### 8. Color Psychology & Perception Matrix
* **Category**: Visual & Creative
* **Route**: `/experiments/color-psychology`
* **Mechanics**: Interactive exploration of color theory, optical illusions, RGB/HSL space, contrast accessibility, and emotional mood mappings.
* **Visuals**: Dynamic color wheels, optical illusion grids, color contrast testers.
* **Interactions**: Drag color pickers, toggle surrounding contexts to reveal optical color shifting tricks.
* **Tech**: React state & CSS custom properties dynamic engine.

### 9. Atmospheric Weather Simulator
* **Category**: Physics & Nature
* **Route**: `/experiments/weather-simulator`
* **Mechanics**: Real-time particle weather simulation (rain, snow, thunderstorms, fog, tornadoes, sunbeams).
* **Visuals**: Dynamic sky color gradients, lightning stroke generators, rain drop splashing physics.
* **Interactions**: Tweak temperature, humidity, wind direction/speed, and precipitation rate sliders.
* **Tech**: GPU-accelerated Canvas particle system + Web Audio rain/wind synthesizers.

### 10. Particle Physics Sandbox
* **Category**: Physics & Gravity
* **Route**: `/experiments/particle-playground`
* **Mechanics**: High-performance 10,000+ particle attraction/repulsion sandbox.
* **Visuals**: Fluid particle velocity color gradients, shockwaves.
* **Interactions**: Place force attractors, repellers, vortices, adjust viscosity & particle lifetime.
* **Tech**: WebGL / Canvas 2D spatial hash grid optimization.

### 11. Interactive Time Machine
* **Category**: History & Visual
* **Route**: `/experiments/time-machine`
* **Mechanics**: Temporal dial allowing users to jump between eras (Jurassic, Ancient Egypt, Renaissance, Cyberpunk 2099).
* **Visuals**: Stylized retro-futuristic UI, era-specific animated illustrations and trivia.
* **Interactions**: Turn dial, inspect artifact cards, listen to era soundscapes.
* **Tech**: Framer Motion 3D dial turn & audio cross-faders.

### 12. Web Audio Sound Visualizer
* **Category**: Audio & Sound
* **Route**: `/experiments/sound-visualizer`
* **Mechanics**: Real-time audio frequency and waveform visualizer supporting microphone input, preset synth loops, or custom audio files.
* **Visuals**: Circular frequency bars, 3D audio landscape waves, particle beat pulses.
* **Interactions**: Select audio tracks, adjust FFT size, tweak visualizer color modes.
* **Tech**: Web Audio API `AnalyserNode` + Canvas 2D / R3F spectrum renderer.
