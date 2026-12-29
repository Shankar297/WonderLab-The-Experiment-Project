import React from 'react';

export interface ExperimentRegistration {
  id: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
}

export const experimentRegistry: Record<string, React.LazyExoticComponent<React.ComponentType<any>>> = {
  'solar-system': React.lazy(() => import('./solar-system/SolarSystem')),
  'deep-ocean': React.lazy(() => import('./deep-ocean/DeepOcean')),
  'scale-universe': React.lazy(() => import('./scale-universe/ScaleUniverse')),
  'human-timeline': React.lazy(() => import('./human-timeline/HumanTimeline')),
  'gravity-playground': React.lazy(() => import('./gravity-playground/GravityPlayground')),
  'perfect-shape': React.lazy(() => import('./perfect-shape/PerfectShape')),
  'planet-generator': React.lazy(() => import('./planet-generator/PlanetGenerator')),
  'infinite-canvas': React.lazy(() => import('./infinite-canvas/InfiniteCanvas')),
  'color-psychology': React.lazy(() => import('./color-psychology/ColorPsychology')),
  'weather-simulator': React.lazy(() => import('./weather-simulator/WeatherSimulator')),
  'particle-playground': React.lazy(() => import('./particle-playground/ParticlePlayground')),
  'time-machine': React.lazy(() => import('./time-machine/TimeMachine')),
  'sound-visualizer': React.lazy(() => import('./sound-visualizer/SoundVisualizer')),
  'graphing-calculator': React.lazy(() => import('./graphing-calculator/GraphingCalculator')),
};
