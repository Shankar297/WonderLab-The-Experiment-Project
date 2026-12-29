import React, { useState, useRef, useEffect } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { parseExpression, ParsedExpression } from './mathEngine';
import { sound } from '../../utils/sound';
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Home,
  Sliders,
  Keyboard,
  Sparkles,
  CircleDot,
} from 'lucide-react';

interface ExpressionItem {
  id: string;
  raw: string;
  color: string;
  visible: boolean;
  showLabel?: boolean;
  parsed: ParsedExpression;
}

const PRESET_COLORS = [
  '#E11D48',
  '#2563EB',
  '#16A34A',
  '#9333EA',
  '#EA580C',
  '#0891B2',
  '#D97706',
];

const PRESETS = [
  {
    name: 'Desmos Showcase (Default)',
    expressions: [
      { raw: '3x + 5y + 2 > 0', color: '#E11D48' },
      { raw: '(2,4), (4,6)', color: '#2563EB', showLabel: true },
      { raw: '(0,6)', color: '#16A34A', showLabel: true },
      { raw: '(2,9)', color: '#9333EA', showLabel: true },
      { raw: '6x + 2y + 1 = 0', color: '#0F172A' },
    ],
  },
  {
    name: 'Harmonic Sine & Cosine',
    expressions: [
      { raw: 'y = sin(x)', color: '#2563EB' },
      { raw: 'y = cos(2x)', color: '#9333EA' },
      { raw: 'y = sin(x) + 0.5*sin(3x)', color: '#E11D48' },
    ],
  },
  {
    name: 'Interactive Wave (Sliders)',
    expressions: [
      { raw: 'a = 3', color: '#EA580C' },
      { raw: 'k = 2', color: '#0891B2' },
      { raw: 'y = a * sin(k * x)', color: '#2563EB' },
    ],
  },
  {
    name: 'Conic Sections & Circles',
    expressions: [
      { raw: 'x^2 + y^2 = 25', color: '#2563EB' },
      { raw: 'x^2 / 16 - y^2 / 9 = 1', color: '#E11D48' },
      { raw: '(0,0), (0,5), (5,0)', color: '#16A34A', showLabel: true },
    ],
  },
  {
    name: 'Heart Curve',
    expressions: [
      { raw: 'x^2 + (y - sqrt(abs(x)))^2 = 9', color: '#E11D48' },
      { raw: 'y < 0.5*x^2 - 2', color: '#9333EA' },
    ],
  },
  {
    name: 'Cubic Polynomial & Tangent',
    expressions: [
      { raw: 'y = x^3 - 3x', color: '#2563EB' },
      { raw: 'y = 3x^2 - 3', color: '#EA580C' },
      { raw: '(0,0), (1,-2), (-1,2)', color: '#16A34A', showLabel: true },
    ],
  },
];

export const GraphingCalculator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [centerX, setCenterX] = useState(0);
  const [centerY, setCenterY] = useState(0);
  const [scale, setScale] = useState(25);

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, startCenterX: 0, startCenterY: 0 });

  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number; canvasX: number; canvasY: number } | null>(null);
  const [showKeypad, setShowKeypad] = useState(false);
  const [activeInputId, setActiveInputId] = useState<string | null>(null);
  const [activePresetIndex, setActivePresetIndex] = useState(0);
  const [sliderVars, setSliderVars] = useState<Record<string, number>>({ a: 3, k: 2 });

  const [expressions, setExpressions] = useState<ExpressionItem[]>(() => {
    const initialPreset = PRESETS[0];
    return initialPreset.expressions.map((exp, i) => ({
      id: `exp-${Date.now()}-${i}`,
      raw: exp.raw,
      color: exp.color,
      visible: true,
      showLabel: exp.showLabel ?? false,
      parsed: parseExpression(exp.raw),
    }));
  });

  const updateExpressionRaw = (id: string, raw: string) => {
    setExpressions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const parsed = parseExpression(raw);
        if (parsed.type === 'slider' && parsed.sliderVar !== undefined && parsed.sliderVal !== undefined) {
          setSliderVars((sv) => ({ ...sv, [parsed.sliderVar!]: parsed.sliderVal! }));
        }
        return { ...item, raw, parsed };
      })
    );
  };

  const toggleVisibility = (id: string) => {
    sound.playClick(900);
    setExpressions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
    );
  };

  const toggleLabels = (id: string) => {
    sound.playClick(950);
    setExpressions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, showLabel: !item.showLabel } : item))
    );
  };

  const cycleColor = (id: string) => {
    sound.playClick(1100);
    setExpressions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const curIdx = PRESET_COLORS.indexOf(item.color);
        const nextColor = PRESET_COLORS[(curIdx + 1) % PRESET_COLORS.length];
        return { ...item, color: nextColor };
      })
    );
  };

  const addExpression = (template = '') => {
    sound.playPop();
    const newId = `exp-${Date.now()}`;
    const nextColor = PRESET_COLORS[expressions.length % PRESET_COLORS.length];
    const newExp: ExpressionItem = {
      id: newId,
      raw: template,
      color: nextColor,
      visible: true,
      showLabel: true,
      parsed: parseExpression(template),
    };
    setExpressions((prev) => [...prev, newExp]);
    setActiveInputId(newId);
  };

  const removeExpression = (id: string) => {
    sound.playPop();
    setExpressions((prev) => prev.filter((item) => item.id !== id));
  };

  const loadPreset = (index: number) => {
    sound.playPop();
    setActivePresetIndex(index);
    const preset = PRESETS[index];
    const newVars: Record<string, number> = {};
    const newItems: ExpressionItem[] = preset.expressions.map((exp, i) => {
      const parsed = parseExpression(exp.raw);
      if (parsed.type === 'slider' && parsed.sliderVar !== undefined && parsed.sliderVal !== undefined) {
        newVars[parsed.sliderVar] = parsed.sliderVal;
      }
      return {
        id: `exp-${Date.now()}-${i}`,
        raw: exp.raw,
        color: exp.color,
        visible: true,
        showLabel: exp.showLabel ?? false,
        parsed,
      };
    });
    setSliderVars((v) => ({ ...v, ...newVars }));
    setExpressions(newItems);
    setCenterX(0);
    setCenterY(0);
    setScale(25);
  };

  const handleSliderChange = (varName: string, val: number) => {
    setSliderVars((prev) => ({ ...prev, [varName]: val }));
  };

  const handleZoom = (factor: number) => {
    sound.playClick(1000);
    setScale((prev) => Math.max(2, Math.min(prev * factor, 400)));
  };

  const resetView = () => {
    sound.playPop();
    setCenterX(0);
    setCenterY(0);
    setScale(25);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startCenterX: centerX,
      startCenterY: centerY,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseCanvasX = e.clientX - rect.left;
    const mouseCanvasY = e.clientY - rect.top;

    const worldX = (mouseCanvasX - rect.width / 2) / scale + centerX;
    const worldY = -(mouseCanvasY - rect.height / 2) / scale + centerY;

    if (isDraggingRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setCenterX(dragStartRef.current.startCenterX - dx / scale);
      setCenterY(dragStartRef.current.startCenterY + dy / scale);
    } else {
      setHoverCoords({
        x: worldX,
        y: worldY,
        canvasX: mouseCanvasX,
        canvasY: mouseCanvasY,
      });
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
    setScale((prev) => Math.max(2, Math.min(prev * zoomFactor, 500)));
  };

  const insertSymbol = (sym: string) => {
    sound.playClick(1200);
    if (!activeInputId && expressions.length > 0) {
      setActiveInputId(expressions[expressions.length - 1].id);
    }
    if (!activeInputId) return;

    setExpressions((prev) =>
      prev.map((item) => {
        if (item.id !== activeInputId) return item;
        const newRaw = item.raw + sym;
        const parsed = parseExpression(newRaw);
        return { ...item, raw: newRaw, parsed };
      })
    );
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const originX = width / 2 - centerX * scale;
    const originY = height / 2 + centerY * scale;

    const isDark = document.documentElement.classList.contains('dark');
    const gridMajorColor = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.16)';
    const gridMinorColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)';
    const axisColor = isDark ? '#94A3B8' : '#334155';
    const textColor = isDark ? '#94A3B8' : '#64748B';

    const minPixelStep = 70;
    const roughStep = minPixelStep / scale;
    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const normalized = roughStep / magnitude;

    let majorStep = magnitude;
    if (normalized > 5) majorStep = magnitude * 10;
    else if (normalized > 2) majorStep = magnitude * 5;
    else if (normalized > 1) majorStep = magnitude * 2;
    const minorStep = majorStep / 5;

    const leftWorld = -originX / scale;
    const rightWorld = (width - originX) / scale;
    const bottomWorld = (originY - height) / scale;
    const topWorld = originY / scale;

    ctx.lineWidth = 0.75;
    ctx.strokeStyle = gridMinorColor;
    ctx.beginPath();

    const startMinorX = Math.floor(leftWorld / minorStep) * minorStep;
    for (let x = startMinorX; x <= rightWorld; x += minorStep) {
      const sx = originX + x * scale;
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
    }

    const startMinorY = Math.floor(bottomWorld / minorStep) * minorStep;
    for (let y = startMinorY; y <= topWorld; y += minorStep) {
      const sy = originY - y * scale;
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
    }
    ctx.stroke();

    ctx.lineWidth = 1.25;
    ctx.strokeStyle = gridMajorColor;
    ctx.beginPath();

    const startMajorX = Math.floor(leftWorld / majorStep) * majorStep;
    for (let x = startMajorX; x <= rightWorld; x += majorStep) {
      const sx = originX + x * scale;
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
    }

    const startMajorY = Math.floor(bottomWorld / majorStep) * majorStep;
    for (let y = startMajorY; y <= topWorld; y += majorStep) {
      const sy = originY - y * scale;
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
    }
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.strokeStyle = axisColor;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
    ctx.stroke();

    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = textColor;

    for (let x = startMajorX; x <= rightWorld; x += majorStep) {
      if (Math.abs(x) < 0.0001) continue;
      const sx = originX + x * scale;
      const numText = Number(x.toFixed(4)).toString();
      const textY = Math.max(16, Math.min(height - 8, originY + 16));
      ctx.fillText(numText, sx - 6, textY);
    }

    for (let y = startMajorY; y <= topWorld; y += majorStep) {
      if (Math.abs(y) < 0.0001) continue;
      const sy = originY - y * scale;
      const numText = Number(y.toFixed(4)).toString();
      const textX = Math.max(8, Math.min(width - 40, originX + 8));
      ctx.fillText(numText, textX, sy + 4);
    }

    if (originX >= 0 && originX <= width && originY >= 0 && originY <= height) {
      ctx.fillText('0', originX + 6, originY + 14);
    }

    expressions.forEach((item) => {
      if (!item.visible || item.parsed.type === 'invalid' || item.parsed.type === 'slider') return;

      const { parsed, color, showLabel } = item;

      if (parsed.type === 'inequality' && parsed.inequalityFn) {
        ctx.save();
        const sampleStep = Math.max(4, Math.floor(6 / (scale / 25)));
        ctx.fillStyle = `${color}28`;

        for (let sx = 0; sx < width; sx += sampleStep) {
          const wx = (sx - originX) / scale;
          for (let sy = 0; sy < height; sy += sampleStep) {
            const wy = (originY - sy) / scale;
            if (parsed.inequalityFn(wx, wy, sliderVars)) {
              ctx.fillRect(sx, sy, sampleStep, sampleStep);
            }
          }
        }
        ctx.restore();
      }

      if (parsed.type === 'explicit' && parsed.fn) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();

        let prevInside = false;
        const pixelStep = 2;

        for (let sx = 0; sx <= width; sx += pixelStep) {
          const wx = (sx - originX) / scale;
          const wy = parsed.fn(wx, sliderVars);

          if (isNaN(wy) || !isFinite(wy)) {
            prevInside = false;
            continue;
          }

          const sy = originY - wy * scale;

          if (sy < -height * 2 || sy > height * 3) {
            prevInside = false;
            continue;
          }

          if (!prevInside) {
            ctx.moveTo(sx, sy);
            prevInside = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      if (parsed.type === 'vertical_line' && parsed.xVal !== undefined) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const sx = originX + parsed.xVal * scale;
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
        ctx.stroke();
        ctx.restore();
      }

      if (parsed.type === 'implicit' && parsed.implicitFn) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;

        const gridSize = Math.max(3, Math.floor(4 / (scale / 25)));
        ctx.beginPath();

        for (let sx = 0; sx < width; sx += gridSize) {
          const wx1 = (sx - originX) / scale;
          const wx2 = (sx + gridSize - originX) / scale;

          for (let sy = 0; sy < height; sy += gridSize) {
            const wy1 = (originY - sy) / scale;
            const wy2 = (originY - (sy + gridSize)) / scale;

            // 4 cell corner values: TL, TR, BR, BL
            const v00 = parsed.implicitFn(wx1, wy1, sliderVars); // Top-Left
            const v10 = parsed.implicitFn(wx2, wy1, sliderVars); // Top-Right
            const v11 = parsed.implicitFn(wx2, wy2, sliderVars); // Bottom-Right
            const v01 = parsed.implicitFn(wx1, wy2, sliderVars); // Bottom-Left

            if (isNaN(v00) || isNaN(v10) || isNaN(v11) || isNaN(v01)) continue;

            // 4 cell edge intersection points
            // Edge 0: Top (between TL and TR)
            const t0 = Math.abs(v00) / (Math.abs(v00) + Math.abs(v10) + 1e-12);
            const p0 = { x: sx + t0 * gridSize, y: sy };

            // Edge 1: Right (between TR and BR)
            const t1 = Math.abs(v10) / (Math.abs(v10) + Math.abs(v11) + 1e-12);
            const p1 = { x: sx + gridSize, y: sy + t1 * gridSize };

            // Edge 2: Bottom (between BL and BR)
            const t2 = Math.abs(v01) / (Math.abs(v01) + Math.abs(v11) + 1e-12);
            const p2 = { x: sx + t2 * gridSize, y: sy + gridSize };

            // Edge 3: Left (between TL and BL)
            const t3 = Math.abs(v00) / (Math.abs(v00) + Math.abs(v01) + 1e-12);
            const p3 = { x: sx, y: sy + t3 * gridSize };

            const mask = (v00 > 0 ? 1 : 0) | (v10 > 0 ? 2 : 0) | (v11 > 0 ? 4 : 0) | (v01 > 0 ? 8 : 0);

            switch (mask) {
              case 1:
              case 14:
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p3.x, p3.y);
                break;
              case 2:
              case 13:
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p1.x, p1.y);
                break;
              case 3:
              case 12:
                ctx.moveTo(p3.x, p3.y);
                ctx.lineTo(p1.x, p1.y);
                break;
              case 4:
              case 11:
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                break;
              case 5:
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p1.x, p1.y);
                ctx.moveTo(p3.x, p3.y);
                ctx.lineTo(p2.x, p2.y);
                break;
              case 10:
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p3.x, p3.y);
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                break;
              case 6:
              case 9:
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p2.x, p2.y);
                break;
              case 7:
              case 8:
                ctx.moveTo(p3.x, p3.y);
                ctx.lineTo(p2.x, p2.y);
                break;
              default:
                break;
            }
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      if (parsed.type === 'points' && parsed.points) {
        parsed.points.forEach((pt) => {
          const sx = originX + pt.x * scale;
          const sy = originY - pt.y * scale;

          ctx.beginPath();
          ctx.arc(sx, sy, 7, 0, Math.PI * 2);
          ctx.fillStyle = `${color}44`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          if (showLabel) {
            const labelText = `(${pt.x}, ${pt.y})`;
            ctx.font = 'bold 11px JetBrains Mono, monospace';
            const textMetrics = ctx.measureText(labelText);
            const padding = 4;
            const bgWidth = textMetrics.width + padding * 2;
            const bgHeight = 16;
            const bgX = sx + 8;
            const bgY = sy - 20;

            ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.9)';
            ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(15, 23, 42, 0.15)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(bgX, bgY, bgWidth, bgHeight, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
            ctx.fillText(labelText, bgX + padding, bgY + 12);
          }
        });
      }
    });

    if (hoverCoords) {
      const { x, y, canvasX, canvasY } = hoverCoords;
      ctx.beginPath();
      ctx.arc(canvasX, canvasY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#0A84FF';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const coordText = `(${x.toFixed(2)}, ${y.toFixed(2)})`;
      ctx.font = '10px JetBrains Mono, monospace';
      const metrics = ctx.measureText(coordText);
      const boxW = metrics.width + 10;
      const boxH = 18;
      const boxX = Math.min(width - boxW - 10, canvasX + 12);
      const boxY = Math.max(10, canvasY - 24);

      ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.95)';
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7';
      ctx.fillText(coordText, boxX + 5, boxY + 13);
    }

    ctx.restore();
  }, [centerX, centerY, scale, expressions, sliderVars, hoverCoords]);

  return (
    <ExperimentShell
      id="graphing-calculator"
      title="Interactive Graphing Calculator"
      category="Science & Math"
      accentColor="#0A84FF"
      onRestart={resetView}
    >
      <div className="relative flex-1 w-full h-[calc(100vh-3.5rem)] flex flex-col md:flex-row bg-background overflow-hidden select-none">
        <aside className="w-full md:w-80 lg:w-96 bg-card/95 backdrop-blur-md border-r border-border flex flex-col z-20 shadow-xl overflow-hidden max-h-[45vh] md:max-h-full">
          <div className="p-3.5 border-b border-border/80 flex items-center justify-between gap-2 bg-secondary/30">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent-blue" />
              <span className="text-xs font-bold text-foreground">Expressions</span>
            </div>

            <div className="relative">
              <select
                value={activePresetIndex}
                onChange={(e) => loadPreset(Number(e.target.value))}
                className="text-xs font-medium bg-background border border-border rounded-lg px-2.5 py-1 text-foreground focus:outline-none focus:ring-1 focus:ring-accent-blue"
              >
                {PRESETS.map((p, idx) => (
                  <option key={p.name} value={idx}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {expressions.map((item, index) => {
              const isInvalid = item.parsed.type === 'invalid' && item.raw.trim().length > 0;
              const isSlider = item.parsed.type === 'slider';
              const isPoints = item.parsed.type === 'points';

              return (
                <div
                  key={item.id}
                  className={`group relative rounded-xl border p-2.5 transition-all duration-200 ${
                    activeInputId === item.id
                      ? 'border-accent-blue bg-accent-blue/5 shadow-sm'
                      : 'border-border/70 bg-background/60 hover:border-border'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-text-muted w-3 text-right">
                        {index + 1}
                      </span>
                      <button
                        onClick={() => cycleColor(item.id)}
                        className="w-5 h-5 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-sm border border-white/20"
                        style={{ backgroundColor: item.color }}
                        title="Click to change curve color"
                      >
                        <div className="w-2 h-2 rounded-full bg-white/70" />
                      </button>
                    </div>

                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        value={item.raw}
                        onFocus={() => setActiveInputId(item.id)}
                        onChange={(e) => updateExpressionRaw(item.id, e.target.value)}
                        placeholder="e.g. y = sin(x), 3x+2y>0, (2,4)"
                        className="w-full bg-transparent text-sm font-mono text-foreground placeholder-text-muted focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => toggleVisibility(item.id)}
                        className="p-1 rounded text-text-muted hover:text-foreground transition-colors"
                        title={item.visible ? 'Hide Expression' : 'Show Expression'}
                      >
                        {item.visible ? (
                          <Eye className="w-3.5 h-3.5 text-accent-blue" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-text-muted" />
                        )}
                      </button>

                      <button
                        onClick={() => removeExpression(item.id)}
                        className="p-1 rounded text-text-muted hover:text-accent-pink transition-colors"
                        title="Remove Expression"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isSlider && item.parsed.sliderVar && (
                    <div className="mt-2.5 pt-2 border-t border-border/40 flex items-center gap-3">
                      <Sliders className="w-3.5 h-3.5 text-accent-orange" />
                      <span className="text-xs font-mono font-bold text-foreground">
                        {item.parsed.sliderVar} = {sliderVars[item.parsed.sliderVar] ?? item.parsed.sliderVal}
                      </span>
                      <input
                        type="range"
                        min="-10"
                        max="10"
                        step="0.1"
                        value={sliderVars[item.parsed.sliderVar] ?? item.parsed.sliderVal ?? 0}
                        onChange={(e) =>
                          handleSliderChange(item.parsed.sliderVar!, parseFloat(e.target.value))
                        }
                        className="flex-1 h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent-orange"
                      />
                    </div>
                  )}

                  {isPoints && item.parsed.points && (
                    <div className="mt-2 pt-2 border-t border-border/40 flex items-center justify-between text-[11px] font-mono text-text-secondary">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-text-muted">Points:</span>
                        {item.parsed.points.map((pt, pIdx) => (
                          <span
                            key={pIdx}
                            className="px-1.5 py-0.5 rounded bg-secondary/80 text-foreground border border-border text-[10px]"
                          >
                            ({pt.x}, {pt.y})
                          </span>
                        ))}
                      </div>
                      <label className="flex items-center gap-1 cursor-pointer hover:text-foreground">
                        <input
                          type="checkbox"
                          checked={item.showLabel}
                          onChange={() => toggleLabels(item.id)}
                          className="rounded border-border text-accent-blue focus:ring-0 w-3 h-3"
                        />
                        <span>Label</span>
                      </label>
                    </div>
                  )}

                  {isInvalid && (
                    <div className="mt-1 text-[10px] text-accent-pink flex items-center gap-1">
                      <span>⚠ {item.parsed.error}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-border flex items-center justify-between gap-2 bg-secondary/20">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => addExpression('y = ')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent-blue text-white text-xs font-bold hover:bg-accent-blue/90 active:scale-95 transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Expression
              </button>
              <button
                onClick={() => addExpression('(0,0)')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-card border border-border text-foreground text-xs font-medium hover:bg-secondary active:scale-95 transition-all"
              >
                <CircleDot className="w-3 h-3 text-accent-green" /> Point
              </button>
            </div>

            <button
              onClick={() => setShowKeypad(!showKeypad)}
              className={`p-1.5 rounded-lg border transition-colors ${
                showKeypad
                  ? 'bg-accent-blue/10 border-accent-blue text-accent-blue'
                  : 'bg-card border-border text-text-muted hover:text-foreground'
              }`}
              title="Toggle Math Keyboard"
            >
              <Keyboard className="w-4 h-4" />
            </button>
          </div>
        </aside>

        <div className="flex-1 relative flex flex-col h-full bg-background overflow-hidden">
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
            className="w-full h-full cursor-crosshair touch-none"
          />

          <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 bg-card/90 backdrop-blur-md border border-border p-1.5 rounded-xl shadow-lg">
            <button
              onClick={() => handleZoom(1.25)}
              className="p-2 rounded-lg hover:bg-secondary text-text-secondary hover:text-foreground transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleZoom(0.8)}
              className="p-2 rounded-lg hover:bg-secondary text-text-secondary hover:text-foreground transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <div className="h-px bg-border my-0.5" />
            <button
              onClick={resetView}
              className="p-2 rounded-lg hover:bg-secondary text-text-secondary hover:text-foreground transition-colors"
              title="Reset Origin (0,0)"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          {hoverCoords && (
            <div className="absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-lg bg-card/90 backdrop-blur-md border border-border shadow-md font-mono text-xs text-text-secondary">
              x: <span className="text-foreground font-bold">{hoverCoords.x.toFixed(2)}</span>, y:{' '}
              <span className="text-foreground font-bold">{hoverCoords.y.toFixed(2)}</span>
            </div>
          )}

          {showKeypad && (
            <div className="absolute bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-xl border-t border-border p-3 shadow-2xl">
              <div className="max-w-3xl mx-auto flex flex-wrap gap-1.5 justify-center">
                {[
                  'x',
                  'y',
                  'a',
                  'b',
                  '+',
                  '-',
                  '*',
                  '/',
                  '^',
                  '=',
                  '<',
                  '<=',
                  '>',
                  '>=',
                  '(',
                  ')',
                  ',',
                  'sin(',
                  'cos(',
                  'tan(',
                  'sqrt(',
                  'abs(',
                  'ln(',
                  'pi',
                  'e',
                ].map((sym) => (
                  <button
                    key={sym}
                    onClick={() => insertSymbol(sym)}
                    className="px-3 py-2 rounded-lg bg-background hover:bg-secondary border border-border text-xs font-mono font-bold text-foreground active:scale-95 transition-all shadow-sm"
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ExperimentShell>
  );
};

export default GraphingCalculator;
