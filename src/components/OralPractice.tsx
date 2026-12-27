import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Mic,
  Square,
  Loader2,
  RotateCcw,
  Check,
  ArrowRight,
  AudioLines,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useRecording } from "@/hooks/use-recording";
import { encodeRecording, MAX_RECORDING_SECONDS } from "@/lib/audio";
import { gradeOralAnswer, transcribeAnswer } from "@/lib/oral.functions";
import { oralScore, type OralFeedback } from "@/lib/oral";
import type { Card, Deck } from "@/lib/decks";
import { CardExtras } from "./CardExtras";

export function FeedbackView({
  feedback,
  reveal = true,
}: {
  feedback: OralFeedback;
  reveal?: boolean;
}) {
  const score = oralScore(feedback);
  const outcomes = {
    complete: "Correct & complete",
    incomplete: "Correct, with details to add",
    incorrect: "Concept needs correction",
    mixed: "Some correct ideas, some misconceptions",
    insufficient: "Not enough information to grade",
  };
  return (
    <section className="space-y-6 border-t border-border pt-6" aria-label="AI feedback">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl font-bold">Your feedback</h2>
        {score !== null && (
          <span className="font-serif text-3xl font-bold text-primary">
            {score}
            <span className="font-sans text-sm font-medium text-muted-foreground"> / 100</span>
          </span>
        )}
      </div>
      {feedback.assessment && (
        <div className="border-l-2 border-primary pl-4">
          <p className="font-semibold text-primary">{outcomes[feedback.assessment.outcome]}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {feedback.assessment.reason}
          </p>
        </div>
      )}
      {feedback.knowledgeScore !== undefined && (
        <div className="grid gap-5 border-y border-border py-5 sm:grid-cols-2">
          <div>
            <h3 className="font-semibold">Knowledge accuracy</h3>
            <p className="mt-1 text-xs text-muted-foreground">Did you understand the concept?</p>
            <p className="mt-3 font-serif text-2xl font-bold text-primary">
              {feedback.knowledgeScore === null
                ? "Grade withheld"
                : `${feedback.knowledgeScore} / 100`}
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Explanation quality</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Could you clearly articulate your understanding?
            </p>
            <p className="mt-3 font-serif text-2xl font-bold">
              {feedback.explanationScore == null
                ? "Not assessed"
                : `${feedback.explanationScore} / 100`}
            </p>
          </div>
          {feedback.explanationFeedback && (
            <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-2">
              {feedback.explanationFeedback}
            </p>
          )}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border-l-2 border-primary pl-4">
          <p className="text-sm text-muted-foreground">Study guide understanding</p>
          <p className="mt-1 text-xl font-semibold">
            {feedback.guideScore === null ? "Grade withheld" : `${feedback.guideScore} / 100`}
          </p>
        </div>
        <div className="border-l-2 border-success pl-4">
          <p className="text-sm text-muted-foreground">AI / engineering accuracy</p>
          <p className="mt-1 text-xl font-semibold">
            {feedback.technicalScore === null ? "Not assessed" : `${feedback.technicalScore} / 100`}
          </p>
        </div>
      </div>
      <FeedbackList title="What you understood" items={feedback.strengths} />
      <FeedbackList title="What to add" items={feedback.missing} />
      <FeedbackList title="What to correct" items={feedback.corrections} />
      {feedback.uncertainty && (
        <p className="border-l-2 border-warning pl-4 text-sm text-muted-foreground">
          {feedback.uncertainty}
        </p>
      )}
      {reveal && feedback.guideEvidence.length > 0 && (
        <div>
          <h3 className="font-semibold">From your study guide</h3>
          {feedback.guideEvidence.map((quote, i) => (
            <blockquote
              key={i}
              className="mt-2 border-l-2 border-border pl-4 text-sm italic leading-relaxed text-muted-foreground"
            >
              “{quote}”
            </blockquote>
          ))}
        </div>
      )}
      {reveal && feedback.technicalFeedback && (
        <div>
          <h3 className="font-semibold">Broader AI & engineering knowledge</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {feedback.technicalFeedback}
          </p>
        </div>
      )}
      {reveal && feedback.gapFeedback && (
        <div>
          <h3 className="font-semibold">What your clarification revealed</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {feedback.gapFeedback}
          </p>
        </div>
      )}
      {reveal && feedback.referenceAnswer && (
        <details className="group border-y border-border py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold">
            Model explanation{" "}
            <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed">{feedback.referenceAnswer}</p>
        </details>
      )}
      {reveal && (
        <div>
          <p className="text-xs font-semibold uppercase text-primary">
            {score === null ? "Clarify your understanding" : "Think a little deeper"}
          </p>
          <p className="mt-2 font-serif text-lg font-bold">{feedback.followUp}</p>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        AI practice feedback can be mistaken; check it against your course references.
      </p>
    </section>
  );
}

function FeedbackList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function OralPractice({
  card,
  deck,
  onFeedback,
  onNext,
}: {
  card: Card;
  deck: Deck;
  onFeedback: (answer: string, feedback: OralFeedback) => void;
  onNext: (rating: "got" | "learning") => void;
}) {
  const recording = useRecording();
  const transcribe = useServerFn(transcribeAnswer);
  const grade = useServerFn(gradeOralAnswer);
  const [answer, setAnswer] = useState("");
  const [transcribing, setTranscribing] = useState(false);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<OralFeedback | null>(null);
  const [initialAnswer, setInitialAnswer] = useState("");
  const [initialFeedback, setInitialFeedback] = useState<OralFeedback | null>(null);
  const [completed, setCompleted] = useState(false);
  const [transcribed, setTranscribed] = useState(false);
  const busy =
    transcribing ||
    grading ||
    recording.status === "requesting" ||
    recording.status === "recording";

  async function toText() {
    if (!recording.blob) return;
    setError("");
    setTranscribing(true);
    try {
      const result = await transcribe({ data: await encodeRecording(recording.blob) });
      if (result.error) setError(result.error);
      else {
        setAnswer(result.text);
        setTranscribed(true);
      }
    } catch {
      setError(
        "Couldn't transcribe your recording. It is still available; try again or type your answer.",
      );
    } finally {
      setTranscribing(false);
    }
  }

  async function evaluate() {
    setGrading(true);
    setError("");
    try {
      const result = await grade({
        data: {
          question: card.front,
          expectedAnswer: card.back,
          materials: deck.materials,
          answer: initialFeedback ? initialAnswer : answer.trim(),
          ...(initialFeedback
            ? { clarification: { question: initialFeedback.followUp, answer: answer.trim() } }
            : {}),
        },
      });
      if (result.error || !result.feedback) {
        setError(result.error ?? "Couldn't grade this answer.");
        return;
      }
      setFeedback(result.feedback);
      if (initialFeedback) {
        setCompleted(true);
        onFeedback(
          `${initialAnswer}\n\nFollow-up: ${initialFeedback.followUp}\nClarification: ${answer.trim()}`,
          result.feedback,
        );
      } else {
        setInitialAnswer(answer.trim());
        setInitialFeedback(result.feedback);
        setAnswer("");
        setTranscribed(false);
        recording.reset();
      }
    } catch {
      setError("Couldn't get feedback. Your answer is still here; you can try again.");
    } finally {
      setGrading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="mb-5 grid grid-cols-3 gap-2" aria-label="Teach-back progress">
          {["Explain", "Clarify", "Reflect"].map((label, index) => {
            const active = completed ? 2 : initialFeedback ? 1 : 0;
            return (
              <div key={label} aria-current={index === active ? "step" : undefined}>
                <div
                  className={`h-1 rounded-full ${index <= active ? "bg-primary" : "bg-muted"}`}
                />
                <p
                  className={`mt-2 text-xs font-semibold ${index === active ? "text-primary" : "text-muted-foreground"}`}
                >
                  {label}
                </p>
              </div>
            );
          })}
        </div>
        <p className="text-xs font-semibold uppercase text-primary">{card.topic}</p>
        <h1 className="mt-3 break-words font-serif text-3xl font-bold leading-snug sm:text-4xl">
          {card.front}
        </h1>
        <p className="mt-4 text-xs font-semibold uppercase text-primary">
          Teach-back ·{" "}
          {completed ? "Reflection" : initialFeedback ? "Clarification" : "Without notes"}
        </p>
      </section>
      {initialFeedback && !completed && (
        <>
          <FeedbackView feedback={initialFeedback} reveal={false} />
          <section className="border-y border-primary/30 py-5">
            <p className="text-xs font-semibold uppercase text-primary">Your follow-up question</p>
            <h2 className="mt-2 font-serif text-xl font-bold">{initialFeedback.followUp}</h2>
          </section>
        </>
      )}
      {!completed ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            {recording.status === "recording" ? (
              <Button size="lg" onClick={recording.stop} variant="destructive">
                <Square /> Stop recording
              </Button>
            ) : (
              <Button
                size="lg"
                disabled={busy}
                onClick={() => {
                  setTranscribed(false);
                  void recording.start();
                }}
              >
                {recording.status === "requesting" ? <Loader2 className="animate-spin" /> : <Mic />}
                {recording.status === "requesting"
                  ? "Opening microphone…"
                  : recording.blob
                    ? "Record again"
                    : "Speak your answer"}
              </Button>
            )}
            {recording.status === "recording" && (
              <span className="flex items-center gap-2 text-sm text-primary" role="status">
                <AudioLines className="size-4 motion-safe:animate-pulse" />
                {Math.floor(recording.seconds / 60)}:
                {String(recording.seconds % 60).padStart(2, "0")} / {MAX_RECORDING_SECONDS / 60}:00
              </span>
            )}
          </div>
          {recording.url && (
            <div className="space-y-3">
              <audio
                controls
                src={recording.url}
                className="w-full"
                aria-label="Your recorded answer"
              />
              <Button variant="outline" disabled={busy || transcribed} onClick={toText}>
                {transcribing ? <Loader2 className="animate-spin" /> : <AudioLines />}
                {transcribing
                  ? "Transcribing…"
                  : transcribed
                    ? "Transcribed"
                    : "Transcribe recording"}
              </Button>
            </div>
          )}
          <div>
            <label htmlFor="oral-answer" className="mb-2 block text-sm font-semibold">
              {initialFeedback ? "Your clarification" : "Your answer"}
            </label>
            <Textarea
              id="oral-answer"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              maxLength={20_000}
              disabled={busy}
              placeholder="Your transcript or typed answer…"
              className="min-h-40 leading-relaxed"
            />
          </div>
          {(error || recording.error) && (
            <p role="alert" className="text-sm text-destructive">
              {error || recording.error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button size="lg" disabled={busy || !answer.trim()} onClick={evaluate}>
              {grading ? <Loader2 className="animate-spin" /> : <Check />}
              {grading
                ? "Assessing your answer…"
                : initialFeedback
                  ? "Evaluate clarification"
                  : "Get AI feedback"}
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Transcription sends your recording to AI. Feedback sends your answer and study guide to
            AI. Audio is not saved; feedback stays in this browser.
          </p>
        </>
      ) : (
        <>
          <details className="border-b border-border pb-4">
            <summary className="cursor-pointer text-sm font-semibold">Your answers</summary>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {initialAnswer}
            </p>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {answer}
            </p>
          </details>
          {feedback && <FeedbackView feedback={feedback} />}
          <CardExtras card={card} />
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" size="lg" onClick={() => onNext("learning")}>
              Still learning <ArrowRight />
            </Button>
            <Button size="lg" onClick={() => onNext("got")}>
              Got it <ArrowRight />
            </Button>
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              setFeedback(null);
              setInitialFeedback(null);
              setInitialAnswer("");
              setAnswer("");
              setCompleted(false);
              setTranscribed(false);
              recording.reset();
              setError("");
            }}
          >
            <RotateCcw /> Try this answer again
          </Button>
        </>
      )}
    </div>
  );
}
