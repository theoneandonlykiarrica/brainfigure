import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, BookOpen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, Loading } from "@/components/Shell";
import { useDecks, masteryPercent, deleteDeck } from "@/lib/decks";
import { BackupTools } from "@/components/BackupTools";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "My study hub — BrainFigure" },
      { name: "description", content: "Your personal AI and software engineering study hub, with notes, flashcards and spoken-answer practice." },
      { property: "og:title", content: "My study hub — BrainFigure" },
      { property: "og:description", content: "Your notes, decks and spoken practice in a personal study space." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const decks = useDecks();
  return (
    <Shell>
      <div className="mb-8 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase text-primary">Your personal study space</p>
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">My study hub</h1>
          <p className="mt-2 text-sm text-muted-foreground">A little more understanding, every day.</p>
        </div>
        <Button asChild size="lg" className="w-fit shrink-0">
          <Link to="/new">
            <Plus /> New deck
          </Link>
        </Button>
      </div>
      <BackupTools ready={decks !== null} />
      {decks === null ? (
        <Loading />
      ) : decks.length === 0 ? (
        <div className="border-y border-border px-6 py-16 text-center">
          <BookOpen className="mx-auto size-10 text-primary" />
          <h2 className="mt-4 font-serif text-2xl">Your shelf is empty</h2>
          <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
            Add your notes or slides and we'll turn them into flashcards you can study and quiz yourself on.
          </p>
          <Button asChild className="mt-6">
            <Link to="/new">Create your first deck</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((d) => {
            const pct = masteryPercent(d);
            return (
              <div key={d.id} className="relative">
              <Link
                to="/decks/$deckId"
                params={{ deckId: d.id }}
                className="group block rounded-lg border pr-12 border-border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <p className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase">{d.course}</p>
                <h2 className="mt-1 break-words font-serif text-xl font-bold">{d.name}</h2>
                <p className="mt-3 text-sm text-muted-foreground">{d.cards.length} cards</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-sm font-medium text-primary">{pct}% mastered</p>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete deck ${d.name}`}
                className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                onClick={() => { if (confirm(`Delete "${d.name}" and all its progress? This can't be undone unless you have a backup.`)) deleteDeck(d.id); }}
              >
                <Trash2 />
              </Button>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
