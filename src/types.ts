import type { SubjectId } from './game/subjects';

export type ScreenId =
  | 'auth'
  | 'menu'
  | 'play'
  | 'result'
  | 'shop'
  | 'profile'
  | 'settings';

export type { SubjectId };

export type ToolId =
  | 'basic-brush'
  | 'basic-eraser'
  | 'fine-brush'
  | 'wide-brush'
  | 'adjustable-brush'
  | 'extended-palette'
  | 'paint-roller'
  | 'straight-line'
  | 'paint-bucket'
  | 'spray-brush'
  | 'shape-tool'
  | 'gradient-brush'
  | 'eyedropper'
  | 'precision-brush'
  | 'master-brush';

export interface ShopItem {
  id: ToolId;
  name: string;
  description: string;
  price: number;
  icon: string;
  /** Vertical-slice: only these are purchasable/usable */
  available: boolean;
}

export interface PlayerStats {
  balance: number;
  completedOrders: number;
  bestAccuracy: number;
  totalEarned: number;
  ownedTools: ToolId[];
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  /** Painter XP — drives level & subject difficulty */
  xp: number;
  level: number;
}

export interface UserAccount {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
  stats: PlayerStats;
}

export interface AuthStore {
  users: Record<string, UserAccount>;
  currentUser: string | null;
}

export interface OrderBrief {
  customerName: string;
  customerMood: 'happy' | 'neutral' | 'grumpy';
  maxPay: number;
  timeLimit: number;
  /** Subject tier 1–5 */
  difficulty: number;
  seed: number;
  subjectId: SubjectId;
  subjectName: string;
  level: number;
}

export interface PaintResult {
  accuracy: number;
  pay: number;
  maxPay: number;
  doubled: boolean;
  order: OrderBrief;
}

export const DEFAULT_STATS: PlayerStats = {
  balance: 150,
  completedOrders: 0,
  bestAccuracy: 0,
  totalEarned: 0,
  ownedTools: ['basic-brush'],
  soundEnabled: true,
  hapticsEnabled: true,
  xp: 0,
  level: 1,
};
