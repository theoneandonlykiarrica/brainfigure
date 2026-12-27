import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RotateCcw, Maximize2, Minimize2, Lightbulb, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shell, Loading, MissingDeck } from "@/components/Shell";
import { useDeck, updateDeck, masteryPercent, type Card } from "@/lib/decks";
import { recordStudyDay } from "@/lib/streak";
import { CardExtras } from "@/components/CardExtras";
import { ChevronPattern } from "@/components/Brand";
import { cardsInCategory, isCategory } from "@/lib/categories";
import { startSession, rate, applyToCard, type Session } from "@/lib/study";

export const Route = createFileRoute("/study/$deckId")({
  head: () => ({
    meta: [
      { title: "Study — BrainFigure" },
      {
        name: "description",
        content: "Study your flashcards one at a time with simple spaced repetition.",
      },
      { property: "og:title", content: "Study — BrainFigure" },
      {
        property: "og:description",
        content: "Study your flashcards one at a time with simple spaced repetition.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { category?: string } =>
    typeof s["category"] === "string" ? { category: s["category"] } : {},
  component: Study,
});

function Study() {
  const { deckId } = Route.useParams();
  const deck = useDeck(deckId);
  const { category } = Route.useSearch();
  const scope = isCategory(category) || category === "uncategorized" ? category : undefined;
  const [session, setSession] = useState<Session | null>(null);
  const [total, setTotal] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [tally, setTally] = useState({ got: 0, learning: 0 });
  const [focus, setFocus] = useState(false);
  const [showTip, setShowTip] = useState(false);
  useEffect(() => {
    if (!focus) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [focus]);

  const begin = useCallback(() => {
    if (!deck) return;
    const pool = cardsInCategory(deck.cards, scope);
    const cards = pool.length ? pool : deck.cards;
    setSession(startSession(cards));
    setTotal(cards.length);
    setFlipped(false);
    setShowTip(false);
    setTally({ got: 0, learning: 0 });
  }, [deck, scope]);

  useEffect(() => {
    if (deck && !session) begin();
  }, [deck, session, begin]);

  const currentId = session?.queue[0];
  const card = deck?.cards.find((c) => c.id === currentId);
  const done = session !== null && session.queue.length === 0;

  const mark = useCallback(
    (r: "got" | "learning") => {
      if (!session || !card || !flipped) return;
      updateDeck(deckId, (d) => ({
        ...d,
        cards: d.cards.map((c) => (c.id === card.id ? applyToCard(c, r) : c)),
      }));
      setTally((t) => ({ ...t, [r]: t[r] + 1 }));
      recordStudyDay();
      setSession(rate(session, r));
      setFlipped(false);
      setShowTip(false);
    },
    [session, card, flipped, deckId],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.matches("input, textarea, select, [contenteditable]") ||
          (e.target.closest("button, a") && !e.target.closest("[data-study-card]")))
      )
        return;
      if (e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "1") mark("learning");
      else if (e.key === "2") mark("got");
      else if (e.key.toLowerCase() === "f") setFocus((value) => !value);
      else if (e.key === "Escape") setFocus(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mark]);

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

  const remainingUnique = session ? new Set(session.queue).size : total;
  const pct = total ? Math.round(((total - remainingUnique) / total) * 100) : 0;

  return (
    <Shell narrow>
      <div className={focus ? "focus-view" : ""}>
        <div className={focus ? "mx-auto w-full max-w-3xl px-5 py-6 sm:px-10" : ""}>
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/decks/$deckId"
              params={{ deckId }}
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4 shrink-0" />{" "}
              <span className="max-w-48 truncate">{deck.name}</span>
            </Link>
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

          {done ? (
            <div className="mt-10 py-8 text-center">
              <p className="text-sm font-medium text-primary">Session complete</p>
              <h1 className="mt-2 font-serif text-3xl font-semibold">
                Nice work. That's real progress.
              </h1>
              <div className="mt-8 grid grid-cols-3 gap-3">
                <Stat label="Cards studied" value={total} />
                <Stat label="Got it" value={tally.got} />
                <Stat label="Still learning" value={tally.learning} />
              </div>
              <p className="mt-6 text-muted-foreground">
                Deck mastery is now{" "}
                <span className="font-semibold text-foreground">{masteryPercent(deck)}%</span>.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
                <Button size="lg" onClick={begin}>
                  <RotateCcw /> Study again
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/quiz/$deckId" params={{ deckId }}>
                    Take a quiz
                  </Link>
                </Button>
              </div>
            </div>
          ) : card ? (
            <>
              <div className="mt-6 flex items-center gap-3">
                <Progress value={pct} className="h-2" aria-label="Session progress" />
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                  {total - remainingUnique}/{total}
                </span>
              </div>
              <Button
                type="button"
                data-study-card
                variant="ghost"
                onClick={() => setFlipped((f) => !f)}
                aria-label={`${flipped ? "Answer" : "Question"}: ${flipped ? card.back : card.front}. ${flipped ? "Show front" : "Flip card"}`}
                aria-pressed={flipped}
                className={`flip-scene mt-6 block w-full overflow-visible whitespace-normal p-0 text-left hover:bg-transparent hover:text-foreground ${focus ? "h-[55dvh] min-h-72" : card.example || card.image ? "h-[28rem] sm:h-[32rem]" : "h-80 sm:h-96"}`}
              >
                <div className={`flip-inner relative h-full w-full ${flipped ? "flipped" : ""}`}>
                  <Face
                    label={card.topic}
                    text={card.front}
                    hint="Tap or press space to flip"
                    hidden={flipped}
                  />
                  <Face
                    back
                    label="Answer"
                    text={card.back}
                    hint="How did you do?"
                    card={card}
                    hidden={!flipped}
                  />
                </div>
              </Button>
              {card.tip && (
                <div className="mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-expanded={showTip}
                    onClick={() => setShowTip((value) => !value)}
                  >
                    <Lightbulb />
                    {showTip ? "Hide hint" : "Need a hint?"}
                  </Button>
                  {showTip && <p className="mt-2 text-sm text-muted-foreground">{card.tip}</p>}
                </div>
              )}
              <div
                className={`mt-6 grid grid-cols-2 gap-3 transition ${flipped ? "opacity-100" : "pointer-events-none opacity-40"}`}
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14"
                  disabled={!flipped}
                  onClick={() => mark("learning")}
                >
                  Still learning <kbd className="ml-1 rounded bg-muted px-1.5 text-xs">1</kbd>
                </Button>
                <Button size="lg" className="h-14" disabled={!flipped} onClick={() => mark("got")}>
                  Got it{" "}
                  <kbd className="ml-1 rounded bg-primary-foreground/20 px-1.5 text-xs">2</kbd>
                </Button>
              </div>
              <p className="mt-4 hidden text-center text-xs text-muted-foreground sm:block">
                Space to flip · 1 Still learning · 2 Got it
              </p>
              <Button variant="ghost" asChild className="mt-4 w-full">
                <Link to="/practice/$deckId" params={{ deckId }}>
                  <Mic />
                  Spoken practice
                </Link>
              </Button>
            </>
          ) : (
            <Loading />
          )}
        </div>
      </div>
    </Shell>
  );
}

function Face({
  text,
  label,
  hint,
  back,
  card,
  hidden,
}: {
  text: string;
  label: string;
  hint: string;
  back?: boolean;
  card?: Card;
  hidden: boolean;
}) {
  return (
    <div
      aria-hidden={hidden}
      className={`flip-face absolute inset-0 flex flex-col overflow-hidden rounded-2xl border p-6 sm:p-10 ${back ? "flip-back study-card-back" : "study-card-front"}`}
    >
      {back && (
        <div className="study-card-pattern">
          <ChevronPattern />
        </div>
      )}
      <span className="relative text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <div className="relative flex min-h-0 flex-1 flex-col items-center overflow-auto py-2">
        <div className="my-auto w-full">
          <p
            className={`break-words text-center font-serif ${back ? "text-xl sm:text-2xl" : "text-2xl font-bold sm:text-3xl"}`}
          >
            {text}
          </p>
          {card && <CardExtras card={card} compact />}
        </div>
      </div>
      <span className="relative text-center text-xs text-muted-foreground">{hint}</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-muted p-4">
      <p className="font-serif text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
