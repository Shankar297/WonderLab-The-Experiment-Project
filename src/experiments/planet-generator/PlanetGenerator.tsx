import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { sound } from '../../utils/sound';
import { Shuffle, Sparkles } from 'lucide-react';
import * as THREE from 'three';

const Planet3D: React.FC<{ color: string; ringColor: string; hasRing: boolean }> = ({ color, ringColor, hasRing }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.4;
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.2;
  });

  return (
    <group>
      {/* 3D Sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.2} />
      </mesh>

      {/* Planetary Ring */}
      {hasRing && (
        <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
          <ringGeometry args={[2.8, 3.8, 32]} />
          <meshBasicMaterial color={ringColor} side={THREE.DoubleSide} transparent opacity={0.7} />
        </mesh>
      )}

      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
    </group>
  );
};

export const PlanetGenerator: React.FC = () => {
  const [color, setColor] = useState('#64D2FF');
  const [ringColor, setRingColor] = useState('#BF5AF2');
  const [hasRing, setHasRing] = useState(true);
  const [planetName, setPlanetName] = useState('Exoplanet Novis-9');

  const handleReroll = () => {
    sound.playPop();
    const colors = ['#64D2FF', '#FF9500', '#30D158', '#FF375F', '#BF5AF2', '#FFD60A'];
    const names = ['Krypton-X', 'Zephyr Prime', 'Astraea 7', 'Vespera II', 'Gaea Void', 'Titanus Prime'];

    setColor(colors[Math.floor(Math.random() * colors.length)]);
    setRingColor(colors[Math.floor(Math.random() * colors.length)]);
    setHasRing(Math.random() > 0.3);
    setPlanetName(names[Math.floor(Math.random() * names.length)]);
  };

  return (
    <ExperimentShell id="planet-generator" title="Procedural Planet Synthesizer" category="3D WebGL" accentColor="#64D2FF" onRestart={handleReroll}>
      <div className="relative flex-1 w-full bg-[#0B0F19] overflow-hidden flex flex-col items-center justify-center">
        {/* R3F WebGL 3D Canvas */}
        <Canvas className="w-full h-full">
          <Planet3D color={color} ringColor={ringColor} hasRing={hasRing} />
          <OrbitControls enableZoom={true} />
        </Canvas>

        {/* Planet Controls Overlay */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-card/90 backdrop-blur-xl border border-border p-4 rounded-3xl space-y-3 max-w-sm w-full shadow-2xl text-center">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-foreground">{planetName}</h3>
            <p className="text-[11px] font-mono text-text-muted">Procedurally Synthesized 3D Mesh</p>
          </div>

          <button onClick={handleReroll} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full bg-accent-cyan text-slate-950 font-bold text-xs shadow-md hover:scale-105 transition-all">
            <Shuffle className="w-4 h-4" /> Synthesize Random Planet
          </button>
        </div>
      </div>
    </ExperimentShell>
  );
};

export default PlanetGenerator;
