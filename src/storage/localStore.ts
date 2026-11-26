import { createCloudAdapter } from './azureAdapter';
import { createSalt, hashPassword, verifyPassword } from './auth';
import { levelFromXp } from '../game/leveling';
import { DEFAULT_STATS, type AuthStore, type PlayerStats, type ToolId, type UserAccount } from '../types';

const STORAGE_KEY = 'paint-rush:v1';

function emptyStore(): AuthStore {
  return { users: {}, currentUser: null };
}

function normalizeStats(stats: PlayerStats): PlayerStats {
  const xp = stats.xp ?? (stats.completedOrders ?? 0) * 18;
  const { level } = levelFromXp(xp);
  return {
    ...DEFAULT_STATS,
    ...stats,
    ownedTools: stats.ownedTools?.length ? stats.ownedTools : [...DEFAULT_STATS.ownedTools],
    xp,
    level,
  };
}

function readRaw(): AuthStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as AuthStore;
    if (!parsed.users) return emptyStore();
    for (const key of Object.keys(parsed.users)) {
      parsed.users[key].stats = normalizeStats(parsed.users[key].stats);
    }
    return parsed;
  } catch {
    return emptyStore();
  }
}

function writeRaw(store: AuthStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  // Hook for future Azure sync
  const cloud = createCloudAdapter();
  if (cloud) {
    void cloud.saveStore(store).catch(() => {
      /* local remains source of truth for MVP */
    });
  }
}

export const LocalStore = {
  getStore(): AuthStore {
    return readRaw();
  },

  getCurrentUser(): UserAccount | null {
    const store = readRaw();
    if (!store.currentUser) return null;
    return store.users[store.currentUser] ?? null;
  },

  logout(): void {
    const store = readRaw();
    store.currentUser = null;
    writeRaw(store);
  },

  async register(username: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
    const clean = username.trim().toLowerCase();
    if (clean.length < 3) return { ok: false, error: 'Username must be at least 3 characters.' };
    if (password.length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };

    const store = readRaw();
    if (store.users[clean]) return { ok: false, error: 'That username is already taken.' };

    const salt = createSalt();
    const passwordHash = await hashPassword(password, salt);
    const account: UserAccount = {
      username: clean,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
      stats: { ...DEFAULT_STATS, ownedTools: [...DEFAULT_STATS.ownedTools] },
    };
    store.users[clean] = account;
    store.currentUser = clean;
    writeRaw(store);
    return { ok: true };
  },

  async login(username: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
    const clean = username.trim().toLowerCase();
    const store = readRaw();
    const user = store.users[clean];
    if (!user) return { ok: false, error: 'No account found with that username.' };
    const valid = await verifyPassword(password, user.salt, user.passwordHash);
    if (!valid) return { ok: false, error: 'Incorrect password.' };
    store.currentUser = clean;
    writeRaw(store);
    return { ok: true };
  },

  updateStats(mutator: (stats: PlayerStats) => void): PlayerStats {
    const store = readRaw();
    const user = store.currentUser ? store.users[store.currentUser] : null;
    if (!user) throw new Error('Not logged in');
    mutator(user.stats);
    writeRaw(store);
    return user.stats;
  },

  buyTool(toolId: ToolId, price: number): { ok: true; stats: PlayerStats } | { ok: false; error: string } {
    const store = readRaw();
    const user = store.currentUser ? store.users[store.currentUser] : null;
    if (!user) return { ok: false, error: 'Not logged in' };
    if (user.stats.ownedTools.includes(toolId)) return { ok: false, error: 'Already owned' };
    if (user.stats.balance < price) return { ok: false, error: 'Not enough coins' };
    user.stats.balance -= price;
    user.stats.ownedTools.push(toolId);
    writeRaw(store);
    return { ok: true, stats: user.stats };
  },
};
