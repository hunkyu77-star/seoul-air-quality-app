export interface Room {
  id: string;
  name: string;
  englishName: string;
  size: number; // in square meters
  targetSize: number; // target size from user requirements
  x: number; // grid coordinates (in mm, 0 to 8000)
  y: number; // grid coordinates (in mm, 0 to 6000)
  w: number; // width in mm
  h: number; // height in mm
  color: string;
  borderColor: string;
  equipment: string[];
  description: string;
  flowStep: number; // index in production flow: 1 to 8
  safetyRules: string[];
  expansionInfo: string;
  isWetZone: boolean;
}

export interface Equipment {
  id: string;
  name: string;
  type: 'workbench' | 'rack' | 'sink' | 'cart' | 'office' | 'pallet' | 'utility';
  roomId: string;
  x: number; // relative to room or absolute? Let's use absolute mm coordinates for easy CAD dragging
  y: number;
  w: number; // width in mm
  h: number; // height in mm
  rotation: number; // 0, 90, 180, 270
}

export interface SafetyItem {
  id: string;
  type: 'fire_extinguisher' | 'ventilation' | 'emergency_light' | 'first_aid' | 'safety_sign';
  name: string;
  x: number; // absolute mm coordinates
  y: number;
}

export interface FlowConnection {
  fromRoomId: string;
  toRoomId: string;
  label: string;
  points: { x: number; y: number }[]; // coordinates for flow path arrows
}

export interface Wall {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  type: 'outer' | 'inner';
}

export interface Door {
  id: string;
  x: number;
  y: number;
  width: number;
  type: 'main' | 'emergency' | 'sliding' | 'swing';
  direction: 'up' | 'down' | 'left' | 'right';
  swing: 'in' | 'out';
  angle: number;
}

export interface Window {
  id: string;
  x: number;
  y: number;
  width: number;
  orientation: 'horizontal' | 'vertical';
}
