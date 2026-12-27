import type { Card } from "./decks";

export const CATEGORIES = [
  { id: "terminology", label: "Terminology", hint: "Terms, definitions and core concepts" },
  {
    id: "algorithms",
    label: "Algorithms",
    hint: "Step-by-step procedures, data structures and complexity",
  },
  {
    id: "architecture",
    label: "Systems architecture",
    hint: "Components, data flow, pipelines and scale",
  },
  { id: "practical", label: "Practical & code", hint: "Syntax, idioms, worked code and debugging" },
  {
    id: "tradeoffs",
    label: "Trade-offs & failure modes",
    hint: "When not to use it, what breaks and why",
  },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as [CategoryId, ...CategoryId[]];

export function isCategory(v: unknown): v is CategoryId {
  return typeof v === "string" && (CATEGORY_IDS as string[]).includes(v);
}

export function categoryLabel(id: CategoryId | undefined) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? "Uncategorized";
}

/** Cards in a category; "uncategorized" matches older cards without one. */
export function cardsInCategory<T extends Pick<Card, "category">>(
  cards: T[],
  id: CategoryId | "uncategorized" | undefined,
): T[] {
  if (!id) return cards;
  if (id === "uncategorized") return cards.filter((c) => !c.category);
  return cards.filter((c) => c.category === id);
}
