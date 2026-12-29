import React, { useEffect, useRef, useState } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { Magnet, Shield, Tornado, Zap, Waves, Sparkles, Dna, Orbit, Sliders, Play, RotateCcw } from 'lucide-react';

type ForceMode = 'attractor' | 'repulsor' | 'vortex' | 'constellation' | 'fluid' | 'fireworks' | 'helix' | 'rings';

interface ForceModeDef {
  id: ForceMode;
  name: string;
  icon: string;
  color: string;
  desc: string;
}

const FORCE_MODES: ForceModeDef[] = [
  { id: 'attractor', name: 'Gravity Attractor', icon: '🧲', color: '#FF2D55', desc: 'Gravitational singularity pulls particles into orbital swings' },
  { id: 'repulsor', name: 'Force Repulsor', icon: '💨', color: '#38BDF8', desc: 'Kinetic shockwave shield pushes particles away at high velocity' },
  { id: 'vortex', name: 'Cosmic Vortex', icon: '🌀', color: '#BF5AF2', desc: 'Angular momentum spins particles in a high-speed whirlpool' },
  { id: 'constellation', name: 'Neural Web', icon: '⚡', color: '#30D158', desc: 'Proximity laser lines connect neighboring particles into neural webs' },
  { id: 'fluid', name: 'Fluid Currents', icon: '🌊', color: '#00F2FE', desc: 'Curl noise vector currents simulate turbulent fluid caustics' },
  { id: 'fireworks', name: 'Fireworks Burst', icon: '🎆', color: '#FF9500', desc: 'Clicking triggers explosive radiant particle bursts and trails' },
  { id: 'helix', name: 'DNA Helix Wave', icon: '🧬', color: '#FF375F', desc: 'Harmonic sine/cosine oscillators weave double-helix streams' },
  { id: 'rings', name: 'Celestial Rings', icon: '🪐', color: '#FFD60A', desc: 'Particles lock into pulsating concentric orbital planetary rings' },
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life?: number;
  maxLife?: number;
  baseX?: number;
  baseY?: number;
  phase?: number;
}

export const ParticlePlayground: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, isDown: false });

  const [activeMode, setActiveMode] = useState<ForceMode>('attractor');
  const [particleCount, setParticleCount] = useState<number>(800);
  const [trailEffect, setTrailEffect] = useState<number>(0.25); // Alpha fade
  const [forceRadius, setForceRadius] = useState<number>(180);

  const particlesRef = useRef<Particle[]>([]);

  const activeDef = FORCE_MODES.find((m) => m.id === activeMode) || FORCE_MODES[0];

  const initParticles = () => {
    sound.playPop();
    const canvas = canvasRef.current;
    const w = canvas?.width || window.innerWidth;
    const h = canvas?.height || window.innerHeight;

    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      radius: Math.random() * 2.2 + 1.2,
      color: activeDef.color,
      alpha: Math.random() * 0.5 + 0.5,
      phase: Math.random() * Math.PI * 2,
    }));
  };

  useEffect(() => {
    initParticles();
  }, [particleCount, activeMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const render = () => {
      time += 0.02;
      const width = canvas.width;
      const height = canvas.height;

      // Trail fade background
      ctx.fillStyle = `rgba(5, 8, 18, ${trailEffect})`;
      ctx.fillRect(0, 0, width, height);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const isDown = mouseRef.current.isDown;
      const particles = particlesRef.current;

      // 1. Physics Mode Integrations
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const dx = mx - p.x;
        const dy = my - p.y;
        const dist = Math.hypot(dx, dy);

        switch (activeMode) {
          case 'attractor': {
            // Gravity well pull toward cursor
            if (dist < forceRadius && dist > 5) {
              const force = (forceRadius - dist) / forceRadius;
              const multiplier = isDown ? 8 : 3.5;
              p.vx += (dx / dist) * force * multiplier * 0.15;
              p.vy += (dy / dist) * force * multiplier * 0.15;
            }
            p.vx *= 0.96;
            p.vy *= 0.96;
            break;
          }

          case 'repulsor': {
            // Kinetic forcefield shield
            if (dist < forceRadius && dist > 1) {
              const force = (forceRadius - dist) / forceRadius;
              const multiplier = isDown ? 14 : 7;
              p.vx -= (dx / dist) * force * multiplier * 0.2;
              p.vy -= (dy / dist) * force * multiplier * 0.2;
            }
            p.vx *= 0.95;
            p.vy *= 0.95;
            break;
          }

          case 'vortex': {
            // Angular whirlpool rotation
            if (dist < forceRadius + 60 && dist > 10) {
              const angle = Math.atan2(dy, dx) + Math.PI / 2;
              const speed = ((forceRadius + 60 - dist) / forceRadius) * (isDown ? 7 : 3.8);
              p.vx += Math.cos(angle) * speed * 0.12 + (dx / dist) * 0.08;
              p.vy += Math.sin(angle) * speed * 0.12 + (dy / dist) * 0.08;
            }
            p.vx *= 0.97;
            p.vy *= 0.97;
            break;
          }

          case 'constellation': {
            // Drift + mild attraction
            if (dist < forceRadius) {
              p.vx += (dx / dist) * 0.05;
              p.vy += (dy / dist) * 0.05;
            }
            p.vx *= 0.98;
            p.vy *= 0.98;
            break;
          }

          case 'fluid': {
            // Perlin curl noise currents
            const noise = Math.sin(p.x * 0.005 + time) + Math.cos(p.y * 0.005 + time);
            p.vx += Math.cos(noise * Math.PI) * 0.2;
            p.vy += Math.sin(noise * Math.PI) * 0.2;
            if (dist < forceRadius) {
              p.vx += (dx / dist) * 0.3;
              p.vy += (dy / dist) * 0.3;
            }
            p.vx *= 0.95;
            p.vy *= 0.95;
            break;
          }

          case 'helix': {
            // Double helix harmonic oscillator
            const wave = Math.sin(time * 2 + (p.phase || 0)) * 60;
            p.vy += Math.sin(p.x * 0.02 + time) * 0.3;
            if (dist < forceRadius) {
              p.vx += (dx / dist) * 0.2;
              p.vy += ((my + wave - p.y) / forceRadius) * 0.4;
            }
            p.vx *= 0.96;
            p.vy *= 0.96;
            break;
          }

          case 'rings': {
            // Orbital ring locking
            const targetR = 70 + (i % 4) * 35;
            if (dist < forceRadius + 100) {
              const rDiff = dist - targetR;
              const angle = Math.atan2(dy, dx) + Math.PI / 2;
              p.vx += Math.cos(angle) * 1.5 - (dx / dist) * rDiff * 0.03;
              p.vy += Math.sin(angle) * 1.5 - (dy / dist) * rDiff * 0.03;
            }
            p.vx *= 0.94;
            p.vy *= 0.94;
            break;
          }

          case 'fireworks': {
            // Drag and gravity
            p.vy += 0.05;
            p.vx *= 0.98;
            p.vy *= 0.98;
            break;
          }
        }

        // Apply velocity & boundary bounce
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) { p.x = 0; p.vx *= -0.8; }
        if (p.x > width) { p.x = width; p.vx *= -0.8; }
        if (p.y < 0) { p.y = 0; p.vy *= -0.8; }
        if (p.y > height) { p.y = height; p.vy *= -0.8; }

        // Render Particle Point
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = activeDef.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = activeDef.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 2. Draw Constellation Laser Connections in Neural Web Mode
      if (activeMode === 'constellation') {
        ctx.lineWidth = 0.75;
        const maxConnectDist = 65;
        for (let i = 0; i < Math.min(particles.length, 400); i++) {
          for (let j = i + 1; j < Math.min(particles.length, 400); j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
            if (d < maxConnectDist) {
              const alpha = (1 - d / maxConnectDist) * 0.45;
              ctx.strokeStyle = `rgba(48, 209, 88, ${alpha})`;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      // 3. Draw Interactive Cursor Influence Ring
      if (mx > 0 && my > 0) {
        ctx.beginPath();
        ctx.arc(mx, my, forceRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `${activeDef.color}44`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(mx, my, isDown ? 16 : 8, 0, Math.PI * 2);
        ctx.fillStyle = `${activeDef.color}88`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeMode, particleCount, trailEffect, forceRadius, activeDef]);

  // Pointer event listeners
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.x = e.clientX - rect.left;
    mouseRef.current.y = e.clientY - rect.top;
  };

  const handlePointerLeave = () => {
    mouseRef.current.x = -1000;
    mouseRef.current.y = -1000;
    mouseRef.current.isDown = false;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    mouseRef.current.isDown = true;
    sound.playClick(1100);

    // Firework burst spawning on click
    if (activeMode === 'fireworks') {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const colors = ['#FFD60A', '#FF375F', '#38BDF8', '#30D158', '#BF5AF2', '#FF9500'];
      for (let i = 0; i < 40; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 3;
        particlesRef.current.push({
          x: clickX,
          y: clickY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: Math.random() * 3 + 1.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
        });
      }
    }
  };

  const handlePointerUp = () => {
    mouseRef.current.isDown = false;
  };

  return (
    <ExperimentShell
      id="particle-playground"
      title="Particle Force Field Sandbox"
      category="Physics & Gravity"
      accentColor={activeDef.color}
      onRestart={initParticles}
    >
      <div className="relative flex-1 w-full h-[calc(100vh-3.5rem)] bg-[#050812] overflow-hidden flex flex-col select-none">
        {/* Interactive Physics Canvas */}
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="w-full h-full cursor-crosshair"
        />

        {/* Top Control Bar */}
        <div className="absolute top-4 left-6 z-20 bg-slate-950/85 backdrop-blur-xl border border-slate-800 px-4 py-2.5 rounded-full shadow-2xl flex flex-wrap items-center gap-3 text-xs font-mono text-white">
          <div className="flex items-center gap-2">
            <span className="text-base">{activeDef.icon}</span>
            <span className="font-bold" style={{ color: activeDef.color }}>
              {activeDef.name}
            </span>
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          {/* Particle Count Slider */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
            <span className="text-[11px] text-slate-400 font-bold">Particles: {particleCount}</span>
            <input
              type="range"
              min="300"
              max="2000"
              step="100"
              value={particleCount}
              onChange={(e) => setParticleCount(parseInt(e.target.value))}
              className="w-16 sm:w-20 accent-pink-500 cursor-pointer"
            />
          </div>

          {/* Force Radius Slider */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
            <span className="text-[11px] text-slate-400 font-bold">Radius: {forceRadius}px</span>
            <input
              type="range"
              min="80"
              max="350"
              step="10"
              value={forceRadius}
              onChange={(e) => setForceRadius(parseInt(e.target.value))}
              className="w-16 sm:w-20 accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Reset Button */}
          <button
            onClick={initParticles}
            className="p-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Reset Particles"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bottom Mode Selector Bar (8 Force Field Variants) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-[95%] max-w-3xl bg-slate-950/90 backdrop-blur-2xl border border-slate-800 p-3 rounded-3xl shadow-2xl space-y-2">
          <div className="flex items-center justify-between px-2 text-xs font-mono">
            <span className="text-slate-400 font-bold">SELECT FORCE FIELD VARIANT (8 MODES)</span>
            <span className="text-slate-300 hidden md:inline text-[11px]">{activeDef.desc}</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
            {FORCE_MODES.map((mode) => {
              const isSelected = mode.id === activeMode;
              return (
                <button
                  key={mode.id}
                  onClick={() => {
                    sound.playPop();
                    setActiveMode(mode.id);
                  }}
                  onMouseEnter={() => setCursorState('HOVER')}
                  onMouseLeave={() => setCursorState('DEFAULT')}
                  style={{
                    borderColor: isSelected ? mode.color : undefined,
                    boxShadow: isSelected ? `0 0 18px ${mode.color}66` : undefined,
                  }}
                  className={`flex flex-col items-center justify-center p-2.5 min-w-[82px] rounded-2xl border transition-all duration-200 ${
                    isSelected
                      ? 'bg-slate-900 text-white scale-105'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <span className="text-xl mb-1">{mode.icon}</span>
                  <span className="text-[11px] font-bold whitespace-nowrap">{mode.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ExperimentShell>
  );
};

export default ParticlePlayground;
