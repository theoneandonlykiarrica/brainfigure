import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Plus,
  Search,
  Layers3,
  Target,
  Flame,
  Play,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shell, Loading } from "@/components/Shell";
import { ChevronPattern, BrandMark } from "@/components/Brand";
import { useDecks, masteryPercent, saveDeck, type Deck } from "@/lib/decks";
import { useStreak } from "@/lib/streak";
import { CodePractice } from "@/components/CodePractice";
import { BackupTools } from "@/components/BackupTools";
import { DEMO_DECKS } from "@/lib/demo";
import { SyncKeyPanel } from "@/components/SyncKeyPanel";

type View = "home" | "library" | "code" | "progress" | "settings";
export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { view?: View } =>
    s["view"] === "code" ||
    s["view"] === "library" ||
    s["view"] === "progress" ||
    s["view"] === "settings" ||
    s["view"] === "home"
      ? { view: s["view"] }
      : {},
  head: () => ({
    meta: [
      { title: "Study workspace — BrainFigure" },
      { name: "description", content: "Your personal flashcard and teach-back study workspace." },
    ],
  }),
  component: Index,
});

function DeckTile({ deck, index }: { deck: Deck; index: number }) {
  const pct = masteryPercent(deck);
  return (
    <Link to="/decks/$deckId" params={{ deckId: deck.id }} className="deck-tile">
      <div className={`deck-cover cover-${index % 3}`}>
        <ChevronPattern className="absolute inset-0" />
        <span className="deck-cover-label">{deck.course || "Study deck"}</span>
        <span className="deck-cover-index" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="p-5">
        <h3 className="break-words font-serif text-xl font-bold">{deck.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{deck.cards.length} cards</p>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>{pct}% mastered</span>
          <ArrowRight className="size-4 text-primary" />
        </div>
      </div>
    </Link>
  );
}

function DeckCollection({ decks, library }: { decks: Deck[]; library: boolean }) {
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("all");
  const courses = [...new Set(decks.map((d) => d.course))].sort();
  const filtered = decks.filter(
    (d) =>
      (course === "all" || d.course === course) &&
      `${d.name} ${d.course}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="mt-9">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-muted-foreground">
            {library ? "Collection" : "Your collection"}
          </p>
          <h2 className="section-heading">{library ? "All decks" : "Recent decks"}</h2>
        </div>
        {!library && decks.length > 0 && (
          <Button variant="outline" asChild>
            <Link to="/" search={{ view: "library" }}>
              View library <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
      {library && (
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              aria-label="Search decks"
              placeholder="Search decks or courses"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-card pl-9"
            />
          </div>
          <select
            aria-label="Filter by course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="rounded-xl border border-border bg-card px-3 text-sm"
          >
            <option value="all">All courses</option>
            {courses.map((c) => (
              <option key={c} value={c}>
                {c || "Study deck"}
              </option>
            ))}
          </select>
        </div>
      )}
      {filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(library ? filtered : filtered.slice(0, 6)).map((d, i) => (
            <DeckTile key={d.id} deck={d} index={i} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
          <BookOpen className="mx-auto size-8 text-primary" />
          <h3 className="mt-3 font-serif text-xl font-semibold">
            {decks.length ? "No matching decks" : "Your library starts here"}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {decks.length
              ? "Try a different search or course."
              : "Add your notes to create your first study deck."}
          </p>
          {!decks.length && (
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link to="/new">
                  <Plus /> Create a deck
                </Link>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  for (const d of DEMO_DECKS) saveDeck(d);
                }}
              >
                <Play className="size-4" /> Load demo decks (2)
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function Overview({ decks }: { decks: Deck[] }) {
  const streak = useStreak();
  const cards = decks.flatMap((d) => d.cards);
  const mastered = cards.filter((c) => c.lastRating === "got" && c.streak >= 1).length;
  const next =
    decks.find((d) => d.cards.some((c) => !c.lastRating || c.lastRating === "learning")) ??
    decks.find((d) => d.cards.length);
  return (
    <>
      <div className="mb-6">
        <p className="eyebrow text-primary">Study workspace</p>
        <h1 className="section-heading mt-1">Overview</h1>
      </div>
      <section className="dashboard-hero">
        <div className="hero-art" aria-hidden="true">
          <ChevronPattern className="absolute inset-0" />
          <div className="hero-card hero-card-back" />
          <div className="hero-card grid place-items-center">
            <BrandMark className="size-14" />
          </div>
        </div>
        <div className="hero-copy">
          <p className="eyebrow text-[#efc3c8]">Your next session</p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            {next ? next.name : "Build your study deck"}
          </h2>
          <p className="mt-2 text-sm text-[#f3dcd5]">
            {next
              ? `${next.cards.length} cards · ${masteryPercent(next)}% mastered`
              : "Turn your course materials into flashcards and practice."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild className="hero-action" size="lg">
              {next ? (
                <Link to="/study/$deckId" params={{ deckId: next.id }}>
                  <Play /> Study cards
                </Link>
              ) : (
                <Link to="/new">
                  <Plus /> Create a deck
                </Link>
              )}
            </Button>
            {!next && (
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 text-white hover:bg-white/20 border-white/20"
                onClick={() => {
                  for (const d of DEMO_DECKS) saveDeck(d);
                }}
              >
                Try demo decks
              </Button>
            )}
          </div>
        </div>
      </section>
      <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: "Decks", value: decks.length, icon: Layers3 },
          { label: "Mastered", value: `${mastered}/${cards.length}`, icon: Target },
          { label: "Day streak", value: streak?.streak ?? 0, icon: Flame },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="stat-panel">
            <div className="stat-top">
              <span className="stat-icon">
                <Icon className="size-4" />
              </span>
              <span className="stat-label">{label}</span>
            </div>
            <p className="stat-value">{value}</p>
          </div>
        ))}
      </div>
      <DeckCollection decks={decks} library={false} />
    </>
  );
}

function ProgressView({ decks }: { decks: Deck[] }) {
  const streak = useStreak();
  return (
    <>
      <p className="eyebrow text-primary">Learning activity</p>
      <h1 className="section-heading">Progress</h1>
      <p className="mt-2 text-muted-foreground">
        Track mastery across your decks and your current study streak.
      </p>
      <div className="stat-panel mt-6">
        <Flame className="size-5 text-primary" />
        <p className="mt-2 font-serif text-3xl font-bold">{streak?.streak ?? 0} days</p>
        <p className="text-sm text-muted-foreground">Current study streak</p>
      </div>
      <section className="mt-8 space-y-3">
        <h2 className="section-heading">Deck mastery</h2>
        {!decks.length && (
          <p className="text-muted-foreground">Create a deck to start tracking progress.</p>
        )}
        {decks.map((d) => (
          <Link
            key={d.id}
            to="/decks/$deckId"
            params={{ deckId: d.id }}
            className="stat-panel block"
          >
            <div className="flex justify-between gap-3">
              <span className="font-semibold">{d.name}</span>
              <span>{masteryPercent(d)}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary" style={{ width: `${masteryPercent(d)}%` }} />
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}

function Index() {
  const { view = "home" } = Route.useSearch();
  const decks = useDecks();
  return (
    <Shell>
      {decks === null ? (
        <Loading />
      ) : view === "code" ? (
        <CodePractice />
      ) : view === "library" ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-primary">Study workspace</p>
              <h1 className="section-heading">Deck library</h1>
            </div>
            <Button asChild>
              <Link to="/new">
                <Plus /> Create a deck
              </Link>
            </Button>
          </div>
          <DeckCollection decks={decks} library />
        </>
      ) : view === "progress" ? (
        <ProgressView decks={decks} />
      ) : view === "settings" ? (
        <>
          <p className="eyebrow text-primary">Workspace controls</p>
          <h1 className="section-heading">Settings</h1>
          <section className="stat-panel mt-6">
            <ShieldCheck className="size-5 text-primary" />
            <h2 className="mt-3 font-serif text-xl font-bold">Data & backups</h2>
            <p className="my-3 text-sm text-muted-foreground">
              Export your decks and study history as a JSON backup, or restore a previous backup.
            </p>
            <BackupTools ready />
          </section>
          <SyncKeyPanel />
          <section className="stat-panel mt-4">
            <h2 className="font-serif text-xl font-bold">Appearance</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Use the theme button in the top bar to switch between light and dark mode.
            </p>
          </section>
          <section className="stat-panel mt-4">
            <h2 className="font-serif text-xl font-bold">Local AI</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Configure the model and transcription endpoints using the server environment variables
              described in the README.
            </p>
          </section>
        </>
      ) : (
        <Overview decks={decks} />
      )}
    </Shell>
  );
}
