import React, { useRef, useState, useEffect } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import confetti from 'canvas-confetti';
import { RotateCcw, Trophy, Sparkles, CheckCircle2, Award } from 'lucide-react';

interface ShapeDef {
  id: string;
  name: string;
  icon: string;
  tip: string;
  color: string;
  generateIdealPoints: (cx: number, cy: number, size: number) => { x: number; y: number }[];
}

const SHAPES: ShapeDef[] = [
  {
    id: 'circle',
    name: 'Circle',
    icon: '⭕',
    tip: 'Draw a smooth, continuous round loop.',
    color: '#FF375F',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const count = 100;
      for (let i = 0; i <= count; i++) {
        const theta = (i / count) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(theta) * size, y: cy + Math.sin(theta) * size });
      }
      return pts;
    },
  },
  {
    id: 'square',
    name: 'Square',
    icon: '⬛',
    tip: 'Draw 4 equal sides with 90° right corners.',
    color: '#0A84FF',
    generateIdealPoints: (cx, cy, size) => {
      const s = size * 0.9;
      return [
        { x: cx - s, y: cy - s },
        { x: cx + s, y: cy - s },
        { x: cx + s, y: cy + s },
        { x: cx - s, y: cy + s },
        { x: cx - s, y: cy - s },
      ];
    },
  },
  {
    id: 'triangle',
    name: 'Triangle',
    icon: '🔺',
    tip: 'Draw 3 equal straight edges with 60° sharp apexes.',
    color: '#30D158',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      for (let i = 0; i <= 3; i++) {
        const theta = -Math.PI / 2 + (i / 3) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(theta) * (size * 1.1), y: cy + Math.sin(theta) * (size * 1.1) });
      }
      return pts;
    },
  },
  {
    id: 'star',
    name: '5-Point Star',
    icon: '⭐',
    tip: 'Draw 5 pointed stellar peaks and inner valleys.',
    color: '#FFD60A',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const points = 5;
      for (let i = 0; i <= points * 2; i++) {
        const r = i % 2 === 0 ? size * 1.1 : size * 0.45;
        const theta = -Math.PI / 2 + (i / (points * 2)) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(theta) * r, y: cy + Math.sin(theta) * r });
      }
      return pts;
    },
  },
  {
    id: 'heart',
    name: 'Heart',
    icon: '❤️',
    tip: 'Draw two symmetric curved lobes meeting at a sharp tip.',
    color: '#FF2D55',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const count = 100;
      for (let i = 0; i <= count; i++) {
        const t = (i / count) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push({ x: cx + (x * size) / 18, y: cy + (y * size) / 18 });
      }
      return pts;
    },
  },
  {
    id: 'hexagon',
    name: 'Hexagon',
    icon: '⬡',
    tip: 'Draw 6 equal symmetrical hexagonal edges.',
    color: '#BF5AF2',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const theta = (i / 6) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(theta) * size, y: cy + Math.sin(theta) * size });
      }
      return pts;
    },
  },
  {
    id: 'octagon',
    name: 'Octagon',
    icon: '🛑',
    tip: 'Draw an 8-sided geometric stop sign polygon.',
    color: '#EF4444',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const theta = Math.PI / 8 + (i / 8) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(theta) * size, y: cy + Math.sin(theta) * size });
      }
      return pts;
    },
  },
  {
    id: 'diamond',
    name: 'Diamond',
    icon: '💎',
    tip: 'Draw a tilted 4-pointed rhombus gemstone.',
    color: '#64D2FF',
    generateIdealPoints: (cx, cy, size) => {
      return [
        { x: cx, y: cy - size * 1.15 },
        { x: cx + size * 0.9, y: cy },
        { x: cx, y: cy + size * 1.15 },
        { x: cx - size * 0.9, y: cy },
        { x: cx, y: cy - size * 1.15 },
      ];
    },
  },
  {
    id: 'crescent',
    name: 'Crescent Moon',
    icon: '🌙',
    tip: 'Draw an outer round arc with an inner scooped curve.',
    color: '#FACC15',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const count = 50;
      // Outer arc
      for (let i = 0; i <= count; i++) {
        const t = -Math.PI / 2 + (i / count) * Math.PI;
        pts.push({ x: cx + Math.cos(t) * size, y: cy + Math.sin(t) * size });
      }
      // Inner arc
      for (let i = count; i >= 0; i--) {
        const t = -Math.PI / 2 + (i / count) * Math.PI;
        pts.push({ x: cx + size * 0.4 + Math.cos(t) * (size * 0.7), y: cy + Math.sin(t) * (size * 0.7) });
      }
      return pts;
    },
  },
  {
    id: 'oval',
    name: 'Oval',
    icon: '🥚',
    tip: 'Draw a smooth elongated egg ellipse.',
    color: '#FF9F0A',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const count = 100;
      for (let i = 0; i <= count; i++) {
        const theta = (i / count) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(theta) * (size * 1.25), y: cy + Math.sin(theta) * (size * 0.75) });
      }
      return pts;
    },
  },
  {
    id: 'teardrop',
    name: 'Teardrop',
    icon: '💧',
    tip: 'Draw a curved round fluid base tapering to an apex.',
    color: '#38BDF8',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const count = 80;
      for (let i = 0; i <= count; i++) {
        const t = (i / count) * Math.PI * 2;
        const x = Math.sin(t) * Math.pow(Math.sin(t / 2), 0.8) * size * 1.1;
        const y = -Math.cos(t) * size * 1.1;
        pts.push({ x: cx + x, y: cy + y });
      }
      return pts;
    },
  },
  {
    id: 'lightning',
    name: 'Lightning Bolt',
    icon: '⚡',
    tip: 'Draw dynamic sharp zig-zag electrical branches.',
    color: '#FBBF24',
    generateIdealPoints: (cx, cy, size) => {
      const s = size * 0.9;
      return [
        { x: cx + s * 0.1, y: cy - s },
        { x: cx - s * 0.4, y: cy - s * 0.1 },
        { x: cx, y: cy - s * 0.1 },
        { x: cx - s * 0.2, y: cy + s },
        { x: cx + s * 0.5, y: cy },
        { x: cx + s * 0.1, y: cy },
        { x: cx + s * 0.4, y: cy - s },
      ];
    },
  },
  {
    id: 'cloud',
    name: 'Cloud',
    icon: '☁️',
    tip: 'Draw a flat base with three fluffy rounded bubbles.',
    color: '#CBD5E1',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const count = 100;
      for (let i = 0; i <= count; i++) {
        const t = (i / count) * Math.PI * 2;
        const r = size * (0.8 + 0.2 * Math.sin(3 * t));
        pts.push({ x: cx + Math.cos(t) * r * 1.2, y: cy + Math.sin(t) * r * 0.75 + size * 0.1 });
      }
      return pts;
    },
  },
  {
    id: 'infinity',
    name: 'Infinity Loop',
    icon: '♾️',
    tip: 'Draw a continuous figure-8 lemniscate curve.',
    color: '#A855F7',
    generateIdealPoints: (cx, cy, size) => {
      const pts = [];
      const count = 120;
      for (let i = 0; i <= count; i++) {
        const t = (i / count) * Math.PI * 2;
        const scale = (size * 1.3) / (1 + Math.sin(t) * Math.sin(t));
        const x = scale * Math.cos(t);
        const y = scale * Math.sin(t) * Math.cos(t);
        pts.push({ x: cx + x, y: cy + y });
      }
      return pts;
    },
  },
];

export const PerfectShape: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string>('circle');
  const [isDrawing, setIsDrawing] = useState(false);
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);
  const [score, setScore] = useState<number | null>(null);
  const [highScores, setHighScores] = useState<Record<string, number>>({});

  const activeShape = SHAPES.find((s) => s.id === selectedShapeId) || SHAPES[0];

  // Draw guide outline & drawn strokes on canvas
  const redraw = (currentPts: { x: number; y: number }[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const size = 110;

    // 1. Dotted guide outline for active shape
    const guidePts = activeShape.generateIdealPoints(cx, cy, size);
    if (guidePts.length > 1) {
      ctx.beginPath();
      ctx.moveTo(guidePts[0].x, guidePts[0].y);
      for (let i = 1; i < guidePts.length; i++) {
        ctx.lineTo(guidePts[i].x, guidePts[i].y);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2. User's drawn stroke
    if (currentPts.length > 1) {
      ctx.beginPath();
      ctx.moveTo(currentPts[0].x, currentPts[0].y);
      for (let i = 1; i < currentPts.length; i++) {
        ctx.lineTo(currentPts[i].x, currentPts[i].y);
      }
      ctx.strokeStyle = activeShape.color;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowBlur = 15;
      ctx.shadowColor = activeShape.color;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  };

  useEffect(() => {
    redraw(points);
  }, [selectedShapeId, points]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    setScore(null);
    const rect = e.currentTarget.getBoundingClientRect();
    const startPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const newPts = [startPt];
    setPoints(newPts);
    redraw(newPts);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const newPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const updated = [...points, newPt];
    setPoints(updated);
    redraw(updated);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (points.length < 15) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const size = 110;

    // Evaluate geometric accuracy against ideal target shape
    const ideal = activeShape.generateIdealPoints(cx, cy, size);
    let totalDev = 0;

    // Compute average distance error from drawn points to closest ideal segment
    points.forEach((p) => {
      let minDist = Infinity;
      ideal.forEach((ip) => {
        const d = Math.hypot(p.x - ip.x, p.y - ip.y);
        if (d < minDist) minDist = d;
      });
      totalDev += minDist;
    });

    const avgDistError = totalDev / points.length;
    const rawAccuracy = Math.max(0, Math.min(100, Math.round(100 - (avgDistError / 1.1))));
    setScore(rawAccuracy);

    // High score update
    setHighScores((prev) => {
      const curBest = prev[activeShape.id] || 0;
      if (rawAccuracy > curBest) {
        return { ...prev, [activeShape.id]: rawAccuracy };
      }
      return prev;
    });

    if (rawAccuracy >= 88) {
      sound.playPop();
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.55 } });
    } else {
      sound.playClick(750);
    }
  };

  const handleReset = () => {
    sound.playClick(900);
    setPoints([]);
    setScore(null);
    redraw([]);
  };

  const handleSelectShape = (shapeId: string) => {
    sound.playPop();
    setSelectedShapeId(shapeId);
    setPoints([]);
    setScore(null);
  };

  return (
    <ExperimentShell
      id="perfect-shape"
      title="Perfect Shape Challenge"
      category="Mini Games"
      accentColor={activeShape.color}
      onRestart={handleReset}
    >
      <div
        className="relative flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col items-center justify-between p-6 select-none"
        style={{
          background: 'radial-gradient(ellipse at center, #13111C 0%, #0A0812 50%, #040308 100%)',
        }}
      >
        {/* Top Header & Instructions */}
        <div className="z-10 text-center space-y-1 mt-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl">{activeShape.icon}</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Draw a Perfect {activeShape.name}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-sans">{activeShape.tip}</p>
        </div>

        {/* Center Drawing Canvas Viewport */}
        <div className="relative w-[340px] sm:w-[380px] h-[340px] sm:h-[380px] bg-slate-950/80 border-2 border-slate-800 rounded-3xl flex items-center justify-center my-2 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={380}
            height={380}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            className="absolute inset-0 cursor-crosshair w-full h-full"
          />

          {/* Accuracy Score Overlay */}
          {score !== null && (
            <div className="pointer-events-none z-20 space-y-1.5 text-center animate-fadeIn bg-slate-950/90 backdrop-blur-md px-6 py-4 rounded-3xl border border-slate-700 shadow-2xl">
              <span
                className="text-5xl sm:text-6xl font-black font-mono tracking-tight"
                style={{ color: activeShape.color }}
              >
                {score}%
              </span>
              <p className="text-xs sm:text-sm font-bold text-white">
                {score >= 95 ? '👑 Masterpiece Perfection!' : score >= 88 ? '🏆 Outstanding Accuracy!' : score >= 75 ? '👏 Great Precision!' : 'Keep Practicing!'}
              </p>
              {highScores[activeShape.id] && (
                <div className="flex items-center justify-center gap-1 text-[11px] font-mono text-yellow-400">
                  <Trophy className="w-3 h-3" /> Best: {highScores[activeShape.id]}%
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clear Button */}
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-5 py-2 rounded-full bg-slate-900/90 text-white text-xs font-mono font-bold border border-slate-700 hover:bg-slate-800 transition-all shadow-lg z-10"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Clear & Try Again
        </button>

        {/* Bottom 14 Shape Options Selector Grid */}
        <div className="z-10 w-full max-w-3xl bg-slate-950/90 backdrop-blur-2xl border border-slate-800 p-3.5 rounded-3xl shadow-2xl space-y-2 mt-2">
          <div className="flex items-center justify-between px-2 text-xs font-mono text-slate-400 font-bold">
            <span>SELECT SHAPE CHALLENGE (14 SHAPES)</span>
            <span className="text-yellow-400 font-mono text-[11px]">
              {highScores[activeShape.id] ? `Record: ${highScores[activeShape.id]}%` : 'No score yet'}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1">
            {SHAPES.map((shape) => {
              const isSelected = shape.id === selectedShapeId;
              const best = highScores[shape.id];
              return (
                <button
                  key={shape.id}
                  onClick={() => handleSelectShape(shape.id)}
                  onMouseEnter={() => setCursorState('HOVER')}
                  onMouseLeave={() => setCursorState('DEFAULT')}
                  style={{
                    borderColor: isSelected ? shape.color : undefined,
                    boxShadow: isSelected ? `0 0 18px ${shape.color}55` : undefined,
                  }}
                  className={`flex flex-col items-center justify-center p-2.5 min-w-[76px] rounded-2xl border transition-all duration-200 ${
                    isSelected
                      ? 'bg-slate-900 text-white scale-105'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <span className="text-xl mb-1">{shape.icon}</span>
                  <span className="text-[11px] font-bold whitespace-nowrap">{shape.name}</span>
                  {best !== undefined && (
                    <span className="text-[9px] font-mono text-yellow-400 font-bold mt-0.5">{best}%</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ExperimentShell>
  );
};

export default PerfectShape;
