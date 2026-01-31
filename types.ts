
export enum GhostType {
  ETHEREAL = 'ETHEREAL', // Lady Ghost
  SHADOW = 'SHADOW',     // Slender Entity
  POLTERGEIST = 'POLTERGEIST', // Slimer
  REVENANT = 'REVENANT', // Skeleton
  PHANTOM = 'PHANTOM'    // Alternative Specter
}

export interface GhostState {
  id: string;
  type: GhostType;
  position: { x: number; y: number }; 
  worldAngle: number; 
  distance: number;   
  visibility: number; 
  aggression: number; 
  name: string;
  isCapturing?: boolean;
}

export interface ScannerSettings {
  filter: 'NORMAL' | 'THERMAL' | 'UV' | 'EMF';
  gain: number;
}
