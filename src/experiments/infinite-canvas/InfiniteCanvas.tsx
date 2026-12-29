import React, { useRef, useState } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { sound } from '../../utils/sound';
import { RotateCcw, Palette } from 'lucide-react';

export const InfiniteCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState('#FFD60A');
  const [isDrawing, setIsDrawing] = useState(false);

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = e.currentTarget.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = e.currentTarget.getBoundingClientRect();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDraw = () => setIsDrawing(false);

  const handleClear = () => {
    sound.playPop();
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return (
    <ExperimentShell id="infinite-canvas" title="Infinite Creative Canvas" category="Visual & Art" accentColor="#FFD60A" onRestart={handleClear}>
      <div className="relative flex-1 w-full bg-background overflow-hidden">
        <canvas
          ref={canvasRef}
          width={window.innerWidth}
          height={window.innerHeight}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          className="w-full h-full cursor-crosshair"
        />

        {/* Brush Palette Overlay */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-card border border-border p-3 rounded-full shadow-2xl flex items-center gap-3">
          {['#FFD60A', '#0A84FF', '#FF375F', '#30D158', '#BF5AF2', '#FFFFFF'].map((c) => (
            <button
              key={c}
              onClick={() => {
                sound.playClick(1000);
                setColor(c);
              }}
              style={{ backgroundColor: c }}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${color === c ? 'scale-125 border-foreground' : 'border-transparent'}`}
            />
          ))}
          <button onClick={handleClear} className="p-2 rounded-full bg-secondary text-text-muted hover:text-foreground">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </ExperimentShell>
  );
};

export default InfiniteCanvas;
