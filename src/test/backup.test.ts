import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { createBackup, parseBackup, restoreBackup } from "../lib/backup";
import { DECKS_KEY, getSavedDecks, refreshDecks, saveDeck, type Deck } from "../lib/decks";
import { STUDY_DAYS_KEY, getStudyDays, refreshStudyDays } from "../lib/streak";

const deck: Deck = {
  id: "biology",
  name: "Cells",
  course: "Biology",
  createdAt: 100,
  materials: "ATP stores energy.",
  cards: [
    {
      id: "atp",
      front: "ATP?",
      back: "Stores energy",
      topic: "Energy",
      streak: 2,
      reviews: 7,
      lastRating: "got",
      example: "ATP → ADP",
      exampleKind: "text",
      image: "data:image/png;base64,aGVsbG8=",
    },
  ],
};
beforeEach(() => {
  localStorage.clear();
  refreshDecks();
  refreshStudyDays();
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("deck backups", () => {
  it("restores cards, diagrams, examples, source materials and ratings after browser data is cleared", () => {
    saveDeck(deck);
    localStorage.setItem(STUDY_DAYS_KEY, '["2026-12-01","2026-12-02"]');
    const backup = parseBackup(createBackup());
    localStorage.clear();
    refreshDecks();
    refreshStudyDays();
    restoreBackup(backup);
    expect(getSavedDecks()).toEqual([deck]);
    expect(JSON.parse(localStorage.getItem(DECKS_KEY) ?? "[]")).toEqual([deck]);
    expect(getStudyDays()).toEqual(["2026-12-01", "2026-12-02"]);
  });
  it("keeps unrelated decks, replaces matching IDs and combines study days without duplicates", () => {
    saveDeck(deck);
    localStorage.setItem(STUDY_DAYS_KEY, '["2026-12-01"]');
    const backup = parseBackup(createBackup());
    saveDeck({ ...deck, name: "Changed" });
    saveDeck({ ...deck, id: "other", name: "Other" });
    localStorage.setItem(STUDY_DAYS_KEY, '["2026-12-01","2026-12-02"]');
    refreshStudyDays();
    restoreBackup(backup);
    restoreBackup(backup);
    expect(getSavedDecks().map((d) => d.name)).toEqual(["Cells", "Other"]);
    expect(getStudyDays()).toEqual(["2026-12-01", "2026-12-02"]);
  });
  it("preserves personal notes, card hints, and oral feedback when changing browsers", () => {
    const withNotes: Deck = {
      ...deck,
      notes: "Revisit inference vs training",
      cards: deck.cards.map((card) => ({ ...card, tip: "Think about the energy currency" })),
      oralAttempts: [
        {
          id: "attempt",
          cardId: "atp",
          at: 123,
          answer: "ATP stores energy.",
          feedback: {
            assessment: {
              outcome: "complete",
              conceptAccuracy: "correct",
              coverage: "complete",
              reason: "The answer accurately identifies energy storage.",
            },
            knowledgeScore: 100,
            explanationScore: 80,
            explanationFeedback: "A clear short explanation.",
            gapResolution: "no_gap",
            gapFeedback: "Clarification confirms understanding.",
            guideScore: 100,
            technicalScore: null,
            strengths: ["Correct"],
            missing: [],
            corrections: [],
            guideEvidence: ["ATP stores energy."],
            technicalFeedback: "",
            referenceAnswer: "ATP stores energy.",
            followUp: "How is energy used?",
            uncertainty: "",
          },
        },
      ],
    };
    saveDeck(withNotes);
    const backup = parseBackup(createBackup());
    localStorage.clear();
    refreshDecks();
    refreshStudyDays();
    restoreBackup(backup);
    expect(getSavedDecks()[0]).toEqual(withNotes);
  });
  it("rejects malformed and unsupported backups without changing saved data", () => {
    saveDeck(deck);
    for (const text of [
      "invalid",
      "{}",
      createBackup().replace('"version": 1', '"version": 2'),
      createBackup().replace('"reviews": 7', '"reviews": -1'),
    ]) {
      expect(() => parseBackup(text)).toThrow("supported BrainFigure backup");
    }
    expect(getSavedDecks()).toEqual([deck]);
  });
  it("rejects executable image URLs and duplicate deck IDs", () => {
    saveDeck(deck);
    const backup = parseBackup(createBackup());
    expect(() => parseBackup(JSON.stringify({ ...backup, decks: [deck, deck] }))).toThrow();
    expect(() =>
      parseBackup(createBackup().replace("data:image/png;base64,aGVsbG8=", "javascript:alert(1)")),
    ).toThrow();
  });
  it("rolls back persisted data and leaves caches unchanged when storage fills during restore", () => {
    saveDeck(deck);
    const backup = parseBackup(createBackup());
    saveDeck({ ...deck, name: "Newer work" });
    const previous = localStorage.getItem(DECKS_KEY);
    const original = Storage.prototype.setItem;
    let failed = false;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
      key: string,
      value: string,
    ) {
      if (key === STUDY_DAYS_KEY && !failed) {
        failed = true;
        throw new DOMException("Full", "QuotaExceededError");
      }
      original.call(localStorage, key, value);
    });
    expect(() => restoreBackup(backup)).toThrow("existing decks haven't changed");
    expect(localStorage.getItem(DECKS_KEY)).toBe(previous);
    expect(getSavedDecks()[0]?.name).toBe("Newer work");
    expect(localStorage.getItem(STUDY_DAYS_KEY)).toBeNull();
  });
});
