import { describe, expect, it } from "vitest";
import {
  canRevealExplanation,
  checkedFeedback,
  oralInput,
  oralScore,
  type OralFeedback,
} from "../lib/oral";
import { audioInput, MAX_AUDIO_BYTES } from "../lib/audio";

export const feedback: OralFeedback = {
  guideScore: 80,
  technicalScore: 90,
  strengths: ["Distinguishes learning from rules"],
  missing: ["Mention inference"],
  corrections: [],
  guideEvidence: ["AI performs tasks associated with human intelligence."],
  technicalFeedback: "General AI/software engineering knowledge: ML is a subset of AI.",
  referenceAnswer:
    "AI performs tasks associated with human intelligence, such as learning and reasoning.",
  followUp: "How does learning differ from inference?",
  uncertainty: "",
};
const guide = {
  materials: "AI performs tasks associated with human intelligence.",
  expectedAnswer: "AI can learn and reason.",
};

describe("oral grading", () => {
  it("combines guide understanding and independent technical accuracy", () => {
    expect(oralScore(feedback)).toBe(85);
  });
  it("uses the guide score alone when technical knowledge cannot be assessed", () => {
    expect(oralScore({ guideScore: 80, technicalScore: null })).toBe(80);
  });
  it("only accepts evidence that actually exists in the student's guide", () => {
    expect(checkedFeedback(feedback, guide).guideEvidence).toEqual([guide.materials]);
    expect(() =>
      checkedFeedback({ ...feedback, guideEvidence: ["AI is always conscious."] }, guide),
    ).toThrow();
  });
  it("can assess a card's answer as the reference when no source text is available", () => {
    expect(
      checkedFeedback(
        { ...feedback, guideEvidence: [guide.expectedAnswer] },
        { ...guide, materials: "" },
      ).guideScore,
    ).toBe(80);
  });
  it("rejects empty answers and invalid grades", () => {
    expect(() => oralInput.parse({ ...guide, question: "What is AI?", answer: " " })).toThrow();
    expect(() => checkedFeedback({ ...feedback, guideScore: 101 }, guide)).toThrow();
  });
  it("bounds audio size and rejects non-audio payloads", () => {
    expect(audioInput.parse({ base64: "YWJj", mime: "audio/mp4" }).mime).toBe("audio/mp4");
    expect(() => audioInput.parse({ base64: "YWJj", mime: "text/html" })).toThrow();
    expect(() =>
      audioInput.parse({
        base64: "a".repeat(Math.ceil(MAX_AUDIO_BYTES / 3) * 4 + 1),
        mime: "audio/webm",
      }),
    ).toThrow();
  });
  it("withholds both grades for insufficient evidence instead of treating it as incorrect", () => {
    const insufficient = {
      ...feedback,
      assessment: {
        outcome: "insufficient",
        conceptAccuracy: "unclear",
        coverage: "unclear",
        reason: "The fragment doesn't communicate an assessable concept.",
      },
      guideScore: null,
      technicalScore: null,
      uncertainty: "Explain what you mean by 'the thing'.",
      guideEvidence: [],
    };
    expect(oralScore(checkedFeedback(insufficient, guide))).toBeNull();
    expect(() => checkedFeedback({ ...insufficient, guideScore: 0 }, guide)).toThrow();
    expect(() => checkedFeedback({ ...insufficient, technicalScore: 0 }, guide)).toThrow();
  });
  it("keeps correct-but-incomplete answers distinct from incorrect answers", () => {
    const incomplete = {
      ...feedback,
      assessment: {
        outcome: "incomplete",
        conceptAccuracy: "correct",
        coverage: "partial",
        reason: "The definition is correct; reasoning is missing.",
      },
      missing: ["Reasoning"],
      corrections: [],
      technicalScore: 100,
    };
    const checked = checkedFeedback(incomplete, guide);
    expect(checked.assessment?.outcome).toBe("incomplete");
    expect(checked.technicalScore).toBe(100);
    expect(() =>
      checkedFeedback({ ...incomplete, corrections: ["A false claim"] }, guide),
    ).toThrow();
  });
  it("allows complete explanations in different terminology without imposing verbatim wording", () => {
    const complete = {
      ...feedback,
      assessment: {
        outcome: "complete",
        conceptAccuracy: "correct",
        coverage: "complete",
        reason: "The paraphrase communicates the same learning and reasoning concepts.",
      },
      guideScore: 100,
      technicalScore: 100,
      missing: [],
      corrections: [],
    };
    expect(oralScore(checkedFeedback(complete, guide))).toBe(100);
    expect(() => checkedFeedback({ ...complete, missing: ["Learning"] }, guide)).toThrow();
  });
  it("preserves demonstrated understanding despite imperfect articulation", () => {
    const hesitant = {
      ...feedback,
      assessment: {
        outcome: "complete",
        conceptAccuracy: "correct",
        coverage: "complete",
        reason: "Hesitations don't obscure the stated concepts.",
      },
      guideScore: 100,
      technicalScore: 100,
      missing: [],
      corrections: [],
      uncertainty: "Transcript ends with an unfinished phrase; the concepts are clear.",
    };
    expect(oralScore(checkedFeedback(hesitant, guide))).toBe(100);
  });
  it("keeps knowledge accuracy independent of explanation quality", () => {
    expect(oralScore({ ...feedback, knowledgeScore: 100, explanationScore: 40 })).toBe(100);
    expect(oralScore({ ...feedback, knowledgeScore: 100, explanationScore: 95 })).toBe(100);
  });
  it("does not give knowledge credit just because an incorrect answer is articulated clearly", () => {
    expect(oralScore({ ...feedback, knowledgeScore: 10, explanationScore: 100 })).toBe(10);
  });
  it("withholds the model explanation until a follow-up answer is supplied", () => {
    expect(canRevealExplanation({})).toBe(false);
    expect(canRevealExplanation({ clarification: { answer: " " } })).toBe(false);
    expect(
      canRevealExplanation({
        clarification: { answer: "Inference uses learned weights without changing them." },
      }),
    ).toBe(true);
  });
  it("rejects an empty clarification rather than bypassing the teach-back step", () => {
    expect(() =>
      oralInput.parse({
        ...guide,
        question: "What is AI?",
        answer: "AI learns patterns",
        clarification: { question: "How?", answer: " " },
      }),
    ).toThrow();
  });
});
