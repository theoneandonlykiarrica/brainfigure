import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Mic, Maximize2, Minimize2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shell, Loading, MissingDeck } from "@/components/Shell";
import { OralPractice } from "@/components/OralPractice";
import { useDeck, updateDeck, uid } from "@/lib/decks";
import { applyToCard } from "@/lib/study";
import { recordStudyDay } from "@/lib/streak";
import { oralScore, type OralFeedback } from "@/lib/oral";

export const Route = createFileRoute("/practice/$deckId")({
  head: () => ({
    meta: [
      { title: "Spoken practice — BrainFigure" },
      {
        name: "description",
        content:
          "Explain AI and software engineering concepts aloud and receive feedback grounded in your study guide.",
      },
      { property: "og:title", content: "Spoken practice — BrainFigure" },
      {
        property: "og:description",
        content: "Practice spoken answers with study-guide and AI engineering feedback.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Practice,
});

function Practice() {
  const { deckId } = Route.useParams();
  const deck = useDeck(deckId);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocus(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", escape);
    };
  }, [focus]);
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
  const card = deck.cards[index];
  const total = deck.cards.length;
  function saveFeedback(answer: string, feedback: OralFeedback) {
    if (!card) return;
    updateDeck(deckId, (current) => ({
      ...current,
      oralAttempts: [
        ...(current.oralAttempts ?? []),
        { id: uid(), cardId: card.id, at: Date.now(), answer, feedback },
      ],
    }));
    const score = oralScore(feedback);
    if (score !== null) setScores((current) => [...current, score]);
    recordStudyDay();
  }
  function next(rating: "got" | "learning") {
    if (!card) return;
    updateDeck(deckId, (current) => ({
      ...current,
      cards: current.cards.map((item) => (item.id === card.id ? applyToCard(item, rating) : item)),
    }));
    setIndex((current) => current + 1);
  }
  return (
    <Shell narrow>
      <div className={focus ? "focus-view" : ""}>
        <div className={focus ? "mx-auto w-full max-w-3xl px-5 py-6 sm:px-10" : ""}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/decks/$deckId" params={{ deckId }}>
                <ArrowLeft />
                <span className="max-w-48 truncate">{deck.name}</span>
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={focus ? "Exit full screen" : "Full screen"}
              title={focus ? "Exit full screen" : "Full screen"}
              onClick={() => setFocus((value) => !value)}
            >
              {focus ? <Minimize2 /> : <Maximize2 />}
            </Button>
          </div>
          <div className="mb-6 flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-semibold text-primary">
              <Mic className="size-4" />
              Spoken practice
            </span>
            <span className="text-muted-foreground">
              {Math.min(index + 1, total)} / {total}
            </span>
          </div>
          <Progress
            value={total ? (index / total) * 100 : 0}
            aria-label="Practice progress"
            className="mb-6 h-1"
          />
          {card ? (
            <OralPractice
              key={`${run}-${card.id}`}
              card={card}
              deck={deck}
              onFeedback={saveFeedback}
              onNext={next}
            />
          ) : (
            <section className="py-10 text-center">
              <h1 className="font-serif text-3xl font-bold">
                {total ? "A little more confident." : "No cards yet."}
              </h1>
              {scores.length > 0 && (
                <p className="mt-6 text-muted-foreground">
                  {scores.length} answers assessed · Average{" "}
                  {Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)} / 100
                </p>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button
                  onClick={() => {
                    setIndex(0);
                    setScores([]);
                    setRun((value) => value + 1);
                  }}
                  disabled={!total}
                >
                  <RotateCcw />
                  Practice again
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/decks/$deckId" params={{ deckId }}>
                    Back to my guide
                  </Link>
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>
    </Shell>
  );
}
