import { useState } from "react";
import { BookOpen, NotebookPen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateDeck, type Deck } from "@/lib/decks";

export function NotesReferences({ deck }: { deck: Deck }) {
  const [query, setQuery] = useState("");
  const blocks = deck.materials.split(/\n\s*\n/).filter((block) => block.trim());
  const matches = query.trim()
    ? blocks.filter((block) => block.toLowerCase().includes(query.trim().toLowerCase()))
    : blocks;
  return (
    <section
      className="grid gap-8 border-y border-border py-8 lg:grid-cols-2"
      aria-label="Notes and references"
    >
      <div className="min-w-0">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold">
          <NotebookPen className="size-5 text-primary" />
          Personal notes
        </h2>
        <Textarea
          aria-label="Personal notes"
          value={deck.notes ?? ""}
          onChange={(event) =>
            updateDeck(deck.id, (current) => ({ ...current, notes: event.target.value }))
          }
          placeholder="Questions, connections, ideas to revisit…"
          className="min-h-64 leading-relaxed"
        />
      </div>
      <div className="min-w-0">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold">
          <BookOpen className="size-5 text-primary" />
          Study guide & references
        </h2>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input
            aria-label="Search reference materials"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your materials"
            className="pl-9"
          />
        </div>
        <div
          className="mt-4 max-h-64 space-y-4 overflow-auto pr-2 text-sm leading-relaxed"
          tabIndex={0}
          aria-label="Source materials"
        >
          {matches.length ? (
            matches.map((block, index) => (
              <p key={index} className="whitespace-pre-wrap break-words">
                {block}
              </p>
            ))
          ) : (
            <p className="text-muted-foreground">
              {deck.materials
                ? "No matching references."
                : "No extracted text in this deck. Card answers are available as study references."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
