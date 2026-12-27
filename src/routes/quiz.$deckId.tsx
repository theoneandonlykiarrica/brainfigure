import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, Loader2, Sparkles, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shell, Loading, MissingDeck } from "@/components/Shell";
import { useDeck } from "@/lib/decks";
import { generateQuiz } from "@/lib/ai.functions";

export const Route = createFileRoute("/quiz/$deckId")({
  head: () => ({
    meta: [
      { title: "Quiz — BrainFigure" },
      { name: "description", content: "A 10-question multiple-choice quiz from your deck." },
      { property: "og:title", content: "Quiz — BrainFigure" },
      { property: "og:description", content: "A 10-question multiple-choice quiz from your deck." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quiz,
});

type Q = { question: string; options: string[]; answerIndex: number; explanation: string };

function Quiz() {
  const { deckId } = Route.useParams();
  const deck = useDeck(deckId);
  const gen = useServerFn(generateQuiz);
  const [qs, setQs] = useState<Q[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);

  if (deck === null)
    return (
      <Shell>
        <Loading />
      </Shell>
    );
  if (!deck)
    return (
      <Shell>
        <MissingDeck />
      </Shell>
    );

  async function start() {
    if (!deck) return;
    setBusy(true);
    try {
      const res = await gen({
        data: {
          materials: deck.materials,
          cards: deck.cards.map(({ front, back, topic }) => ({ front, back, topic })),
        },
      });
      if (res.error || res.questions.length === 0) {
        toast.error(res.error ?? "Couldn't build a quiz from this deck.");
        return;
      }
      setQs(res.questions);
      setI(0);
      setAnswers([]);
      setPicked(null);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const back = (
    <Link
      to="/decks/$deckId"
      params={{ deckId }}
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" /> {deck.name}
    </Link>
  );

  if (!qs) {
    return (
      <Shell narrow>
        {back}
        <div className="mt-10 rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
          <h1 className="font-serif text-3xl font-semibold">Ready to test yourself?</h1>
          <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
            Ten multiple-choice questions drawn only from your materials. No pressure — it's
            practice.
          </p>
          <Button size="lg" className="mt-6" onClick={start} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}{" "}
            {busy ? "Writing your quiz…" : "Start quiz"}
          </Button>
        </div>
      </Shell>
    );
  }

  const finished = answers.length === qs.length;
  if (finished) {
    const score = answers.filter((a, k) => a === qs[k]?.answerIndex).length;
    const missed = qs
      .map((q, k) => ({ q, a: answers[k] ?? -1 }))
      .filter(({ q, a }) => a !== q.answerIndex);
    return (
      <Shell narrow>
        {back}
        <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
          <p className="text-sm font-medium text-primary">Your score</p>
          <p className="mt-2 font-serif text-6xl font-semibold">
            {score}
            <span className="text-3xl text-muted-foreground">/{qs.length}</span>
          </p>
          <p className="mt-3 text-muted-foreground">
            {score === qs.length
              ? "Perfect. You really know this."
              : score >= qs.length * 0.7
                ? "Strong work — just a few to revisit."
                : "Every miss shows you where to focus. You've got this."}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button size="lg" onClick={start} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} New quiz
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/study/$deckId" params={{ deckId }}>
                Study cards
              </Link>
            </Button>
          </div>
        </div>
        {missed.length > 0 && (
          <section className="mt-8">
            <h2 className="font-serif text-xl">To review</h2>
            <ul className="mt-4 space-y-3">
              {missed.map(({ q, a }, k) => (
                <li key={k} className="rounded-2xl border border-border bg-card p-5">
                  <p className="font-medium">{q.question}</p>
                  <p className="mt-3 flex gap-2 text-sm text-destructive">
                    <X className="size-4 shrink-0" /> Your answer: {q.options[a] ?? "—"}
                  </p>
                  <p className="mt-1 flex gap-2 text-sm text-primary">
                    <Check className="size-4 shrink-0" /> Correct: {q.options[q.answerIndex]}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{q.explanation}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Shell>
    );
  }

  const q = qs[i]!;
  return (
    <Shell narrow>
      {back}
      <div className="mt-6 flex items-center gap-3">
        <Progress value={(i / qs.length) * 100} className="h-2" aria-label="Quiz progress" />
        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {i + 1}/{qs.length}
        </span>
      </div>
      <h1 className="mt-8 font-serif text-2xl font-semibold sm:text-3xl">{q.question}</h1>
      <div className="mt-6 space-y-3" role="group" aria-label="Answer choices">
        {q.options.map((o, k) => {
          const show = picked !== null;
          const right = k === q.answerIndex;
          const cls = !show
            ? "border-border bg-card hover:border-ring"
            : right
              ? "border-primary bg-primary-soft"
              : k === picked
                ? "border-destructive bg-destructive/10"
                : "border-border bg-card opacity-60";
          return (
            <button
              key={k}
              type="button"
              disabled={show}
              onClick={() => setPicked(k)}
              className={`w-full rounded-xl border px-4 py-3.5 text-left transition ${cls}`}
            >
              <span className="mr-3 inline-grid size-7 place-items-center rounded-lg border border-current/30 text-xs font-semibold">
                {String.fromCharCode(65 + k)}
              </span>
              {o}
              {show && right && (
                <span className="ml-2 text-xs font-semibold text-primary">Correct</span>
              )}
              {show && k === picked && !right && (
                <span className="ml-2 text-xs font-semibold text-destructive">Your answer</span>
              )}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-6">
          <p
            role="status"
            className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground"
          >
            {q.explanation}
          </p>
          <Button
            size="lg"
            className="mt-4 w-full"
            onClick={() => {
              setAnswers([...answers, picked]);
              setPicked(null);
              setI(i + 1);
            }}
          >
            {i + 1 === qs.length ? "See my score" : "Next question"}
          </Button>
        </div>
      )}
    </Shell>
  );
}
