export type CategoryId = 
  | 'all'
  | 'science'
  | 'physics'
  | 'visual'
  | 'games'
  | 'generators'
  | 'audio';

export interface Category {
  id: CategoryId;
  label: string;
  description: string;
  icon: string;
}

export type PreviewType = 
  | 'canvas-particles'
  | 'log-scale'
  | 'timeline-draw'
  | 'orbit-physics'
  | 'circle-precision'
  | 'planet-3d'
  | 'canvas-draw'
  | 'color-matrix'
  | 'weather-rain'
  | 'field-particles'
  | 'time-dial'
  | 'audio-spectrum'
  | 'math-graph';

export interface ExperimentMetadata {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  tags: string[];
  route: string;
  featured?: boolean;
  accentColor: string;
  secondaryColor: string;
  previewType: PreviewType;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  estimatedTime: string;
  badge?: string;
  createdDate: string;
}

export type CursorState = 
  | 'DEFAULT'
  | 'HOVER'
  | 'CLICK'
  | 'DRAG'
  | 'DISCOVER'
  | 'LOADING';
