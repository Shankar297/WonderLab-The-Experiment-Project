import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { Sparkles, Users, Zap, Globe, ArrowLeft, ArrowRight, Clock, Award, Compass } from 'lucide-react';

interface Milestone {
  id: string;
  year: string;
  epoch: string;
  title: string;
  population: string;
  breakthrough: string;
  desc: string;
  trivia: string;
  accentColor: string;
  renderDiorama: () => React.ReactNode;
}

const MILESTONES: Milestone[] = [
  {
    id: 'sapiens',
    year: '300,000 BCE',
    epoch: 'Paleolithic Era (Stone Age)',
    title: 'Emergence of Homo Sapiens & Fire',
    population: '~10,000 Humans',
    breakthrough: 'Controlled Fire & Flint Tools',
    desc: 'Anatomically modern humans evolve in the African savanna, mastering fire for cooking, warmth, and collective storytelling.',
    trivia: 'Cooking food allowed human ancestors to spend less energy digesting raw meat, fueling rapid brain development.',
    accentColor: '#FF6B00',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        {/* Glowing Campfire Flames & Embers */}
        <div className="relative w-32 h-32 flex items-center justify-center">
          <div className="absolute w-24 h-24 rounded-full bg-orange-600/30 blur-2xl animate-pulse" />
          <div className="w-16 h-24 bg-gradient-to-t from-red-600 via-orange-500 to-yellow-300 rounded-full animate-bounce filter blur-[1px] shadow-[0_0_50px_#ff6b00]" />
          <div className="absolute bottom-2 w-20 h-4 bg-amber-950 rounded-full border border-amber-800" />
          {/* Sparkles */}
          <div className="absolute top-2 left-6 w-2 h-2 bg-yellow-300 rounded-full animate-ping" />
          <div className="absolute top-6 right-8 w-1.5 h-1.5 bg-orange-300 rounded-full animate-ping" />
        </div>
        <div className="text-xs font-mono text-orange-300 mt-3">🔥 First Hearth Fires</div>
      </div>
    ),
  },
  {
    id: 'agriculture',
    year: '10,000 BCE',
    epoch: 'Neolithic Revolution',
    title: 'Agriculture & Permanent Settlements',
    population: '~5 Million Humans',
    breakthrough: 'Crop Cultivation & Animal Domestication',
    desc: 'Humans transition from nomadic foraging to farming wheat and barley in the Fertile Crescent, giving birth to villages and cities.',
    trivia: 'The discovery of beer brewing may have been a major psychological incentive for hunter-gatherers to settle down and farm grain.',
    accentColor: '#10B981',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        {/* Golden Sun & Swaying Crops */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 shadow-[0_0_60px_rgba(245,158,11,0.6)] animate-pulse" />
        <div className="flex gap-2 mt-4">
          <div className="w-3 h-16 bg-emerald-500 rounded-t-full rotate-[-6deg] animate-pulse" />
          <div className="w-3 h-20 bg-emerald-400 rounded-t-full rotate-[3deg] animate-pulse" />
          <div className="w-3 h-14 bg-emerald-500 rounded-t-full rotate-[-4deg] animate-pulse" />
          <div className="w-3 h-18 bg-emerald-400 rounded-t-full rotate-[6deg] animate-pulse" />
        </div>
        <div className="text-xs font-mono text-emerald-300 mt-2">🌾 The Fertile Crescent</div>
      </div>
    ),
  },
  {
    id: 'writing',
    year: '3,200 BCE',
    epoch: 'Bronze Age Civilization',
    title: 'Invention of Writing & Pyramids',
    population: '~25 Million Humans',
    breakthrough: 'Cuneiform Script & Monumental Architecture',
    desc: 'Sumerians carve cuneiform characters on clay tablets and Egyptians construct the Great Pyramids, preserving human memory across generations.',
    trivia: 'The earliest recorded written records in Mesopotamia were not poetry or philosophy, but accounting receipts for beer and barley rations.',
    accentColor: '#F59E0B',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        {/* Pyramid Silhouette under Starlight */}
        <div className="w-0 h-0 border-l-[80px] border-l-transparent border-r-[80px] border-r-transparent border-b-[100px] border-b-amber-600 relative flex items-center justify-center shadow-[0_0_50px_rgba(245,158,11,0.4)]">
          <div className="absolute top-8 text-amber-200 text-xs font-mono">𓀀 𓃠 𓆣</div>
        </div>
        <div className="w-48 h-3 bg-amber-800 rounded-full mt-2" />
        <div className="text-xs font-mono text-amber-300 mt-2">📜 Recorded History Begins</div>
      </div>
    ),
  },
  {
    id: 'printing',
    year: '1440 CE',
    epoch: 'The Renaissance & Enlightenment',
    title: 'Gutenberg Movable Type Press',
    population: '~450 Million Humans',
    breakthrough: 'Mass Production of Books & Science',
    desc: 'Johannes Gutenberg invents movable metal type printing, democratizing literacy and triggering the Scientific Revolution.',
    trivia: 'Before the printing press, a scribe took roughly an entire year to hand-copy a single Bible on animal parchment.',
    accentColor: '#8B5CF6',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-36 h-40 bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-900 border-2 border-purple-400 rounded-xl p-3 shadow-[0_0_50px_rgba(139,92,246,0.5)] flex flex-col justify-between">
          <div className="flex justify-between border-b border-purple-500/40 pb-1">
            <span className="text-[10px] font-mono text-purple-300">TYPE 1440</span>
            <span className="text-[10px] font-mono text-yellow-300">★ ★ ★</span>
          </div>
          <div className="space-y-1.5 font-mono text-[9px] text-purple-200 text-left">
            <p>A B C D E F G</p>
            <p>H I J K L M N</p>
            <p>O P Q R S T U</p>
          </div>
          <div className="text-[9px] font-bold text-center bg-purple-500/30 rounded py-0.5 text-purple-200">INK PRESS</div>
        </div>
        <div className="text-xs font-mono text-purple-300 mt-3">⚙️ Knowledge Democratization</div>
      </div>
    ),
  },
  {
    id: 'industrial',
    year: '1760 CE',
    epoch: 'The Industrial Revolution',
    title: 'Steam Engine & Mechanization',
    population: '~800 Million Humans',
    breakthrough: 'Fossil Energy & Factory Automation',
    desc: 'James Watt perfects the steam engine, replacing human muscle with mechanical horsepower and reshaping global cities.',
    trivia: 'A single steam locomotive could transport more cargo in one day than 500 horses could move in a month.',
    accentColor: '#EF4444',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-32 h-32 rounded-full border-4 border-dashed border-rose-500 animate-[spin_6s_linear_infinite] flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.5)]">
          <div className="w-16 h-16 rounded-full bg-rose-600 border-2 border-white flex items-center justify-center text-xs font-bold text-white shadow-inner">
            STEAM
          </div>
        </div>
        <div className="text-xs font-mono text-rose-300 mt-3">🚂 Mechanized Industry</div>
      </div>
    ),
  },
  {
    id: 'apollo',
    year: '1969 CE',
    epoch: 'The Space Age',
    title: 'Apollo 11 Lunar Landing',
    population: '3.6 Billion Humans',
    breakthrough: 'Interplanetary Space Travel',
    desc: 'Neil Armstrong and Buzz Aldrin step onto the lunar surface of the Sea of Tranquility: "One small step for man, one giant leap for mankind."',
    trivia: 'The Apollo guidance computer had just 4 kilobytes of RAM—thousands of times less memory than a modern greeting card.',
    accentColor: '#0A84FF',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-40 h-40 rounded-full bg-slate-300 border-4 border-slate-100 shadow-[0_0_60px_rgba(10,132,255,0.6)] relative flex items-center justify-center overflow-hidden">
          {/* Craters */}
          <div className="absolute top-4 left-6 w-8 h-8 rounded-full bg-slate-400/60 shadow-inner" />
          <div className="absolute bottom-6 right-8 w-12 h-12 rounded-full bg-slate-400/50 shadow-inner" />
          <div className="absolute top-12 right-6 w-6 h-6 rounded-full bg-slate-400/40 shadow-inner" />
          {/* Lunar Module Marker */}
          <div className="w-8 h-8 bg-yellow-400 rounded border border-white flex items-center justify-center text-xs font-bold text-slate-950 shadow-lg">
            🦅
          </div>
        </div>
        <div className="text-xs font-mono text-blue-300 mt-3">🌕 The Moon (Tranquility Base)</div>
      </div>
    ),
  },
  {
    id: 'web',
    year: '1991 CE',
    epoch: 'The Information Age',
    title: 'World Wide Web & Internet',
    population: '5.4 Billion Humans',
    breakthrough: 'Hypertext & Global Interconnectedness',
    desc: 'Tim Berners-Lee launches the World Wide Web, connecting billions of minds in an instantaneous global planetary network.',
    trivia: 'The first web server was hosted on a NeXT computer at CERN with a handwritten sticker: "This machine is a server. DO NOT POWER IT DOWN!"',
    accentColor: '#06B6D4',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-40 h-40 rounded-full border-2 border-cyan-400/60 flex items-center justify-center animate-[spin_10s_linear_infinite] shadow-[0_0_50px_rgba(6,182,212,0.5)]">
          <div className="w-28 h-28 rounded-full border border-dashed border-cyan-300 flex items-center justify-center">
            <Globe className="w-12 h-12 text-cyan-300 animate-pulse" />
          </div>
        </div>
        <div className="text-xs font-mono text-cyan-300 mt-3">🌐 Planetary Neural Web</div>
      </div>
    ),
  },
  {
    id: 'ai',
    year: '2026 CE',
    epoch: 'The AI & Synthetic Intelligence Era',
    title: 'Autonomous Artificial Intelligence',
    population: '8.2 Billion Humans',
    breakthrough: 'Neural Reasoning & Synthetic Biology',
    desc: 'Multi-modal autonomous foundation models collaborate seamlessly with human creators, accelerating discoveries in fusion, genetics, and quantum computing.',
    trivia: 'Modern neural networks calculate trillions of synaptic floating-point operations per second to generate creative solutions in real-time.',
    accentColor: '#BF5AF2',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-44 h-44 rounded-3xl bg-gradient-to-tr from-purple-900 via-indigo-900 to-cyan-900 border-2 border-purple-400 p-4 flex items-center justify-center shadow-[0_0_70px_rgba(191,90,242,0.7)] relative animate-pulse">
          <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/40 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-purple-300 animate-spin-slow" />
          </div>
          {/* Synaptic Nodes */}
          <div className="absolute top-2 left-2 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
          <div className="absolute bottom-2 right-2 w-2.5 h-2.5 bg-purple-400 rounded-full animate-ping" />
          <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-yellow-400 rounded-full animate-ping" />
        </div>
        <div className="text-xs font-mono text-purple-300 mt-3">🧠 Human + AI Co-Evolution</div>
      </div>
    ),
  },
  {
    id: 'interplanetary',
    year: '2100+ CE',
    epoch: 'The Interplanetary Frontier',
    title: 'Mars Colonies & Fusion Energy',
    population: '~10 Billion (Earth + Mars)',
    breakthrough: 'Terraforming & Dyson Swarms',
    desc: 'Humanity establishes multi-planetary settlements across Mars and the asteroid belt, sustained by zero-emission nuclear fusion.',
    trivia: 'A Martian year lasts 687 Earth days, meaning future Mars colonists celebrate birthdays once every two Earth years.',
    accentColor: '#FF375F',
    renderDiorama: () => (
      <div className="relative w-64 h-64 flex flex-col items-center justify-center">
        <div className="w-40 h-40 rounded-full bg-gradient-to-br from-red-600 via-amber-600 to-rose-700 border-4 border-rose-400 shadow-[0_0_60px_rgba(255,55,95,0.6)] flex items-center justify-center relative">
          <div className="w-16 h-16 rounded-full bg-cyan-400/30 border border-cyan-300 backdrop-blur-md flex items-center justify-center text-[10px] font-bold text-white">
            BIODOME
          </div>
        </div>
        <div className="text-xs font-mono text-rose-300 mt-3">🪐 Multi-Planetary Civilization</div>
      </div>
    ),
  },
];

export const HumanTimeline: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);
  const [activeIdx, setActiveIdx] = useState(7); // Default: 2026 CE (AI Era)
  const containerRef = useRef<HTMLDivElement>(null);

  const milestone = MILESTONES[activeIdx];

  // Mouse wheel horizontal epoch scrolling
  useEffect(() => {
    let lastWheel = 0;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheel < 120) return;
      lastWheel = now;

      if (e.deltaY > 0) {
        // Scroll forward
        setActiveIdx((prev) => {
          if (prev < MILESTONES.length - 1) {
            sound.playPop();
            return prev + 1;
          }
          return prev;
        });
      } else if (e.deltaY < 0) {
        // Scroll backward
        setActiveIdx((prev) => {
          if (prev > 0) {
            sound.playPop();
            return prev - 1;
          }
          return prev;
        });
      }
    };

    const el = containerRef.current;
    if (el) el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      if (el) el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const handleNext = () => {
    if (activeIdx < MILESTONES.length - 1) {
      sound.playPop();
      setActiveIdx(activeIdx + 1);
    }
  };

  const handlePrev = () => {
    if (activeIdx > 0) {
      sound.playPop();
      setActiveIdx(activeIdx - 1);
    }
  };

  return (
    <ExperimentShell
      id="human-timeline"
      title="Human Timeline & Milestones"
      category="Science & Cosmos"
      accentColor="#FF9500"
      onRestart={() => setActiveIdx(0)}
    >
      <div
        ref={containerRef}
        className="relative flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col items-center justify-between p-6 select-none"
        style={{
          background: 'radial-gradient(ellipse at center, #181126 0%, #0C0816 50%, #040308 100%)',
        }}
      >
        {/* Top Floating Era Header & Year */}
        <div className="z-20 flex flex-col items-center gap-2 mt-2">
          <div className="flex items-center gap-3 bg-slate-950/85 backdrop-blur-xl border border-orange-500/40 px-5 py-2 rounded-full shadow-2xl">
            <Clock className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-xs font-mono font-bold text-orange-300 uppercase">{milestone.epoch}</span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-mono font-extrabold text-white px-2 py-0.5 rounded bg-orange-500/20">
              {milestone.year}
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md text-center">
            {milestone.title}
          </h2>
        </div>

        {/* Center Animated Milestone Diorama (Framer Motion spring transitions) */}
        <div className="relative flex-1 w-full flex items-center justify-center my-3 z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={milestone.id}
              initial={{ scale: 0.6, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.4, opacity: 0, y: -20 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="flex flex-col items-center justify-center"
            >
              {milestone.renderDiorama()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Civilization Telemetry Metrics & Trivia Card */}
        <div className="z-20 max-w-xl w-full bg-slate-950/85 backdrop-blur-2xl border border-slate-800 p-5 rounded-3xl shadow-2xl space-y-3 text-center">
          <p className="text-xs sm:text-sm text-slate-200 font-sans leading-relaxed">{milestone.desc}</p>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center gap-2">
              <Users className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-slate-300 font-bold">{milestone.population}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center gap-2">
              <Zap className="w-3.5 h-3.5 text-yellow-400" />
              <span className="text-yellow-300 font-bold truncate">{milestone.breakthrough}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-orange-300/90 pt-1">
            <Sparkles className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
            <span>{milestone.trivia}</span>
          </div>
        </div>

        {/* Bottom Interactive Epoch Scrub Rail */}
        <div className="z-20 flex flex-col items-center gap-3 w-full max-w-2xl mt-3">
          <div className="flex items-center gap-2 w-full overflow-x-auto no-scrollbar py-2 px-2">
            <button
              onClick={handlePrev}
              disabled={activeIdx === 0}
              onMouseEnter={() => setCursorState('HOVER')}
              onMouseLeave={() => setCursorState('DEFAULT')}
              className="p-2.5 rounded-full bg-slate-900/90 border border-orange-500/30 text-white disabled:opacity-20 hover:bg-orange-500/20 transition-all flex-shrink-0"
              title="Previous Era"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-1 py-1">
              {MILESTONES.map((m, idx) => (
                <button
                  key={m.id}
                  onClick={() => {
                    sound.playPop();
                    setActiveIdx(idx);
                  }}
                  onMouseEnter={() => setCursorState('HOVER')}
                  onMouseLeave={() => setCursorState('DEFAULT')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold whitespace-nowrap transition-all duration-200 ${
                    activeIdx === idx
                      ? 'bg-orange-500 text-slate-950 shadow-[0_0_20px_rgba(255,149,0,0.6)] scale-105'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {m.year}
                </button>
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={activeIdx === MILESTONES.length - 1}
              onMouseEnter={() => setCursorState('HOVER')}
              onMouseLeave={() => setCursorState('DEFAULT')}
              className="p-2.5 rounded-full bg-slate-900/90 border border-orange-500/30 text-white disabled:opacity-20 hover:bg-orange-500/20 transition-all flex-shrink-0"
              title="Next Era"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[10px] font-mono text-slate-400">
            Scroll with mouse wheel or click any epoch button to travel through time
          </div>
        </div>
      </div>
    </ExperimentShell>
  );
};

export default HumanTimeline;
