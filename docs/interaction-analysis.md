# Phase 0 Documentation: Interaction Analysis & Input Systems

## 1. Interaction Design Philosophy
The core principle of **WonderLab** is **tactile responsiveness**. Every visual element must provide real-time audio-visual feedback when touched, hovered, dragged, or clicked.

---

## 2. Global Custom Cursor System

### 2.1 Cursor States & Visual Transitions
A dynamic React component (`<CustomCursor />`) follows pointer coordinates via `requestAnimationFrame` with lerp smoothing.

| State | Cursor Geometry / Visual | Trigger Condition |
| :--- | :--- | :--- |
| `DEFAULT` | Small 12px fluid dot with faint outer ring | Default viewport position |
| `HOVER` | Ring expands to 36px with blended text ("OPEN" / "VIEW") | Hovering `<ExperimentCard />` or standard buttons |
| `CLICK` | Shrinks to 8px with a pulse ripple | Active `mousedown` / `pointerdown` |
| `DRAG` | Morphing grab hand / horizontal bi-directional arrow | Hovering draggable canvases or sliders |
| `DISCOVER` | Glowing particle ring effect with sparkles | Hovering easter eggs or "I'M FEELING CURIOUS" button |
| `LOADING` | Rotating dashed circle spinner | Dynamic module chunk fetching |

### 2.2 Smooth Pointer Interpolation (Lerp Formula)
To prevent cursor lag while maintaining a smooth fluid feel, position updates use Linear Interpolation:
$$\mathbf{P}_{\text{cursor}}(t) = \mathbf{P}_{\text{cursor}}(t-1) + \alpha \cdot (\mathbf{P}_{\text{mouse}}(t) - \mathbf{P}_{\text{cursor}}(t-1))$$
where \(\alpha \approx 0.18\) for high-responsiveness desktop interaction.

---

## 3. Cards Micro-Interactions Architecture

### 3.1 Dynamic 3D Tilt Mechanics
Each `<ExperimentCard />` calculates normalized relative pointer coordinates:
$$x_{\text{rel}} = \frac{x_{\text{pointer}} - x_{\text{card\_center}}}{w_{\text{card}} / 2}, \quad y_{\text{rel}} = \frac{y_{\text{pointer}} - y_{\text{card\_center}}}{h_{\text{card}} / 2}$$

Rotation angles are applied via inline style transform:
$$\text{rotateY} = x_{\text{rel}} \cdot \text{maxTiltDegrees}, \quad \text{rotateX} = -y_{\text{rel}} \cdot \text{maxTiltDegrees}$$
where \(\text{maxTiltDegrees} = 8^\circ\).

### 3.2 Dynamic Micro-Canvas Preview Engine
Each card hosts an embedded `<canvas>` element executing a lightweight 60 FPS update loop:
- **Deep Ocean Card**: 15 swimming bioluminescent micro-particles reacting to cursor proximity.
- **Gravity Playground Card**: 3 orbiting balls pulling toward the cursor position.
- **Scale of Universe Card**: Concentric pulsing scale rings expanding as cursor approaches.
- **Perfect Shape Card**: Drawing path animation looping endlessly.

---

## 4. Keyboard Navigation & Shortcuts

| Shortcut Key | Global Action | Context |
| :--- | :--- | :--- |
| `Cmd / Ctrl + K` | Opens Command Palette | Anywhere |
| `/` | Focuses Search input on Homepage | Homepage |
| `Esc` | Closes active modal / Returns from Experiment to Homepage | Active Experiment / Modal |
| `R` | Restarts current experiment state | Inside Experiment |
| `F` | Toggles full-screen mode | Inside Experiment |
| `M` | Toggles global sound mute | Anywhere |
| `Tab / Shift+Tab` | Accessible focus ring traversal | All interactive elements |

---

## 5. Touch & Mobile Gesture Mapping

- **Single Tap**: Equivalent to click / selection.
- **Pinch-to-Zoom**: Mapped to experiment scale state (e.g. *Scale of the Universe*, *Infinite Canvas*).
- **Two-Finger Pan / Drag**: Canvas camera displacement without firing single-touch events.
- **Device Tilt (Orientation)**: Optional parallax shift on cards & particle acceleration in *Gravity Playground*.
