import { useEffect, useState } from "react";
import { ArrowRight, Code2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  CODE_EXERCISES,
  CODE_PROGRESS_KEY,
  readCodeProgress,
  rateCodeExercise,
  type CodeLanguage,
  type CodeProgress,
} from "@/lib/code-practice";

export function CodePractice() {
  const [language, setLanguage] = useState<CodeLanguage | "All">("All");
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState<CodeProgress>({});
  const [storageError, setStorageError] = useState(false);
  useEffect(() => setProgress(readCodeProgress()), []);
  const exercises = CODE_EXERCISES.filter(
    (exercise) => language === "All" || exercise.language === language,
  );
  const exercise = exercises[index] ?? exercises[0]!;
  const rated = exercises.filter((item) => progress[item.id]?.rating === "got").length;

  function resetAnswer() {
    setAnswer("");
    setRevealed(false);
  }
  function rate(rating: "learning" | "got") {
    if (!revealed) return;
    const next = rateCodeExercise(progress, exercise.id, rating, Date.now());
    setProgress(next);
    try {
      localStorage.setItem(CODE_PROGRESS_KEY, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
    setIndex((current) => (current + 1) % exercises.length);
    resetAnswer();
  }

  return (
    <section className="mx-auto max-w-3xl">
      <p className="eyebrow text-primary">Study workspace</p>
      <h1 className="section-heading">Code practice</h1>
      <p className="mt-2 text-muted-foreground">
        Read a snippet, explain its behavior in your own words, and compare your reasoning.
      </p>
      <div className="my-6 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          Language
          <select
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value as CodeLanguage | "All");
              setIndex(0);
              resetAnswer();
            }}
            className="h-9 rounded-lg border border-input bg-card px-3"
          >
            {["All", "JavaScript", "TypeScript", "Python"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <span className="text-sm text-muted-foreground">
          {rated}/{exercises.length} mastered
        </span>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Code2 className="size-4" /> {exercise.language}
          </span>
          <span className="text-xs text-muted-foreground">
            Exercise {index + 1} of {exercises.length} · {exercise.level}
          </span>
        </div>
        <h2 className="mt-3 font-serif text-2xl font-bold">{exercise.title}</h2>
        <div className="code-surface mt-4">
          <div className="code-lines" aria-hidden="true">
            {exercise.code.split("\n").map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          <pre tabIndex={0} aria-label="Code snippet">
            <code>{exercise.code}</code>
          </pre>
        </div>
        <label htmlFor="code-explanation" className="mt-6 block font-semibold">
          What does this code do?
        </label>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe the inputs, important steps, and return value.
        </p>
        <Textarea
          id="code-explanation"
          className="mt-3 min-h-32"
          value={answer}
          disabled={revealed}
          onChange={(event) => setAnswer(event.target.value)}
          placeholder="Explain the function in your own words…"
        />
        {!revealed ? (
          <Button className="mt-4" disabled={!answer.trim()} onClick={() => setRevealed(true)}>
            Reveal reference explanation <ArrowRight />
          </Button>
        ) : (
          <div className="mt-5 space-y-4" aria-live="polite">
            <div className="rounded-xl border border-border bg-primary-soft/50 p-4">
              <h3 className="font-semibold">Reference explanation</h3>
              <p className="mt-2 text-sm leading-relaxed">{exercise.explanation}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {exercise.keyPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <p className="text-sm font-medium">How closely did your explanation match?</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => rate("learning")}>
                Still learning
              </Button>
              <Button onClick={() => rate("got")}>
                Got it <ArrowRight />
              </Button>
              <Button variant="ghost" onClick={() => setRevealed(false)}>
                <RotateCcw /> Edit answer
              </Button>
            </div>
          </div>
        )}
      </div>
      {storageError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          Progress could not be saved in browser storage.
        </p>
      )}
      <div className="mt-4 flex items-center justify-between">
        <Button
          variant="ghost"
          disabled={index === 0}
          onClick={() => {
            setIndex(index - 1);
            resetAnswer();
          }}
        >
          Previous
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setIndex((index + 1) % exercises.length);
            resetAnswer();
          }}
        >
          Skip <ArrowRight />
        </Button>
      </div>
    </section>
  );
}
