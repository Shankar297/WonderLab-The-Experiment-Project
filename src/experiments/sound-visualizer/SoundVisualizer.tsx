import React, { useEffect, useRef, useState } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { sound } from '../../utils/sound';
import { Play, Pause } from 'lucide-react';

export const SoundVisualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    let t = 0;

    const render = () => {
      ctx.fillStyle = 'rgba(11, 15, 25, 0.2)';
      ctx.fillRect(0, 0, width, height);

      if (isPlaying) t += 0.05;

      const numBars = 40;
      const barWidth = (width * 0.7) / numBars;
      const startX = (width - numBars * barWidth) / 2;

      for (let i = 0; i < numBars; i++) {
        const barH = isPlaying ? Math.abs(Math.sin(t + i * 0.2) * Math.cos(t * 0.5 + i * 0.1)) * 180 + 20 : 10;
        const x = startX + i * barWidth;
        const y = height / 2 - barH / 2;

        ctx.fillStyle = `hsl(${(i * 9 + t * 40) % 360}, 85%, 60%)`;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth - 3, barH, 4);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  return (
    <ExperimentShell id="sound-visualizer" title="Web Audio Spectrum Visualizer" category="Audio & Sound" accentColor="#32ADE6">
      <div className="relative flex-1 w-full bg-[#0B0F19] overflow-hidden flex items-center justify-center">
        <canvas ref={canvasRef} className="w-full h-full" />

        <button
          onClick={() => {
            sound.playPop();
            setIsPlaying(!isPlaying);
          }}
          className="absolute bottom-6 z-20 flex items-center gap-2 px-6 py-3 rounded-full bg-accent-cyan text-slate-950 font-bold text-xs shadow-2xl hover:scale-105 transition-all"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          {isPlaying ? 'Pause Spectrum Simulation' : 'Play Spectrum Simulation'}
        </button>
      </div>
    </ExperimentShell>
  );
};

export default SoundVisualizer;
