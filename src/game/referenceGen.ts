import { payMultiplierForLevel, subjectTierForLevel } from './leveling';
import { getSubject, pickSubject } from './subjects';
import type { OrderBrief } from '../types';

const CUSTOMERS = [
  { name: 'Mia', mood: 'happy' as const },
  { name: 'Leo', mood: 'neutral' as const },
  { name: 'Ava', mood: 'happy' as const },
  { name: 'Max', mood: 'grumpy' as const },
  { name: 'Zoe', mood: 'happy' as const },
  { name: 'Sam', mood: 'neutral' as const },
  { name: 'Nina', mood: 'happy' as const },
  { name: 'Omar', mood: 'grumpy' as const },
];

/** Mulberry32 seeded PRNG */
export function rng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function createOrder(level: number, completedOrders: number): OrderBrief {
  const tier = subjectTierForLevel(level);
  const seed = (Date.now() ^ (completedOrders * 9973) ^ (level * 7919)) >>> 0;
  const subject = pickSubject(tier, seed);
  const customer = CUSTOMERS[completedOrders % CUSTOMERS.length];
  const mult = payMultiplierForLevel(level);
  const maxPay = Math.round(subject.basePay * mult + completedOrders * 6);
  const timeLimit = Math.max(40, 78 + subject.timeBonus - tier * 3);

  return {
    customerName: customer.name,
    customerMood: customer.mood,
    maxPay,
    timeLimit,
    difficulty: tier,
    seed,
    subjectId: subject.id,
    subjectName: subject.name,
    level,
  };
}

export function drawReference(
  canvas: HTMLCanvasElement,
  order: OrderBrief,
  size = 512,
): void {
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = rng(order.seed);
  const def = getSubject(order.subjectId) ?? pickSubject(order.difficulty, order.seed);
  def.draw(ctx, size, rand);
}
