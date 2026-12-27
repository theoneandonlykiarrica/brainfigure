import { describe, it, expect } from "vitest";
import { computeStreak } from "../lib/streak";
import { withoutDuplicates } from "../lib/decks";
import { parseCsv, rowsToCards } from "../lib/sheet";

describe("study streak", () => {
  const today = new Date(2026, 11, 2);
  it("counts consecutive days ending today", () => {
    expect(computeStreak(["2026-11-30", "2026-12-01", "2026-12-02"], today)).toBe(3);
  });
  it("keeps yesterday's streak alive before studying today", () => {
    expect(computeStreak(["2026-11-30", "2026-12-01"], today)).toBe(2);
  });
  it("resets after a missed day", () => {
    expect(computeStreak(["2026-11-29", "2026-12-02"], today)).toBe(1);
    expect(computeStreak(["2026-11-29"], today)).toBe(0);
  });
});

describe("duplicate cards across decks", () => {
  it("skips cards already in other decks, ignoring case and punctuation", () => {
    const out = withoutDuplicates(
      [{ front: "What is mitosis?" }, { front: "Meiosis" }],
      ["what is MITOSIS"],
    );
    expect(out.map((c) => c.front)).toEqual(["Meiosis"]);
  });
  it("skips repeats within the new batch", () => {
    expect(withoutDuplicates([{ front: "ATP" }, { front: "atp" }], [])).toHaveLength(1);
  });
});

describe("spreadsheet import", () => {
  it("reads header columns in any order", () => {
    const cards = rowsToCards(parseCsv('Topic,Term,Definition\nCells,"Cell, wall",Rigid layer\n'));
    expect(cards).toEqual([
      { front: "Cell, wall", back: "Rigid layer", topic: "Cells", example: undefined },
    ]);
  });
  it("treats headerless sheets as front, back", () => {
    expect(rowsToCards([["ATP", "Energy molecule"]])[0]).toMatchObject({
      front: "ATP",
      back: "Energy molecule",
      topic: "Imported",
    });
  });
});
