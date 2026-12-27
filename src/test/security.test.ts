import { describe, expect, it } from "vitest";
import { createRequestBudget } from "../lib/request-budget.server";
import { mergeDecks } from "../lib/sync";
import type { Deck } from "../lib/decks";

describe("request budget", () => {
  it("limits concurrency and requests, and resets after the window", () => {
    let time = 0;
    const acquire = createRequestBudget(2, 1000, 1, () => time);
    const first = acquire()!;
    expect(acquire()).toBeNull();
    first();
    first();
    const second = acquire()!;
    second();
    expect(acquire()).toBeNull();
    time = 1000;
    expect(acquire()).toBeTypeOf("function");
  });
});

describe("safe sync merge", () => {
  const deck = (id: string, name: string): Deck => ({
    id,
    name,
    course: "",
    createdAt: 0,
    cards: [],
    materials: "",
  });
  it("keeps local changes and adds remote-only decks", () => {
    const local = [deck("a", "edited")];
    const remote = [deck("a", "older"), deck("b", "remote")];
    expect(mergeDecks(local, remote)).toEqual([local[0], remote[1]]);
    expect(local).toHaveLength(1);
  });
});

import { isUsableGeneratedCard } from "../lib/generated-card";

it("rejects placeholder cards returned by small models", () => {
  expect(isUsableGeneratedCard({ front: "Existing cards to avoid repeating", back: "None" })).toBe(
    false,
  );
  expect(
    isUsableGeneratedCard({ front: "What is a cache?", back: "A reusable copy of data." }),
  ).toBe(true);
});
