import React, { useState, useEffect, useRef } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { Info, X, ChevronDown, Sparkles, Thermometer, ShieldAlert, Compass, Target } from 'lucide-react';

interface SeaCreature {
  id: string;
  name: string;
  depthMeters: number;
  zone: string;
  fact: string;
  size: string;
  color: string;
  iconSvg: string;
  temp: string;
  pressure: string;
}

const CREATURES: SeaCreature[] = [
  {
    id: 'clownfish',
    name: 'Anemone Clownfish',
    depthMeters: 15,
    zone: 'Epipelagic (Sunlight Zone)',
    fact: 'Clownfish form mutualistic relationships with sea anemones, protecting each other from predators.',
    size: '11 cm',
    color: '#FF7A00',
    iconSvg: '🐠',
    temp: '26°C',
    pressure: '2.5 atm',
  },
  {
    id: 'sea-turtle',
    name: 'Green Sea Turtle',
    depthMeters: 80,
    zone: 'Epipelagic (Sunlight Zone)',
    fact: 'Sea turtles navigate thousands of miles across open oceans using Earth’s magnetic field.',
    size: '1.5 meters',
    color: '#10B981',
    iconSvg: '🐢',
    temp: '22°C',
    pressure: '9 atm',
  },
  {
    id: 'great-white',
    name: 'Great White Shark',
    depthMeters: 220,
    zone: 'Mesopelagic (Twilight Zone)',
    fact: 'Sharks have electroreceptors (Ampullae of Lorenzini) that can detect electricity from heartbeats.',
    size: '6 meters',
    color: '#38BDF8',
    iconSvg: '🦈',
    temp: '14°C',
    pressure: '23 atm',
  },
  {
    id: 'giant-jellyfish',
    name: 'Bioluminescent Moon Jelly',
    depthMeters: 550,
    zone: 'Mesopelagic (Twilight Zone)',
    fact: 'Jellyfish are 95% water and have survived in oceans for over 500 million years without a brain.',
    size: '40 cm',
    color: '#818CF8',
    iconSvg: '🪼',
    temp: '8°C',
    pressure: '56 atm',
  },
  {
    id: 'anglerfish',
    name: 'Deep-Sea Anglerfish',
    depthMeters: 1200,
    zone: 'Bathypelagic (Midnight Zone)',
    fact: 'Female anglerfish attract prey in total darkness using a bioluminescent glowing lure packed with symbiotic bacteria.',
    size: '20 cm',
    color: '#F59E0B',
    iconSvg: '🎣',
    temp: '4°C',
    pressure: '121 atm',
  },
  {
    id: 'colossal-squid',
    name: 'Colossal Squid',
    depthMeters: 2200,
    zone: 'Bathypelagic (Midnight Zone)',
    fact: 'Possesses the largest eyes in the animal kingdom, measuring up to 27 cm (11 inches) across.',
    size: '14 meters',
    color: '#EF4444',
    iconSvg: '🦑',
    temp: '3°C',
    pressure: '221 atm',
  },
  {
    id: 'abyssal-grenadier',
    name: 'Abyssal Grenadier',
    depthMeters: 5000,
    zone: 'Abyssopelagic (The Abyss)',
    fact: 'Thrives in pitch-black freezing waters under immense crushing pressure over 500 atmospheres.',
    size: '1 meter',
    color: '#C084FC',
    iconSvg: '🐟',
    temp: '2°C',
    pressure: '501 atm',
  },
  {
    id: 'hadal-amphipod',
    name: 'Mariana Hadal Amphipod',
    depthMeters: 10890,
    zone: 'Hadalpelagic (Hadal Trench)',
    fact: 'Lives at the bottom of Challenger Deep (10,935m depth). Uses specialized proteins to prevent cellular collapse under pressure.',
    size: '5 cm',
    color: '#F43F5E',
    iconSvg: '🦐',
    temp: '1°C',
    pressure: '1,090 atm',
  },
];

const ZONES = [
  { name: 'Epipelagic Zone (Sunlight)', startM: 0, endM: 200, color: '#00A8E8' },
  { name: 'Mesopelagic Zone (Twilight)', startM: 200, endM: 1000, color: '#003459' },
  { name: 'Bathypelagic Zone (Midnight)', startM: 1000, endM: 4000, color: '#00172D' },
  { name: 'Abyssopelagic Zone (The Abyss)', startM: 4000, endM: 6000, color: '#090514' },
  { name: 'Hadalpelagic Zone (Mariana Trench)', startM: 6000, endM: 11000, color: '#0F010A' },
];

export const DeepOcean: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);
  const [scrollDepth, setScrollDepth] = useState(0);
  const [pointerDepth, setPointerDepth] = useState<number | null>(null);
  const [cursorY, setCursorY] = useState<number | null>(null);
  const [selectedCreature, setSelectedCreature] = useState<SeaCreature | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const maxDepth = 11000;

  // Power scale mapping to prevent cards overlapping in shallow water
  const getDepthPercent = (dMeters: number) => {
    if (dMeters <= 0) return 0;
    const normalized = Math.pow(dMeters / maxDepth, 0.42);
    return normalized * 94; // map 0% -> 94% height
  };

  const getMetersFromScrollRatio = (ratio: number) => {
    if (ratio <= 0) return 0;
    const normalizedMeters = Math.pow(Math.min(1, Math.max(0, ratio)), 1 / 0.42);
    return Math.round(normalizedMeters * maxDepth);
  };

  // Handle scroll depth calculation
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const scrollRatio = el.scrollTop / (el.scrollHeight - el.clientHeight);
    const calculatedDepth = getMetersFromScrollRatio(scrollRatio);
    setScrollDepth(calculatedDepth);
  };

  // Handle live pointer move depth tracking across ocean viewport
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const relY = e.clientY - rect.top; // Relative Y inside current viewport
    const absY = container.scrollTop + relY; // Y position in 6500px track
    const totalH = container.scrollHeight;
    const ratio = Math.min(1, Math.max(0, absY / totalH));

    const liveDepth = getMetersFromScrollRatio(ratio);
    setPointerDepth(liveDepth);
    setCursorY(relY);
  };

  const handlePointerLeave = () => {
    setPointerDepth(null);
    setCursorY(null);
  };

  // Active depth prioritizes live pointer depth if mouse is hovering over ocean viewport
  const activeDepth = pointerDepth !== null ? pointerDepth : scrollDepth;

  // Temperature & Pressure calculation based on active depth
  const temperature = Math.max(1, (26 - (activeDepth / 1000) * 4.5)).toFixed(1);
  const pressureAtm = Math.round(1 + (activeDepth / 10));

  // Dynamic Multi-layered Ocean Gradient
  const getOceanBgStyle = (d: number) => {
    if (d < 200) {
      return 'linear-gradient(180deg, #00B4D8 0%, #0077B6 40%, #03045E 100%)';
    } else if (d < 1000) {
      return 'linear-gradient(180deg, #03045E 0%, #020122 50%, #08071A 100%)';
    } else if (d < 4000) {
      return 'linear-gradient(180deg, #08071A 0%, #050410 50%, #0B081C 100%)';
    } else if (d < 6000) {
      return 'linear-gradient(180deg, #0B081C 0%, #080312 50%, #12031B 100%)';
    } else {
      return 'linear-gradient(180deg, #12031B 0%, #0A0110 50%, #050009 100%)';
    }
  };

  // Canvas Engine: Underwater God Rays, Bubbles, Caustics, and Bioluminescence
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle pre-allocation
    const bubbles = Array.from({ length: 30 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3 + 1.5,
      vy: Math.random() * 1.2 + 0.6,
      wobble: Math.random() * Math.PI * 2,
    }));

    const biolumNodes = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 4 + 2,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      hue: Math.floor(Math.random() * 120 + 170), // Cyan to Violet
      pulse: Math.random() * Math.PI * 2,
    }));

    let t = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      t += 0.02;

      // 1. Surface God Rays / Light Shafts (Visible near top 0-500m)
      const rayAlpha = Math.max(0, 1 - activeDepth / 600);
      if (rayAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = rayAlpha * 0.25;

        for (let i = 0; i < 5; i++) {
          const rayX = (width / 4) * i + Math.sin(t + i) * 40;
          const grad = ctx.createLinearGradient(rayX, 0, rayX + 120, height * 0.8);
          grad.addColorStop(0, 'rgba(186, 230, 253, 0.6)');
          grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.beginPath();
          ctx.moveTo(rayX - 30, 0);
          ctx.lineTo(rayX + 100, 0);
          ctx.lineTo(rayX + 220, height);
          ctx.lineTo(rayX - 80, height);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Rising Water Bubbles
      ctx.save();
      bubbles.forEach((b) => {
        b.y -= b.vy;
        b.wobble += 0.03;
        const xOffset = Math.sin(b.wobble) * 12;

        if (b.y < -10) {
          b.y = height + 10;
          b.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(b.x + xOffset, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Shiny Highlight Dot
        ctx.beginPath();
        ctx.arc(b.x + xOffset - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fill();
      });
      ctx.restore();

      // 3. Bioluminescent Glowing Marine Snow
      ctx.save();
      biolumNodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        node.pulse += 0.03;

        if (node.x < 0) node.x = width;
        if (node.x > width) node.x = 0;
        if (node.y < 0) node.y = height;
        if (node.y > height) node.y = 0;

        const glowAlpha = (Math.sin(node.pulse) + 1) * 0.4 + 0.2;
        const radGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.r * 3);
        radGrad.addColorStop(0, `hsla(${node.hue}, 100%, 70%, ${glowAlpha})`);
        radGrad.addColorStop(0.5, `hsla(${node.hue}, 100%, 50%, ${glowAlpha * 0.4})`);
        radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = radGrad;
        ctx.fill();
      });
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [activeDepth]);

  return (
    <ExperimentShell
      id="deep-ocean"
      title="Into the Deep"
      category="Science & Nature"
      accentColor="#00B4D8"
    >
      <div
        className="relative flex-1 w-full overflow-y-auto no-scrollbar transition-all duration-700 select-none"
        style={{ background: getOceanBgStyle(activeDepth) }}
        onScroll={handleScroll}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        ref={containerRef}
      >
        {/* Dynamic Canvas Layer (God Rays, Bubbles, Bioluminescence) */}
        <canvas
          ref={canvasRef}
          className="fixed inset-0 pointer-events-none z-0 opacity-90"
        />

        {/* Laser Sonar Crosshair Line following cursor Y live */}
        {cursorY !== null && (
          <div
            style={{ top: `${cursorY}px` }}
            className="fixed left-0 right-0 h-px bg-cyan-400/40 shadow-[0_0_8px_rgba(34,211,238,0.8)] pointer-events-none z-20 flex items-center justify-start pl-6"
          >
            <span className="text-[10px] font-mono font-bold text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded border border-cyan-500/30 flex items-center gap-1 shadow-md -translate-y-1/2">
              <Target className="w-3 h-3 text-cyan-400 animate-spin-slow" /> Cursor Depth: {activeDepth.toLocaleString()}m
            </span>
          </div>
        )}

        {/* Floating Fixed HUD Ocean Telemetry - UPDATES LIVE WITH CURSOR & SCROLL */}
        <div className="fixed top-20 right-6 z-30 bg-slate-950/85 backdrop-blur-xl border border-cyan-500/40 px-5 py-4 rounded-3xl shadow-2xl flex flex-col items-end pointer-events-none space-y-1 transition-transform duration-150">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-black font-mono text-cyan-400 tracking-tight drop-shadow-[0_0_12px_rgba(34,211,238,0.6)]">
              {activeDepth.toLocaleString()} <span className="text-sm font-bold">m</span>
            </span>
          </div>

          <span className="text-[10px] font-mono text-cyan-200/90 uppercase tracking-wider font-extrabold">
            {activeDepth < 200
              ? 'Epipelagic (Sunlight)'
              : activeDepth < 1000
              ? 'Mesopelagic (Twilight)'
              : activeDepth < 4000
              ? 'Bathypelagic (Midnight)'
              : activeDepth < 6000
              ? 'Abyssopelagic (Abyss)'
              : 'Hadalpelagic (Trench)'}
          </span>

          <div className="pt-2 border-t border-cyan-500/30 flex items-center gap-4 text-[10px] font-mono text-slate-200">
            <span className="flex items-center gap-1">
              <Thermometer className="w-3 h-3 text-cyan-400" /> {temperature}°C
            </span>
            <span className="flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-amber-400" /> {pressureAtm} atm
            </span>
          </div>
        </div>

        {/* Hero Entry Viewport */}
        <div className="h-screen flex flex-col items-center justify-center text-center p-6 relative z-10 space-y-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-cyan-500/20 border-2 border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.4)] animate-bounce">
              <ChevronDown className="w-10 h-10" />
            </div>
            <Sparkles className="w-5 h-5 text-cyan-300 absolute -top-1 -right-1 animate-pulse" />
          </div>

          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-mono font-extrabold uppercase tracking-widest px-4 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-cyan-300 shadow-sm">
              Interactive Oceanography Simulator
            </span>
            <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight drop-shadow-md">
              Descent into the Abyss
            </h2>
            <p className="text-sm sm:text-base text-cyan-100/80 leading-relaxed">
              Move your mouse or scroll down to dive 11,000 meters into Challenger Deep. Live telemetry updates as your cursor moves across depth zones.
            </p>
          </div>
        </div>

        {/* Deep Ocean Scroll Track (6500px height mapped to 11,000m with logarithmic power spacing) */}
        <div className="relative w-full h-[6500px] z-10 px-4 sm:px-12">
          {/* Zone Dividers */}
          {ZONES.map((z) => {
            const topPct = getDepthPercent(z.startM);
            return (
              <div
                key={z.name}
                style={{ top: `${topPct}%` }}
                className="absolute left-0 right-0 border-t border-cyan-400/30 px-6 py-2 flex items-center justify-between text-[11px] font-mono text-cyan-300/80 bg-slate-950/40 backdrop-blur-sm pointer-events-none"
              >
                <span className="flex items-center gap-2 font-bold tracking-wider">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" /> {z.name}
                </span>
                <span>Depth Threshold: {z.startM}m</span>
              </div>
            );
          })}

          {/* Creature Cards with Non-Linear Power Spacing (No Overlapping!) */}
          {CREATURES.map((creature) => {
            const topPercent = getDepthPercent(creature.depthMeters);

            return (
              <div
                key={creature.id}
                style={{ top: `${topPercent}%` }}
                className="absolute left-1/2 -translate-x-1/2 w-full max-w-xl"
              >
                <div
                  onClick={() => {
                    sound.playPop();
                    setSelectedCreature(creature);
                  }}
                  onMouseEnter={() => setCursorState('HOVER', 'INSPECT')}
                  onMouseLeave={() => setCursorState('DEFAULT')}
                  style={{
                    boxShadow: `0 10px 30px -5px ${creature.color}33`,
                    borderColor: `${creature.color}55`,
                  }}
                  className="bg-slate-950/80 backdrop-blur-xl border rounded-3xl p-6 cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-between group"
                >
                  <div className="flex items-center gap-5">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-4xl shadow-inner group-hover:rotate-6 transition-transform duration-300"
                      style={{ backgroundColor: `${creature.color}22` }}
                    >
                      {creature.iconSvg}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                          {creature.name}
                        </h3>
                        <span
                          className="text-[10px] font-mono font-black px-2.5 py-0.5 rounded-full text-white shadow-sm"
                          style={{ backgroundColor: creature.color }}
                        >
                          {creature.depthMeters}m
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-mono">{creature.zone}</p>
                    </div>
                  </div>

                  <span
                    className="p-3 rounded-full text-white transition-all group-hover:scale-110 shadow-md"
                    style={{ backgroundColor: creature.color }}
                  >
                    <Info className="w-5 h-5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Creature Fact Detail Modal */}
        {selectedCreature && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl">
            <div
              style={{ borderColor: `${selectedCreature.color}66` }}
              className="bg-slate-900 border rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl relative animate-fadeIn text-white"
            >
              <button
                onClick={() => setSelectedCreature(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-5xl"
                  style={{ backgroundColor: `${selectedCreature.color}25` }}
                >
                  {selectedCreature.iconSvg}
                </div>
                <div>
                  <h3 className="text-2xl font-black">{selectedCreature.name}</h3>
                  <span
                    className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full text-white inline-block mt-1"
                    style={{ backgroundColor: selectedCreature.color }}
                  >
                    Depth: {selectedCreature.depthMeters.toLocaleString()} meters
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-3">
                <p className="font-medium">{selectedCreature.fact}</p>
                <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 font-mono text-[11px] text-slate-400">
                  <div>Size: <span className="text-white font-bold">{selectedCreature.size}</span></div>
                  <div>Temp: <span className="text-white font-bold">{selectedCreature.temp}</span></div>
                  <div>Pressure: <span className="text-white font-bold">{selectedCreature.pressure}</span></div>
                  <div>Zone: <span className="text-white font-bold">{selectedCreature.zone.split(' ')[0]}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ExperimentShell>
  );
};

export default DeepOcean;
