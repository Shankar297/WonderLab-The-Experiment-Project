import React, { useState } from 'react';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { sound } from '../../utils/sound';

const ERAS = [
  { year: '66,000,000 BCE', name: 'Cretaceous Period', tech: 'Tyrannosaurus Rex & Primitive Ferns', bg: '#2A1000' },
  { year: '2500 BCE', name: 'Ancient Egypt', tech: 'Great Pyramid of Giza & Papyrus Scrolls', bg: '#3D2800' },
  { year: '1505 CE', name: 'Renaissance Florence', tech: 'Leonardo da Vinci Inventions & Oil Painting', bg: '#251D0C' },
  { year: '1984 CE', name: 'Arcade & Synth Wave Era', tech: '8-bit Microcomputers & Analog Synthesizers', bg: '#3B003B' },
  { year: '2099 CE', name: 'Cyberpunk Metropolis', tech: 'Quantum AI Systems & Fusion Energy Power', bg: '#002B3B' },
];

export const TimeMachine: React.FC = () => {
  const [index, setIndex] = useState(3);
  const era = ERAS[index];

  return (
    <ExperimentShell id="time-machine" title="Interactive Time Machine" category="Science & Cosmos" accentColor="#FF9F0A">
      <div
        className="flex-1 flex flex-col items-center justify-center p-6 text-center transition-colors duration-700"
        style={{ backgroundColor: era.bg }}
      >
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-4 text-white">
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-accent-orange text-slate-950">
            {era.year}
          </span>
          <h2 className="text-3xl font-black">{era.name}</h2>
          <p className="text-xs text-blue-200/80 font-mono">Key Innovation: {era.tech}</p>
        </div>

        <div className="flex items-center gap-3 mt-8">
          {ERAS.map((e, idx) => (
            <button
              key={e.year}
              onClick={() => {
                sound.playPop();
                setIndex(idx);
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                index === idx ? 'bg-accent-orange text-slate-950 shadow-lg scale-110' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {e.year}
            </button>
          ))}
        </div>
      </div>
    </ExperimentShell>
  );
};

export default TimeMachine;
