import type { Card } from "./decks";

/** How many cards later a "Still learning" card comes back in the session. */
export const RELEARN_GAP = 3;

export type Session = {
  queue: string[]; // card ids, front = current
  missed: Record<string, number>; // times marked still learning this session
  seen: number;
};

/** Weakest cards first: never-mastered and low-streak cards lead. */
export function startSession(cards: Card[]): Session {
  const order = [...cards].sort((a, b) => {
    const wa = a.lastRating === "learning" ? -1 : a.streak;
    const wb = b.lastRating === "learning" ? -1 : b.streak;
    return wa - wb;
  });
  return { queue: order.map((c) => c.id), missed: {}, seen: 0 };
}

/**
 * Simple spaced repetition within a session.
 * - "Got it": the card leaves the queue.
 * - "Still learning": the card comes back after RELEARN_GAP cards, and once more
 *   later for every extra miss, so struggling cards show up sooner and more often.
 */
export function rate(s: Session, rating: "got" | "learning"): Session {
  const [current, ...rest] = s.queue;
  if (!current) return s;
  if (rating === "got") return { ...s, queue: rest, seen: s.seen + 1 };
  const misses = (s.missed[current] ?? 0) + 1;
  const queue = [...rest];
  queue.splice(Math.min(RELEARN_GAP, queue.length), 0, current);
  // Extra repetition for cards missed more than once
  if (misses > 1 && queue.length > RELEARN_GAP * 2) {
    queue.splice(RELEARN_GAP * 2, 0, current);
  }
  return { queue, missed: { ...s.missed, [current]: misses }, seen: s.seen + 1 };
}

/** Remove duplicate back-to-back entries left after a "got it". */
export function nextQueue(s: Session): Session {
  const q = s.queue.filter((id, i) => i === 0 || id !== s.queue[i - 1]);
  return { ...s, queue: q };
}

export function applyToCard(c: Card, rating: "got" | "learning"): Card {
  return {
    ...c,
    reviews: c.reviews + 1,
    lastRating: rating,
    streak: rating === "got" ? c.streak + 1 : 0,
  };
}
