import { describe, it, expect } from "vitest";
import { rate, startSession, RELEARN_GAP } from "../lib/study";

const s0 = { queue: ["a", "b", "c", "d", "e", "f"], missed: {}, seen: 0 };

describe("spaced repetition", () => {
  it("Got it removes the card from the session", () => {
    expect(rate(s0, "got").queue).toEqual(["b", "c", "d", "e", "f"]);
  });
  it("Still learning brings the card back sooner", () => {
    const s = rate(s0, "learning");
    expect(s.queue.indexOf("a")).toBe(RELEARN_GAP);
  });
  it("cards missed repeatedly come back more often", () => {
    const long = {
      queue: ["a", "b", "c", "d", "e", "f", "g", "h", "i"],
      missed: { a: 1 },
      seen: 0,
    };
    const s = rate(long, "learning");
    expect(s.queue.filter((x) => x === "a").length).toBe(2);
  });
  it("still-learning cards start first", () => {
    const base = { front: "", back: "", topic: "", reviews: 1 };
    const s = startSession([
      { ...base, id: "x", streak: 3, lastRating: "got" },
      { ...base, id: "y", streak: 0, lastRating: "learning" },
    ]);
    expect(s.queue[0]).toBe("y");
  });
});
