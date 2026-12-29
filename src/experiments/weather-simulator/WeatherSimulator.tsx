import React, { useEffect, useRef, useState } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { sound } from '../../utils/sound';
import { CloudRain, Sun, CloudSnow, Zap } from 'lucide-react';

export const WeatherSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [weatherType, setWeatherType] = useState<'rain' | 'snow' | 'storm'>('rain');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: Math.random() * 6 + 4,
      size: Math.random() * 2 + 1,
    }));

    const render = () => {
      ctx.fillStyle = weatherType === 'storm' ? 'rgba(10, 15, 30, 0.3)' : 'rgba(24, 32, 50, 0.3)';
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p) => {
        p.y += weatherType === 'snow' ? p.vy * 0.3 : p.vy;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        if (weatherType === 'rain') {
          ctx.strokeStyle = '#64D2FF';
          ctx.lineWidth = 1.5;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 1, p.y + 12);
          ctx.stroke();
        } else if (weatherType === 'snow') {
          ctx.arc(p.x, p.y, p.size + 1, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
        } else {
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 3, p.y + 16);
          ctx.stroke();
        }
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [weatherType]);

  return (
    <ExperimentShell id="weather-simulator" title="Atmospheric Weather Playground" category="Physics & Gravity" accentColor="#5E5CE6">
      <div className="relative flex-1 w-full bg-[#182032] overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full" />

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-card border border-border p-3 rounded-full shadow-2xl flex items-center gap-3">
          <button
            onClick={() => { sound.playPop(); setWeatherType('rain'); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold ${weatherType === 'rain' ? 'bg-accent-blue text-white' : 'text-text-muted hover:text-foreground'}`}
          >
            <CloudRain className="w-4 h-4" /> Rain
          </button>
          <button
            onClick={() => { sound.playPop(); setWeatherType('snow'); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold ${weatherType === 'snow' ? 'bg-white text-slate-900' : 'text-text-muted hover:text-foreground'}`}
          >
            <CloudSnow className="w-4 h-4" /> Snow
          </button>
          <button
            onClick={() => { sound.playPop(); setWeatherType('storm'); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold ${weatherType === 'storm' ? 'bg-accent-orange text-white' : 'text-text-muted hover:text-foreground'}`}
          >
            <Zap className="w-4 h-4" /> Storm
          </button>
        </div>
      </div>
    </ExperimentShell>
  );
};

export default WeatherSimulator;
