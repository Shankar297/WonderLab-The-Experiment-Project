import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { ExperimentShell } from '../../components/shell/ExperimentShell';
import { useAppStore } from '../../state/useAppStore';
import { sound } from '../../utils/sound';
import { Play, Pause, X, Eye, Sliders, Compass } from 'lucide-react';
import * as THREE from 'three';

interface PlanetData {
  id: string;
  name: string;
  type: string;
  size: number; // 3D radius
  distance: number; // Orbit radius from Sun
  speed: number; // Orbit angular speed
  color: string;
  initialAngle: number; // Staggered starting angle (0 to 2*PI)
  emissive?: string;
  hasRings?: boolean;
  ringColor?: string;
  diameter: string;
  distFromSun: string;
  orbitPeriod: string;
  moons: number;
  temp: string;
  fact: string;
}

const PLANETS: PlanetData[] = [
  {
    id: 'sun',
    name: 'The Sun ☀️',
    type: 'Yellow Dwarf Star (G2V)',
    size: 2.2,
    distance: 0,
    speed: 0,
    initialAngle: 0,
    color: '#FFD60A',
    emissive: '#FF9500',
    diameter: '1,392,700 km',
    distFromSun: '0 km (Center)',
    orbitPeriod: '230 million years (Galactic)',
    moons: 8,
    temp: '5,500°C (Surface)',
    fact: 'Contains 99.86% of all the mass in the entire Solar System.',
  },
  {
    id: 'mercury',
    name: 'Mercury',
    type: 'Terrestrial Planet',
    size: 0.42,
    distance: 3.8,
    speed: 0.7,
    initialAngle: 0.2,
    color: '#A1A1AA',
    diameter: '4,879 km',
    distFromSun: '57.9 million km (0.39 AU)',
    orbitPeriod: '88 Days',
    moons: 0,
    temp: '-180°C to 430°C',
    fact: 'The smallest planet in the solar system and the closest to the Sun.',
  },
  {
    id: 'venus',
    name: 'Venus',
    type: 'Terrestrial Planet',
    size: 0.6,
    distance: 6.2,
    speed: 0.45,
    initialAngle: 1.1,
    color: '#F59E0B',
    diameter: '12,104 km',
    distFromSun: '108.2 million km (0.72 AU)',
    orbitPeriod: '225 Days',
    moons: 0,
    temp: '462°C (Hottest Planet)',
    fact: 'Spins backwards relative to most planets and has a runaway greenhouse effect.',
  },
  {
    id: 'earth',
    name: 'Earth 🌎',
    type: 'Terrestrial Planet (Home)',
    size: 0.68,
    distance: 8.8,
    speed: 0.32,
    initialAngle: 2.2, // Top-left quadrant
    color: '#0A84FF',
    diameter: '12,742 km',
    distFromSun: '149.6 million km (1.00 AU)',
    orbitPeriod: '365.25 Days',
    moons: 1,
    temp: '-89°C to 58°C',
    fact: 'The only known astronomical object in the universe confirmed to harbor liquid water and life.',
  },
  {
    id: 'mars',
    name: 'Mars 🔴',
    type: 'Terrestrial Planet',
    size: 0.5,
    distance: 11.4,
    speed: 0.24,
    initialAngle: 3.4, // Bottom-left quadrant
    color: '#EF4444',
    diameter: '6,779 km',
    distFromSun: '227.9 million km (1.52 AU)',
    orbitPeriod: '687 Days',
    moons: 2,
    temp: '-125°C to 20°C',
    fact: 'Home to Olympus Mons, the largest volcano in the entire solar system (3x taller than Mt. Everest).',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'Gas Giant',
    size: 1.3,
    distance: 14.8,
    speed: 0.15,
    initialAngle: 4.5, // Bottom-right quadrant
    color: '#F97316',
    diameter: '139,820 km',
    distFromSun: '778.5 million km (5.20 AU)',
    orbitPeriod: '11.86 Years',
    moons: 95,
    temp: '-110°C',
    fact: 'Has a famous Great Red Spot, a storm larger than Earth that has raged for over 300 years.',
  },
  {
    id: 'saturn',
    name: 'Saturn 🪐',
    type: 'Gas Giant',
    size: 1.05,
    distance: 18.2,
    speed: 0.1,
    initialAngle: 5.6, // Top-right quadrant
    color: '#FACC15',
    hasRings: true,
    ringColor: '#FDE047',
    diameter: '116,460 km',
    distFromSun: '1.43 billion km (9.54 AU)',
    orbitPeriod: '29.45 Years',
    moons: 146,
    temp: '-140°C',
    fact: 'Famous for its magnificent ring system made primarily of ice particles, rocky debris, and dust.',
  },
  {
    id: 'uranus',
    name: 'Uranus',
    type: 'Ice Giant',
    size: 0.8,
    distance: 21.6,
    speed: 0.07,
    initialAngle: 1.7, // Top region
    color: '#38BDF8',
    hasRings: true,
    ringColor: '#7DD3FC',
    diameter: '50,724 km',
    distFromSun: '2.87 billion km (19.2 AU)',
    orbitPeriod: '84 Years',
    moons: 28,
    temp: '-195°C',
    fact: 'Rotates on its side with an extreme axial tilt of 98 degrees.',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    type: 'Ice Giant',
    size: 0.78,
    distance: 25.2,
    speed: 0.05,
    initialAngle: 4.9, // Bottom region
    color: '#6366F1',
    diameter: '49,244 km',
    distFromSun: '4.50 billion km (30.1 AU)',
    orbitPeriod: '164.8 Years',
    moons: 16,
    temp: '-200°C',
    fact: 'Features the fastest recorded winds in the solar system, reaching up to 2,100 km/h.',
  },
];

// Custom 3D Full-Frustum Starfield covering 100% of the entire viewport
const CustomStarfield: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const count = 9000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 600;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 600;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 600;

      const shade = 0.65 + Math.random() * 0.35;
      col[i * 3] = shade;
      col[i * 3 + 1] = shade;
      col[i * 3 + 2] = 1.0;
    }
    return [pos, col];
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.z += delta * 0.008;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={1.3} vertexColors transparent opacity={0.9} sizeAttenuation />
    </points>
  );
};

// Single Planet 3D Mesh Component
const PlanetMesh: React.FC<{
  planet: PlanetData;
  orbitScale: number;
  isPaused: boolean;
  onHover: (planet: PlanetData | null) => void;
  onClick: (planet: PlanetData) => void;
  isHovered: boolean;
  isSelected: boolean;
  isAnyPlanetSelected: boolean;
}> = ({ planet, orbitScale, isPaused, onHover, onClick, isHovered, isSelected, isAnyPlanetSelected }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const angleRef = useRef(planet.initialAngle);
  const scaledDistance = planet.distance * orbitScale;

  // Widescreen 16:9 aspect ratio orbit radii
  const radiusX = scaledDistance * 1.35;
  const radiusY = scaledDistance * 0.95;

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
    }

    if (!isPaused && planet.speed > 0 && groupRef.current) {
      angleRef.current += delta * planet.speed * 0.5;
      groupRef.current.position.x = Math.cos(angleRef.current) * radiusX;
      groupRef.current.position.y = Math.sin(angleRef.current) * radiusY;
    }
  });

  const isSun = planet.id === 'sun';
  // Hide other planet labels when any planet is clicked/selected!
  const shouldShowLabel = !isAnyPlanetSelected || isSelected;

  return (
    <group>
      {/* 16:9 Widescreen Orbit Track Circle Ring */}
      {scaledDistance > 0 && (
        <mesh scale={[1.35, 0.95, 1]} position={[0, 0, 0]}>
          <ringGeometry args={[scaledDistance - 0.07, scaledDistance + 0.07, 128]} />
          <meshBasicMaterial
            color={planet.color}
            transparent
            opacity={isHovered || isSelected ? 0.95 : isAnyPlanetSelected ? 0.15 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Orbiting Planet Group */}
      <group
        ref={groupRef}
        position={[
          Math.cos(angleRef.current) * radiusX,
          Math.sin(angleRef.current) * radiusY,
          0,
        ]}
      >
        <mesh
          ref={meshRef}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHover(planet);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHover(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onClick(planet);
          }}
        >
          <sphereGeometry args={[planet.size, 32, 32]} />
          {isSun ? (
            <meshBasicMaterial color={planet.color} />
          ) : (
            <meshStandardMaterial
              color={planet.color}
              roughness={0.4}
              metalness={0.3}
              emissive={isHovered || isSelected ? planet.color : '#000000'}
              emissiveIntensity={isHovered || isSelected ? 0.7 : 0}
            />
          )}
        </mesh>

        {isSun && <pointLight intensity={4.5} distance={150} color="#FFD60A" />}

        {planet.hasRings && (
          <mesh ref={ringRef} rotation={[0.4, 0.6, 0]}>
            <ringGeometry args={[planet.size * 1.4, planet.size * 2.2, 32]} />
            <meshBasicMaterial
              color={planet.ringColor || planet.color}
              side={THREE.DoubleSide}
              transparent
              opacity={0.8}
            />
          </mesh>
        )}

        {/* Clickable 3D Planet Name Label (Hides others when one planet is clicked) */}
        {shouldShowLabel && (
          <Html distanceFactor={30} position={[0, planet.size + 0.8, 0]} center>
            <div
              onClick={(e) => {
                e.stopPropagation();
                onClick(planet);
              }}
              style={{
                borderColor: isHovered || isSelected ? planet.color : `${planet.color}aa`,
                boxShadow: isHovered || isSelected ? `0 0 25px ${planet.color}` : `0 0 12px ${planet.color}55`,
              }}
              className={`bg-slate-950/90 text-white font-mono text-[11px] px-2.5 py-1 rounded-full border shadow-xl backdrop-blur-md font-bold whitespace-nowrap flex items-center gap-1.5 transition-all duration-200 cursor-pointer pointer-events-auto hover:scale-125 ${
                isHovered || isSelected ? 'scale-125 z-50 ring-2 ring-white/60' : 'opacity-95'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: planet.color }}
              />
              {planet.name}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

export const SolarSystem: React.FC = () => {
  const setCursorState = useAppStore((s) => s.setCursorState);

  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetData | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [orbitScale, setOrbitScale] = useState<number>(1.0);

  const controlsRef = useRef<any>(null);

  const handlePlanetClick = (planet: PlanetData) => {
    sound.playPop();
    setIsPaused(true);
    setSelectedPlanet(planet);
    setCursorState('CLICK');
  };

  const handleResumeAnimation = () => {
    sound.playClick(900);
    setIsPaused(false);
    setSelectedPlanet(null);
    setCursorState('DEFAULT');
  };

  const setViewFull = () => {
    sound.playClick(1000);
    setOrbitScale(1.0);
    if (controlsRef.current) {
      controlsRef.current.object.position.set(0, 0, 32);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const setView3DAngle = () => {
    sound.playClick(1200);
    if (controlsRef.current) {
      controlsRef.current.object.position.set(0, -28, 24);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <ExperimentShell
      id="solar-system"
      title="3D Solar System Orrery"
      category="Science & Cosmos"
      accentColor="#FFD60A"
      onRestart={handleResumeAnimation}
    >
      <div
        className="relative flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col items-center justify-center select-none"
        style={{
          background: 'radial-gradient(ellipse at center, #1E1B4B 0%, #0F172A 40%, #050814 85%, #020308 100%)',
        }}
      >
        {/* Full Laptop Screen 3D WebGL Solar System Canvas */}
        <Canvas
          camera={{ position: [0, 0, 32], fov: 50 }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        >
          <ambientLight intensity={0.65} />

          {/* 360-Degree Custom Starfield Filling Entire Viewport */}
          <CustomStarfield />

          {/* Solar System Planetary Mesh Engine */}
          {PLANETS.map((planet) => (
            <PlanetMesh
              key={planet.id}
              planet={planet}
              orbitScale={orbitScale}
              isPaused={isPaused}
              onHover={(p) => {
                setHoveredPlanet(p);
                if (p) setCursorState('HOVER', p.name.toUpperCase());
                else setCursorState('DEFAULT');
              }}
              onClick={handlePlanetClick}
              isHovered={hoveredPlanet?.id === planet.id}
              isSelected={selectedPlanet?.id === planet.id}
              isAnyPlanetSelected={selectedPlanet !== null}
            />
          ))}

          <OrbitControls ref={controlsRef} enableZoom={true} maxDistance={100} minDistance={6} />
        </Canvas>

        {/* Top Control Bar */}
        <div className="absolute top-4 left-6 z-20 bg-slate-950/85 backdrop-blur-xl border border-yellow-400/40 px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-3 text-xs font-mono text-cyan-200">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-400/20 hover:bg-yellow-400/40 text-yellow-300 font-bold transition-all"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            {isPaused ? 'Resume Orbit' : 'Pause Orbit'}
          </button>

          {/* Scale Slider */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-cyan-500/30">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] font-bold text-slate-300 font-mono">Scale: {orbitScale.toFixed(1)}x</span>
            <input
              type="range"
              min="0.5"
              max="1.8"
              step="0.1"
              value={orbitScale}
              onChange={(e) => setOrbitScale(parseFloat(e.target.value))}
              className="w-16 sm:w-24 accent-yellow-400 cursor-pointer"
            />
          </div>

          {/* View Perspective Buttons */}
          <button
            onClick={setViewFull}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-300 font-bold transition-all"
            title="Full Screen Direct View"
          >
            <Eye className="w-3.5 h-3.5" /> Full View
          </button>

          <button
            onClick={setView3DAngle}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 font-bold transition-all"
            title="3D Tilt Perspective"
          >
            <Compass className="w-3.5 h-3.5" /> 3D Tilt
          </button>
        </div>

        {/* Selected Planet Detail Modal */}
        {selectedPlanet && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 bg-slate-950/95 backdrop-blur-2xl border border-yellow-400/60 p-6 rounded-3xl max-w-lg w-[90%] shadow-[0_0_50px_rgba(250,204,21,0.4)] animate-fadeIn text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl font-bold shadow-md"
                  style={{ backgroundColor: selectedPlanet.color }}
                >
                  🪐
                </div>
                <div>
                  <h3 className="text-2xl font-black">{selectedPlanet.name}</h3>
                  <p className="text-xs font-mono text-yellow-300">{selectedPlanet.type}</p>
                </div>
              </div>

              <button
                onClick={handleResumeAnimation}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                title="Resume Animation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase">Diameter</span>
                <p className="font-bold text-white">{selectedPlanet.diameter}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase">Distance from Sun</span>
                <p className="font-bold text-cyan-300">{selectedPlanet.distFromSun}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase">Orbital Period</span>
                <p className="font-bold text-yellow-300">{selectedPlanet.orbitPeriod}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase">Known Moons</span>
                <p className="font-bold text-emerald-400">{selectedPlanet.moons}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans">
              <p className="font-semibold text-slate-100">{selectedPlanet.fact}</p>
            </div>

            <button
              onClick={handleResumeAnimation}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-yellow-400 text-slate-950 font-bold text-xs shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
            >
              <Play className="w-4 h-4 fill-current" /> Resume Planetary Orbits
            </button>
          </div>
        )}
      </div>
    </ExperimentShell>
  );
};

export default SolarSystem;
