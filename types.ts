export type Role = 'user' | 'model' | 'system';

export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}

export interface Faction {
  id: string;
  name: string;
  relationship: number; // -100 to 100
  description: string;
  icon: string;
}

export interface Character {
  id: string;
  name: string;
  title: string;
  description: string;
  status: 'alive' | 'deceased' | 'unknown';
  trust: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'completed' | 'failed';
}

export interface Item {
  id: string;
  name: string;
  type: 'weapon' | 'document' | 'tool' | 'misc';
  description: string;
  quantity: number;
  isEquipped?: boolean;
}

// Updated scenes based on the He Sisters narrative
export type SceneId = 'theatre' | 'residence' | 'settlement' | 'warzone';

export interface Scene {
  id: SceneId;
  name: string;
  description: string;
  imageUrl: string;
}

export type ModalType = 'none' | 'factions' | 'characters' | 'logs' | 'tasks' | 'saveload' | 'settings' | 'inventory';