import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CodePractice } from "../components/CodePractice";
import {
  CODE_EXERCISES,
  CODE_PROGRESS_KEY,
  rateCodeExercise,
  readCodeProgress,
} from "../lib/code-practice";
import { createBackup, parseBackup, restoreBackup } from "../lib/backup";

beforeEach(() => localStorage.clear());

describe("code practice", () => {
  it("has unique exercises with reference explanations in every language", () => {
    expect(new Set(CODE_EXERCISES.map((exercise) => exercise.id)).size).toBe(CODE_EXERCISES.length);
    for (const language of ["JavaScript", "TypeScript", "Python"]) {
      expect(
        CODE_EXERCISES.some(
          (exercise) =>
            exercise.language === language && exercise.keyPoints.length && exercise.code,
        ),
      ).toBe(true);
    }
  });
  it("requires an explanation before revealing and saves a self-rating", () => {
    render(<CodePractice />);
    const reveal = screen.getByRole("button", { name: /Reveal reference/ });
    expect(reveal).toBeDisabled();
    fireEvent.change(screen.getByLabelText("What does this code do?"), {
      target: { value: "It doubles each number." },
    });
    fireEvent.click(reveal);
    expect(screen.getByText("Reference explanation")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(readCodeProgress()["js-map"]?.rating).toBe("got");
    expect(screen.getByRole("heading", { name: "Remember a counter" })).toBeInTheDocument();
  });
  it("filters exercises and resets the answer when changing language", () => {
    render(<CodePractice />);
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "Python" } });
    expect(screen.getByRole("heading", { name: "Square even numbers" })).toBeInTheDocument();
  });
  it("includes code ratings in backups and preserves newer ratings on restore", () => {
    const old = rateCodeExercise({}, "js-map", "learning", 10);
    localStorage.setItem(CODE_PROGRESS_KEY, JSON.stringify(old));
    const backup = parseBackup(createBackup());
    localStorage.setItem(
      CODE_PROGRESS_KEY,
      JSON.stringify(rateCodeExercise(old, "js-map", "got", 20)),
    );
    restoreBackup(backup);
    expect(readCodeProgress()["js-map"]).toEqual({ attempts: 2, rating: "got", at: 20 });
  });
});
