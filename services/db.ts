
import Dexie, { Table } from 'dexie';
import { DiceConfig, DiceRolls, GeneratedImage, GeneratedContent } from '../types';

export interface GenerationEntry {
  id?: number;
  timestamp: number;
  prompt: string;
  diceRolls: DiceRolls;
  images: GeneratedImage[];
  content: GeneratedContent;
  videoTaskId?: string;
}

export interface SettingsEntry {
  id: string; // 'diceConfig'
  config: DiceConfig;
}

export class AppDatabase extends Dexie {
  generations!: Table<GenerationEntry>;
  settings!: Table<SettingsEntry>;

  constructor() {
    super('DrawAGirlDB');
    this.version(1).stores({
      generations: '++id, timestamp, prompt',
      settings: 'id'
    });
  }
}

export const db = new AppDatabase();

// Helper functions
export async function saveGeneration(entry: Omit<GenerationEntry, 'id'>) {
  return await db.generations.add(entry);
}

export async function getAllGenerations() {
  return await db.generations.orderBy('timestamp').reverse().toArray();
}

export async function deleteGeneration(id: number) {
  return await db.generations.delete(id);
}

export async function saveDiceConfig(config: DiceConfig) {
  return await db.settings.put({ id: 'diceConfig', config });
}

export async function getDiceConfig(): Promise<DiceConfig | null> {
  const entry = await db.settings.get('diceConfig');
  return entry ? entry.config : null;
}
