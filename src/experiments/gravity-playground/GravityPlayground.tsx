import React, { useEffect, useRef, useState } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { RotateCcw, Play, Pause, Trash2, Plus, Sparkles, Grid } from 'lucide-react';

interface Body {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  radius: number;
  color: string;
  name?: string;
  trail: { x: number; y: number }[];
}

export const GravityPlayground: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bodiesRef = useRef<Body[]>([]);
  const nextIdRef = useRef(1);

  const [gravityG, setGravityG] = useState(1.0);
  const [showGrid, setShowGrid] = useState(true);
  const [showAuras, setShowAuras] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [spawnMass, setSpawnMass] = useState(50);
  const [bodyCount, setBodyCount] = useState(3);

  // Drag-to-launch state
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const currentDragRef = useRef<{ x: number; y: number } | null>(null);

  // Preset Systems
  const loadPreset = (presetName: 'solar' | 'binary' | 'threeBody' | 'galaxy') => {
    sound.playPop();
    const w = canvasRef.current?.width || window.innerWidth;
    const h = canvasRef.current?.height || window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;

    if (presetName === 'solar') {
      bodiesRef.current = [
        { id: nextIdRef.current++, x: cx, y: cy, vx: 0, vy: 0, mass: 2500, radius: 26, color: '#FFD60A', name: 'Star Sun', trail: [] },
        { id: nextIdRef.current++, x: cx + 110, y: cy, vx: 0, vy: 4.8, mass: 15, radius: 8, color: '#A1A1AA', name: 'Mercury', trail: [] },
        { id: nextIdRef.current++, x: cx + 175, y: cy, vx: 0, vy: 3.8, mass: 35, radius: 11, color: '#0A84FF', name: 'Earth', trail: [] },
        { id: nextIdRef.current++, x: cx + 250, y: cy, vx: 0, vy: 3.1, mass: 25, radius: 9, color: '#EF4444', name: 'Mars', trail: [] },
        { id: nextIdRef.current++, x: cx - 340, y: cy, vx: 0, vy: -2.7, mass: 120, radius: 18, color: '#F97316', name: 'Jupiter', trail: [] },
      ];
    } else if (presetName === 'binary') {
      bodiesRef.current = [
        { id: nextIdRef.current++, x: cx - 100, y: cy, vx: 0, vy: 2.2, mass: 1200, radius: 22, color: '#FF9500', name: 'Star Alpha', trail: [] },
        { id: nextIdRef.current++, x: cx + 100, y: cy, vx: 0, vy: -2.2, mass: 1200, radius: 22, color: '#38BDF8', name: 'Star Beta', trail: [] },
        { id: nextIdRef.current++, x: cx, y: cy - 220, vx: 3.2, vy: 0, mass: 30, radius: 10, color: '#30D158', name: 'Planet Gamma', trail: [] },
      ];
    } else if (presetName === 'threeBody') {
      const dist = 140;
      bodiesRef.current = [
        { id: nextIdRef.current++, x: cx, y: cy - dist, vx: 2.1, vy: 0, mass: 900, radius: 20, color: '#FF375F', name: 'Body A', trail: [] },
        { id: nextIdRef.current++, x: cx - dist * 0.866, y: cy + dist * 0.5, vx: -1.05, vy: -1.8, mass: 900, radius: 20, color: '#BF5AF2', name: 'Body B', trail: [] },
        { id: nextIdRef.current++, x: cx + dist * 0.866, y: cy + dist * 0.5, vx: -1.05, vy: 1.8, mass: 900, radius: 20, color: '#64D2FF', name: 'Body C', trail: [] },
      ];
    } else if (presetName === 'galaxy') {
      const list: Body[] = [
        { id: nextIdRef.current++, x: cx, y: cy, vx: 0, vy: 0, mass: 4000, radius: 30, color: '#FFD60A', name: 'Supermassive Core', trail: [] },
      ];
      for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = 80 + Math.random() * 260;
        const speed = Math.sqrt((1.0 * 4000) / r) * (0.85 + Math.random() * 0.3);
        list.push({
          id: nextIdRef.current++,
          x: cx + Math.cos(angle) * r,
          y: cy + Math.sin(angle) * r,
          vx: -Math.sin(angle) * speed,
          vy: Math.cos(angle) * speed,
          mass: Math.random() * 30 + 10,
          radius: Math.random() * 5 + 6,
          color: ['#0A84FF', '#30D158', '#FF9F0A', '#BF5AF2', '#64D2FF'][Math.floor(Math.random() * 5)],
          trail: [],
        });
      }
      bodiesRef.current = list;
    }
    setBodyCount(bodiesRef.current.length);
  };

  const clearAll = () => {
    sound.playClick(800);
    bodiesRef.current = [];
    setBodyCount(0);
  };

  useEffect(() => {
    loadPreset('solar');

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      // Dark Spacetime canvas background
      ctx.fillStyle = '#060913';
      ctx.fillRect(0, 0, width, height);

      const bodies = bodiesRef.current;

      // 1. Render Spacetime Warping Wireframe Grid
      if (showGrid) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)'; // Glowing cyan wireframe
        ctx.lineWidth = 1;

        const gridSize = 40;
        const cols = Math.ceil(width / gridSize) + 1;
        const rows = Math.ceil(height / gridSize) + 1;

        // Compute warped mesh points
        const gridPoints: { x: number; y: number }[][] = [];

        for (let r = 0; r <= rows; r++) {
          gridPoints[r] = [];
          for (let c = 0; c <= cols; c++) {
            const ox = c * gridSize;
            const oy = r * gridSize;

            let wx = ox;
            let wy = oy;

            // Spacetime displacement due to mass gravity
            for (let i = 0; i < bodies.length; i++) {
              const b = bodies[i];
              const dx = b.x - ox;
              const dy = b.y - oy;
              const distSq = dx * dx + dy * dy + 400;
              const dist = Math.sqrt(distSq);

              const pull = Math.min(18, (b.mass * 12) / distSq);
              wx += (dx / dist) * pull;
              wy += (dy / dist) * pull;
            }

            gridPoints[r][c] = { x: wx, y: wy };
          }
        }

        // Draw horizontal wireframe grid lines
        for (let r = 0; r <= rows; r++) {
          ctx.beginPath();
          for (let c = 0; c <= cols; c++) {
            const p = gridPoints[r][c];
            if (c === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }

        // Draw vertical wireframe grid lines
        for (let c = 0; c <= cols; c++) {
          ctx.beginPath();
          for (let r = 0; r <= rows; r++) {
            const p = gridPoints[r][c];
            if (r === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }
      }

      // 2. Physics Gravity Integration
      if (!isPaused) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const b1 = bodies[i];
            const b2 = bodies[j];

            const dx = b2.x - b1.x;
            const dy = b2.y - b1.y;
            const distSq = dx * dx + dy * dy + 150; // Softening parameter
            const dist = Math.sqrt(distSq);

            const force = (gravityG * b1.mass * b2.mass) / distSq;
            const fx = (force * dx) / dist;
            const fy = (force * dy) / dist;

            b1.vx += fx / b1.mass;
            b1.vy += fy / b1.mass;
            b2.vx -= fx / b2.mass;
            b2.vy -= fy / b2.mass;
          }
        }

        // Update positions & record orbit trails
        bodies.forEach((b) => {
          b.x += b.vx;
          b.y += b.vy;

          b.trail.push({ x: b.x, y: b.y });
          if (b.trail.length > 40) b.trail.shift();
        });
      }

      // 3. Draw Orbit Trails
      bodies.forEach((b) => {
        if (b.trail.length > 2) {
          ctx.beginPath();
          ctx.moveTo(b.trail[0].x, b.trail[0].y);
          for (let i = 1; i < b.trail.length; i++) {
            ctx.lineTo(b.trail[i].x, b.trail[i].y);
          }
          ctx.strokeStyle = b.color + '55';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      // 4. Draw Celestial Bodies + Gravity Value in Circle
      bodies.forEach((b) => {
        // Gravitational influence field aura ring
        if (showAuras) {
          const auraRadius = b.radius + Math.sqrt(b.mass) * 3;
          ctx.beginPath();
          ctx.arc(b.x, b.y, auraRadius, 0, Math.PI * 2);
          ctx.strokeStyle = b.color + '33';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Body Glowing Sphere Circle
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = b.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Dark ring border
        ctx.strokeStyle = '#060913';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Exact Gravity / Mass Display Inside or Above Circle
        const gravityText = `G: ${Math.round(b.mass)}`;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (b.radius >= 16) {
          // Display text directly inside large circle
          ctx.fillStyle = '#060913';
          ctx.fillText(gravityText, b.x, b.y);
        } else {
          // Floating pill badge above small circle
          const badgeY = b.y - b.radius - 12;
          ctx.fillStyle = 'rgba(6, 9, 19, 0.85)';
          const textWidth = ctx.measureText(gravityText).width;
          ctx.fillRect(b.x - textWidth / 2 - 4, badgeY - 7, textWidth + 8, 14);

          ctx.strokeStyle = b.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(b.x - textWidth / 2 - 4, badgeY - 7, textWidth + 8, 14);

          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(gravityText, b.x, badgeY);
        }

        if (b.name) {
          ctx.font = 'bold 10px sans-serif';
          ctx.fillStyle = b.color;
          ctx.fillText(b.name, b.x, b.y + b.radius + 12);
        }
      });

      // 5. Draw Interactive Drag Slingshot Launch Arrow
      if (dragStartRef.current && currentDragRef.current) {
        const start = dragStartRef.current;
        const curr = currentDragRef.current;

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = '#30D158';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Preview spawn circle with gravity value
        const radius = Math.max(7, Math.min(26, Math.sqrt(spawnMass) * 1.5));
        ctx.beginPath();
        ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#30D158';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#30D158';
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.font = 'bold 10px monospace';
        ctx.fillStyle = '#060913';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`G: ${spawnMass}`, start.x, start.y);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [gravityG, showGrid, showAuras, isPaused, spawnMass]);

  // Slingshot click & drag handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    dragStartRef.current = { x, y };
    currentDragRef.current = { x, y };
    sound.playClick(1100);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragStartRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      currentDragRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const handleMouseUp = () => {
    if (dragStartRef.current && currentDragRef.current) {
      const start = dragStartRef.current;
      const end = currentDragRef.current;

      const vx = (start.x - end.x) * 0.04;
      const vy = (start.y - end.y) * 0.04;
      const radius = Math.max(7, Math.min(26, Math.sqrt(spawnMass) * 1.5));

      const colors = ['#38BDF8', '#30D158', '#FF9F0A', '#BF5AF2', '#FF375F', '#FACC15'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      bodiesRef.current.push({
        id: nextIdRef.current++,
        x: start.x,
        y: start.y,
        vx,
        vy,
        mass: spawnMass,
        radius,
        color,
        trail: [],
      });

      setBodyCount(bodiesRef.current.length);
      sound.playPop();
    }
    dragStartRef.current = null;
    currentDragRef.current = null;
  };

  return (
    <ExperimentShell
      id="gravity-playground"
      title="Gravity & Orbital Playground"
      category="Physics & Gravity"
      accentColor="#30D158"
      onRestart={() => loadPreset('solar')}
    >
      <div className="relative flex-1 w-full h-[calc(100vh-3.5rem)] bg-[#060913] overflow-hidden flex flex-col select-none">
        {/* Interactive Physics Canvas */}
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="w-full h-full cursor-crosshair"
        />

        {/* Top Floating Control Bar */}
        <div className="absolute top-4 left-6 z-20 bg-slate-950/85 backdrop-blur-xl border border-emerald-400/40 px-4 py-2.5 rounded-full shadow-2xl flex flex-wrap items-center gap-3 text-xs font-mono text-emerald-200">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 font-bold transition-all"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>

          {/* Gravity G Constant Slider */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-emerald-500/30">
            <span className="text-[11px] font-bold text-slate-300">G: {gravityG.toFixed(1)}</span>
            <input
              type="range"
              min="0.1"
              max="2.5"
              step="0.1"
              value={gravityG}
              onChange={(e) => setGravityG(parseFloat(e.target.value))}
              className="w-16 sm:w-20 accent-emerald-400 cursor-pointer"
            />
          </div>

          {/* Spawn Mass Slider */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-cyan-500/30">
            <span className="text-[11px] font-bold text-slate-300">Mass: {spawnMass}</span>
            <input
              type="range"
              min="10"
              max="500"
              step="10"
              value={spawnMass}
              onChange={(e) => setSpawnMass(parseInt(e.target.value))}
              className="w-16 sm:w-20 accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Wireframe Grid Toggle */}
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`flex items-center gap-1 px-3 py-1 rounded-full border transition-all ${
              showGrid
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
            title="Toggle Spacetime Wireframe Grid"
          >
            <Grid className="w-3.5 h-3.5" /> Grid {showGrid ? 'ON' : 'OFF'}
          </button>

          {/* Clear Button */}
          <button
            onClick={clearAll}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-300 transition-colors"
            title="Clear all bodies"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>

        {/* Bottom Preset Systems Bar */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-slate-950/90 backdrop-blur-2xl border border-emerald-400/40 px-5 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-mono">
          <span className="text-slate-400 font-bold hidden sm:inline">Presets:</span>
          <button
            onClick={() => loadPreset('solar')}
            className="px-3 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 font-bold transition-all"
          >
            ☀️ Solar System
          </button>
          <button
            onClick={() => loadPreset('binary')}
            className="px-3 py-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-300 font-bold transition-all"
          >
            🌀 Binary Stars
          </button>
          <button
            onClick={() => loadPreset('threeBody')}
            className="px-3 py-1 rounded-xl bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 font-bold transition-all"
          >
            🪐 3-Body Chaos
          </button>
          <button
            onClick={() => loadPreset('galaxy')}
            className="px-3 py-1 rounded-xl bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-300 font-bold transition-all"
          >
            🌌 Galaxy Swarm
          </button>
        </div>

        {/* Bottom-right Slingshot Instructions */}
        <div className="absolute bottom-6 right-6 z-10 text-[11px] font-mono text-slate-400 bg-slate-950/70 border border-slate-800 px-3 py-1.5 rounded-full hidden md:block">
          💡 Click & Drag to slingshot launch a new planet
        </div>
      </div>
    </ExperimentShell>
  );
};

export default GravityPlayground;
