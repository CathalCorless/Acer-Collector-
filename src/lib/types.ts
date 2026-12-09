export type ID = string;

export type Planting = "Container" | "In ground" | "Bonsai";

export interface Tree {
  id: ID;
  cultivar: string;
  species: string;
  nickname?: string;
  planting: Planting;
  location?: string;
  source?: string;
  price?: number;
  acquiredOn?: string; // YYYY-MM-DD
  heightCm?: number;
  grafted?: boolean;
  notes?: string;
  coverPhotoId?: ID;
  createdAt: string;
  updatedAt: string;
}

export type Season = "Spring" | "Summer" | "Autumn" | "Winter";

export interface Photo {
  id: ID;
  treeId: ID;
  blob: Blob;
  takenOn: string; // YYYY-MM-DD
  season: Season;
  caption?: string;
  createdAt: string;
}

export type CareType =
  | "Watering"
  | "Fertilizing"
  | "Pruning"
  | "Repotting"
  | "Pest / disease"
  | "Spraying"
  | "Grafting"
  | "Protection"
  | "Observation"
  | "Other";

export interface CareEvent {
  id: ID;
  treeId?: ID; // undefined = whole collection
  type: CareType;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface Reminder {
  id: ID;
  treeId?: ID; // undefined = applies to the whole collection
  type: CareType;
  everyDays: number;
  nextDue: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface WishItem {
  id: ID;
  cultivar: string;
  species: string;
  priority: 1 | 2 | 3; // 1 = must have
  targetPrice?: number;
  source?: string;
  notes?: string;
  createdAt: string;
}

export interface StoreMap {
  trees: Tree;
  photos: Photo;
  care: CareEvent;
  reminders: Reminder;
  wishlist: WishItem;
}

export type StoreName = keyof StoreMap;
