import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { ZoomIn, ZoomOut, Sparkles, Compass, ArrowUp, ArrowDown, Info } from 'lucide-react';

interface ScaleEntity {
  id: string;
  name: string;
  exponent: number;
  size: string;
  category: 'quantum' | 'micro' | 'human' | 'planetary' | 'cosmic';
  desc: string;
  trivia: string;
  color: string;
  renderVisual: () => React.ReactNode;
}

const SCALE_ITEMS: ScaleEntity[] = [
  {
    id: 'planck',
    name: 'Planck Length',
    exponent: -35,
    size: '1.6 × 10⁻³⁵ m',
    category: 'quantum',
    color: '#38BDF8',
    desc: 'The shortest possible distance in the quantum fabric of spacetime.',
    trivia: 'If an atom were the size of the observable universe, the Planck length would be roughly the size of an average tree.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-cyan-400/30 animate-ping opacity-25" />
        <div className="w-24 h-24 rounded-full bg-cyan-500/20 border-2 border-cyan-400 backdrop-blur-md flex items-center justify-center shadow-[0_0_50px_rgba(56,189,248,0.6)]">
          <div className="w-8 h-8 rounded-full bg-white animate-pulse shadow-[0_0_20px_white]" />
        </div>
        <div className="absolute text-[10px] font-mono text-cyan-300 bottom-4">Quantum Foam Fluctuation</div>
      </div>
    ),
  },
  {
    id: 'quark',
    name: 'Up & Down Quarks',
    exponent: -18,
    size: '10⁻¹⁸ m',
    category: 'quantum',
    color: '#F43F5E',
    desc: 'Fundamental subatomic elementary particles that make up protons and neutrons.',
    trivia: 'Quarks are never found in isolation; they are bound together by the strong force carried by gluons.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-40 h-40 rounded-full border-2 border-dashed border-rose-500/40 animate-[spin_8s_linear_infinite] flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-rose-500 shadow-[0_0_30px_#f43f5e] flex items-center justify-center font-bold text-white text-xs">u</div>
          <div className="absolute -top-3 w-8 h-8 rounded-full bg-cyan-400 shadow-[0_0_20px_#38bdf8] flex items-center justify-center font-bold text-slate-950 text-xs">u</div>
          <div className="absolute -bottom-3 w-8 h-8 rounded-full bg-amber-400 shadow-[0_0_20px_#f59e0b] flex items-center justify-center font-bold text-slate-950 text-xs">d</div>
        </div>
      </div>
    ),
  },
  {
    id: 'proton',
    name: 'Proton Core',
    exponent: -15,
    size: '1.7 × 10⁻¹⁵ m',
    category: 'quantum',
    color: '#8B5CF6',
    desc: 'Subatomic nucleon residing at the atomic nucleus with a positive electric charge.',
    trivia: 'Protons have a theoretical half-life of at least 10³⁴ years, longer than the current age of the universe.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-48 h-48 rounded-full bg-purple-600/20 border-2 border-purple-400 flex items-center justify-center animate-pulse shadow-[0_0_60px_rgba(139,92,246,0.5)]">
          <div className="w-24 h-24 rounded-full bg-purple-500/80 border border-white flex items-center justify-center text-white font-extrabold text-2xl shadow-inner">
            +1e
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'atom',
    name: 'Hydrogen Atom',
    exponent: -10,
    size: '1.0 × 10⁻¹⁰ m (0.1 nm)',
    category: 'micro',
    color: '#06B6D4',
    desc: 'The simplest and most abundant cosmic element consisting of one proton and one electron.',
    trivia: 'Over 99.999999999% of an atom’s total volume is empty space.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-52 h-52 rounded-full border border-cyan-400/40 animate-[spin_4s_linear_infinite] flex items-center justify-start">
          <div className="w-4 h-4 rounded-full bg-cyan-300 shadow-[0_0_15px_#06b6d4]" />
        </div>
        <div className="w-8 h-8 rounded-full bg-rose-500 shadow-[0_0_20px_#f43f5e] flex items-center justify-center text-[10px] font-bold text-white">
          +p
        </div>
      </div>
    ),
  },
  {
    id: 'dna',
    name: 'DNA Double Helix',
    exponent: -9,
    size: '2.5 nm (Diameter)',
    category: 'micro',
    color: '#10B981',
    desc: 'The biological polymer encoding genetic code and instructions for all known living organisms.',
    trivia: 'If unwound and linked together, the DNA strands in a single human body would stretch from Earth to Pluto and back.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center gap-2">
        <div className="w-36 h-48 border-x-4 border-emerald-400 rounded-full flex flex-col justify-between py-4 animate-pulse shadow-[0_0_40px_rgba(16,185,129,0.4)]">
          <div className="w-full h-1 bg-gradient-to-r from-emerald-400 to-cyan-400" />
          <div className="w-full h-1 bg-gradient-to-r from-amber-400 to-rose-400" />
          <div className="w-full h-1 bg-gradient-to-r from-cyan-400 to-purple-400" />
          <div className="w-full h-1 bg-gradient-to-r from-emerald-400 to-amber-400" />
        </div>
        <span className="text-[10px] font-mono text-emerald-300">Base Pairs A-T / C-G</span>
      </div>
    ),
  },
  {
    id: 'virus',
    name: 'Coronavirus / Bacteriophage',
    exponent: -7,
    size: '120 nm',
    category: 'micro',
    color: '#F59E0B',
    desc: 'Nanoscopic infectious agent that replicates exclusively inside living cells.',
    trivia: 'There are an estimated 10³¹ individual viruses on Earth—more than all the stars in the observable universe.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-36 h-36 rounded-full bg-gradient-to-br from-amber-500 to-rose-600 border-4 border-amber-300 relative flex items-center justify-center shadow-[0_0_50px_rgba(245,158,11,0.5)] animate-spin-slow">
          <div className="w-16 h-16 rounded-full bg-slate-950/40 border border-white/30 flex items-center justify-center text-xs font-bold text-white">RNA</div>
          {/* Spikes */}
          <div className="absolute -top-3 w-3 h-3 bg-amber-300 rounded-full" />
          <div className="absolute -bottom-3 w-3 h-3 bg-amber-300 rounded-full" />
          <div className="absolute -left-3 w-3 h-3 bg-amber-300 rounded-full" />
          <div className="absolute -right-3 w-3 h-3 bg-amber-300 rounded-full" />
        </div>
      </div>
    ),
  },
  {
    id: 'redblood',
    name: 'Red Blood Cell',
    exponent: -5,
    size: '7.5 µm',
    category: 'micro',
    color: '#EF4444',
    desc: 'Biconcave disc delivering oxygen from lungs to cellular tissues via hemoglobin.',
    trivia: 'A single red blood cell completes a full circulatory loop through your entire body in approximately 60 seconds.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-44 h-44 rounded-full bg-gradient-to-r from-red-600 via-rose-500 to-red-700 border-4 border-rose-400 flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.5)]">
          <div className="w-20 h-20 rounded-full bg-red-900 shadow-inner flex items-center justify-center text-[10px] text-rose-200 font-mono">
            Hemoglobin
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'ant',
    name: 'Worker Ant',
    exponent: -3,
    size: '4 mm',
    category: 'human',
    color: '#D97706',
    desc: 'Eusocial insect capable of carrying up to 50 times its own body weight in collaborative colonies.',
    trivia: 'The total biomass of all ants on Earth is estimated to equal or exceed the total biomass of all humans combined.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-amber-800 border-2 border-amber-500 flex items-center justify-center text-xs">🐜</div>
          <div className="w-14 h-8 rounded-full bg-amber-900 border-2 border-amber-600" />
          <div className="w-16 h-12 rounded-full bg-amber-950 border-2 border-amber-700 shadow-lg" />
        </div>
      </div>
    ),
  },
  {
    id: 'human',
    name: 'Human Being',
    exponent: 0,
    size: '1.7 meters',
    category: 'human',
    color: '#0A84FF',
    desc: 'Conscious bipedal primate reference scale for terrestrial technology and architecture.',
    trivia: 'The human brain contains ~86 billion neurons, each connected to thousands of synaptic pathways.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center gap-1">
        <div className="w-10 h-10 rounded-full bg-blue-400 border-2 border-blue-200 shadow-[0_0_20px_#0a84ff]" />
        <div className="w-16 h-28 bg-blue-500 rounded-2xl border border-white/40 flex items-center justify-center text-xs font-bold text-white">1.7m</div>
        <div className="flex gap-4">
          <div className="w-4 h-16 bg-blue-600 rounded-full" />
          <div className="w-4 h-16 bg-blue-600 rounded-full" />
        </div>
      </div>
    ),
  },
  {
    id: 'eiffel',
    name: 'Eiffel Tower',
    exponent: 2,
    size: '330 meters',
    category: 'human',
    color: '#FACC15',
    desc: 'Iconic wrought-iron lattice monument erected on the Champ de Mars in Paris, France.',
    trivia: 'During summer heat, thermal expansion of the puddle iron makes the Eiffel Tower grow by up to 15 cm (6 inches).',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-2 h-8 bg-yellow-300 rounded-t" />
        <div className="w-12 h-16 border-x-4 border-yellow-400 flex flex-col justify-between py-1">
          <div className="w-full h-1 bg-yellow-400" />
          <div className="w-full h-1 bg-yellow-400" />
        </div>
        <div className="w-32 h-24 border-x-8 border-t-4 border-yellow-500 rounded-b flex items-center justify-center shadow-[0_0_50px_rgba(250,204,21,0.4)]">
          <span className="text-xs font-mono font-bold text-yellow-200">330m</span>
        </div>
      </div>
    ),
  },
  {
    id: 'everest',
    name: 'Mount Everest',
    exponent: 4,
    size: '8,848 meters (8.8 km)',
    category: 'planetary',
    color: '#94A3B8',
    desc: 'Earth’s highest mountain above sea level, located in the Mahalangur Himal sub-range.',
    trivia: 'Tectonic collision between the Indian and Eurasian plates continues to push Everest higher by ~4 mm per year.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-0 h-0 border-l-[90px] border-l-transparent border-r-[90px] border-r-transparent border-b-[130px] border-b-slate-700 relative flex items-center justify-center shadow-2xl">
          <div className="absolute top-10 -left-6 w-0 h-0 border-l-[24px] border-l-transparent border-r-[24px] border-r-transparent border-b-[40px] border-b-white" />
        </div>
        <div className="mt-2 text-xs font-mono text-slate-300">Peak: 8,848m (29,031 ft)</div>
      </div>
    ),
  },
  {
    id: 'earth',
    name: 'Planet Earth',
    exponent: 7,
    size: '12,742 km (Diameter)',
    category: 'planetary',
    color: '#0A84FF',
    desc: 'Our terrestrial sanctuary, the only known astronomical body with liquid oceans and verified life.',
    trivia: 'Earth’s atmosphere protects surface life by filtering solar radiation and burning up ~100 tons of space debris daily.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-blue-700 via-emerald-600 to-cyan-400 border-4 border-cyan-300 shadow-[0_0_60px_rgba(10,132,255,0.7)] flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-white/20 blur-sm rounded-full animate-spin-slow" />
          <div className="text-sm font-black text-white drop-shadow-md">12,742 km</div>
        </div>
      </div>
    ),
  },
  {
    id: 'sun',
    name: 'The Sun (Sol)',
    exponent: 9,
    size: '1,392,700 km',
    category: 'planetary',
    color: '#FFD60A',
    desc: 'G2V yellow dwarf star powering the entire solar system through thermonuclear hydrogen fusion.',
    trivia: 'The Sun converts 600 million tons of hydrogen into helium every single second in its core.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-52 h-52 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-yellow-200 border-4 border-yellow-100 shadow-[0_0_80px_rgba(255,214,10,0.8)] flex items-center justify-center animate-pulse">
          <span className="text-slate-950 font-extrabold text-sm font-mono">1.39M km</span>
        </div>
      </div>
    ),
  },
  {
    id: 'solarsystem',
    name: 'The Solar System',
    exponent: 13,
    size: '300 AU (~4.5 × 10¹⁰ km)',
    category: 'cosmic',
    color: '#F97316',
    desc: 'The gravitationally bound system of the Sun and eight orbiting major planetary worlds.',
    trivia: 'Voyager 1, launched in 1977, has traveled over 24 billion kilometers and is now traversing interstellar space.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-56 h-56 rounded-full border border-orange-500/40 flex items-center justify-center animate-spin-slow">
          <div className="w-36 h-36 rounded-full border border-yellow-500/40 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full border border-blue-500/40 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full bg-yellow-400 shadow-[0_0_20px_#ffd60a]" />
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'milkyway',
    name: 'Milky Way Galaxy',
    exponent: 21,
    size: '100,000 Light Years',
    category: 'cosmic',
    color: '#BF5AF2',
    desc: 'Barred spiral galaxy spanning hundreds of billions of stars, planetary systems, and nebulae.',
    trivia: 'At the exact center of our galaxy lies Sagittarius A*, a supermassive black hole with 4.1 million solar masses.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-56 h-56 rounded-full bg-gradient-to-r from-purple-900/40 via-purple-600/30 to-purple-900/40 border-2 border-dashed border-purple-400 animate-[spin_20s_linear_infinite] flex items-center justify-center shadow-[0_0_80px_rgba(191,90,242,0.5)]">
          <div className="w-16 h-16 rounded-full bg-white shadow-[0_0_40px_white] flex items-center justify-center text-[10px] font-bold text-slate-950">
            Sgr A*
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'universe',
    name: 'Observable Universe',
    exponent: 26,
    size: '93 Billion Light Years',
    category: 'cosmic',
    color: '#38BDF8',
    desc: 'The complete observable boundary of space and cosmic microwave background starlight.',
    trivia: 'Contains an estimated 2 trillion individual galaxies, each harboring hundreds of billions of stars.',
    renderVisual: () => (
      <div className="relative w-64 h-64 flex items-center justify-center">
        <div className="w-60 h-60 rounded-full border-4 border-cyan-400/80 bg-gradient-to-tr from-slate-950 via-indigo-950 to-slate-900 flex items-center justify-center shadow-[0_0_90px_rgba(56,189,248,0.7)] animate-pulse">
          <div className="text-xs font-mono font-bold text-cyan-200 text-center px-4">
            93 Billion Light Years (CMB Horizon)
          </div>
        </div>
      </div>
    ),
  },
];

export const ScaleUniverse: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);
  const [index, setIndex] = useState(8); // Default: Human Being (index 8)
  const containerRef = useRef<HTMLDivElement>(null);

  const item = SCALE_ITEMS[index];

  // Mouse wheel scroll to zoom scale
  useEffect(() => {
    let lastWheelTime = 0;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheelTime < 120) return; // Smooth scroll throttle
      lastWheelTime = now;

      if (e.deltaY > 0) {
        // Scroll down -> Zoom OUT
        setIndex((prev) => {
          if (prev < SCALE_ITEMS.length - 1) {
            sound.playPop();
            return prev + 1;
          }
          return prev;
        });
      } else if (e.deltaY < 0) {
        // Scroll up -> Zoom IN
        setIndex((prev) => {
          if (prev > 0) {
            sound.playPop();
            return prev - 1;
          }
          return prev;
        });
      }
    };

    const el = containerRef.current;
    if (el) {
      el.addEventListener('wheel', handleWheel, { passive: false });
    }

    return () => {
      if (el) {
        el.removeEventListener('wheel', handleWheel);
      }
    };
  }, []);

  const handleNext = () => {
    if (index < SCALE_ITEMS.length - 1) {
      sound.playPop();
      setIndex(index + 1);
    }
  };

  const handlePrev = () => {
    if (index > 0) {
      sound.playPop();
      setIndex(index - 1);
    }
  };

  return (
    <ExperimentShell
      id="scale-universe"
      title="Scale of the Cosmos"
      category="Science & Cosmos"
      accentColor="#BF5AF2"
      onRestart={() => setIndex(8)}
    >
      <div
        ref={containerRef}
        className="relative flex-1 w-full h-[calc(100vh-3.5rem)] bg-[#04060F] overflow-hidden flex flex-col items-center justify-between p-6 select-none"
        style={{
          background: 'radial-gradient(ellipse at center, #111827 0%, #080C16 50%, #030509 100%)',
        }}
      >
        {/* Top Floating Telemetry & Exponent Badge */}
        <div className="z-20 flex flex-col items-center gap-2 mt-2">
          <div className="flex items-center gap-3 bg-slate-950/85 backdrop-blur-xl border border-purple-500/40 px-5 py-2 rounded-full shadow-2xl">
            <span className="text-xs font-mono font-bold text-purple-300">
              SCALE POWER: 10^{item.exponent} METERS
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-mono text-cyan-300 font-bold uppercase">{item.category}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md transition-all">
            {item.name}
          </h2>
          <p className="text-base sm:text-lg font-mono font-bold text-cyan-300">{item.size}</p>
        </div>

        {/* Center Animated Visual Container (Morphs with real SVG / Procedural Graphics on Scroll) */}
        <div className="relative flex-1 w-full flex items-center justify-center my-4 z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              initial={{ scale: 0.4, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 2.2, opacity: 0, rotate: 10 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="flex flex-col items-center justify-center"
            >
              {item.renderVisual()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Scientific Info & Trivia Card */}
        <div className="z-20 max-w-xl w-full bg-slate-950/85 backdrop-blur-2xl border border-slate-800 p-4 rounded-2xl shadow-2xl space-y-2 text-center">
          <p className="text-xs sm:text-sm text-slate-200 font-sans leading-relaxed">{item.desc}</p>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-yellow-300/90 pt-1 border-t border-slate-850">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            <span>{item.trivia}</span>
          </div>
        </div>

        {/* Bottom Interactive Scale Slider & Scroll Prompt */}
        <div className="z-20 flex flex-col items-center gap-3 w-full max-w-md mt-4">
          <div className="flex items-center gap-4 w-full">
            <button
              onClick={handlePrev}
              disabled={index === 0}
              onMouseEnter={() => setCursorState('HOVER')}
              onMouseLeave={() => setCursorState('DEFAULT')}
              className="p-3 rounded-full bg-slate-900/90 border border-purple-500/30 text-white hover:bg-purple-500/20 disabled:opacity-30 transition-all shadow-lg"
              title="Zoom In"
            >
              <ZoomIn className="w-5 h-5 text-purple-300" />
            </button>

            <input
              type="range"
              min={0}
              max={SCALE_ITEMS.length - 1}
              value={index}
              onChange={(e) => {
                sound.playPop();
                setIndex(parseInt(e.target.value));
              }}
              className="w-full accent-purple-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />

            <button
              onClick={handleNext}
              disabled={index === SCALE_ITEMS.length - 1}
              onMouseEnter={() => setCursorState('HOVER')}
              onMouseLeave={() => setCursorState('DEFAULT')}
              className="p-3 rounded-full bg-slate-900/90 border border-purple-500/30 text-white hover:bg-purple-500/20 disabled:opacity-30 transition-all shadow-lg"
              title="Zoom Out"
            >
              <ZoomOut className="w-5 h-5 text-purple-300" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <ArrowUp className="w-3 h-3 text-purple-400" />
            <ArrowDown className="w-3 h-3 text-cyan-400" />
            <span>Scroll with mouse wheel or trackpad to zoom scale</span>
          </div>
        </div>
      </div>
    </ExperimentShell>
  );
};

export default ScaleUniverse;
