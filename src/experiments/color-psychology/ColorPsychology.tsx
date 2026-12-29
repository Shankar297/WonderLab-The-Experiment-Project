import React, { useState } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { sound } from '../../utils/sound';

const COLORS = [
  { name: 'Electric Cyan', hex: '#06B6D4', emotion: 'Tranquility, Tech, Clarity', rgb: 'rgb(6, 182, 212)' },
  { name: 'Royal Indigo', hex: '#6366F1', emotion: 'Wisdom, Royalty, Focus', rgb: 'rgb(99, 102, 241)' },
  { name: 'Vibrant Amber', hex: '#F59E0B', emotion: 'Warmth, Optimism, Energy', rgb: 'rgb(245, 158, 11)' },
  { name: 'Crimson Pulse', hex: '#F43F5E', emotion: 'Passion, Urgency, Excitement', rgb: 'rgb(244, 63, 94)' },
  { name: 'Emerald Forest', hex: '#10B981', emotion: 'Growth, Nature, Balance', rgb: 'rgb(16, 185, 129)' },
];

export const ColorPsychology: React.FC = () => {
  const [selected, setSelected] = useState(COLORS[0]);

  return (
    <ExperimentShell id="color-psychology" title="Color Perception Matrix" category="Visual & Art" accentColor="#AF52DE">
      <div
        className="flex-1 flex flex-col items-center justify-center p-6 text-center transition-colors duration-700"
        style={{ backgroundColor: selected.hex }}
      >
        <div className="bg-white/90 backdrop-blur-xl border border-white/20 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-4 text-slate-900">
          <h2 className="text-3xl font-extrabold">{selected.name}</h2>
          <p className="text-sm font-mono text-slate-600">{selected.hex} • {selected.rgb}</p>
          <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
            Psychological Mood: {selected.emotion}
          </div>
        </div>

        <div className="flex items-center gap-3 mt-8">
          {COLORS.map((c) => (
            <button
              key={c.hex}
              onClick={() => {
                sound.playPop();
                setSelected(c);
              }}
              style={{ backgroundColor: c.hex }}
              className={`w-10 h-10 rounded-full border-4 border-white shadow-lg transition-transform ${selected.hex === c.hex ? 'scale-125' : 'hover:scale-110'}`}
            />
          ))}
        </div>
      </div>
    </ExperimentShell>
  );
};

export default ColorPsychology;
