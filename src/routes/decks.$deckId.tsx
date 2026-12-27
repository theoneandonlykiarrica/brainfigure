import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Pencil,
  Trash2,
  Plus,
  Check,
  Brain,
  ListChecks,
  ArrowLeft,
  ImagePlus,
  Lightbulb,
  Loader2,
  X,
  Mic,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Shell, Loading, MissingDeck } from "@/components/Shell";
import { ChevronPattern } from "@/components/Brand";
import {
  useDeck,
  useDecks,
  updateDeck,
  deleteDeck,
  newCard,
  masteryPercent,
  isMastered,
  allFronts,
  withoutDuplicates,
  type Card,
} from "@/lib/decks";
import { CardExtras } from "@/components/CardExtras";
import { shrinkImage } from "@/lib/extract";
import { generateCards } from "@/lib/ai.functions";
import { NotesReferences } from "@/components/NotesReferences";
import { FeedbackView } from "@/components/OralPractice";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { oralScore } from "@/lib/oral";
import {
  CATEGORIES,
  cardsInCategory,
  categoryLabel,
  isCategory,
  type CategoryId,
} from "@/lib/categories";

type Editable = Pick<
  Card,
  "front" | "back" | "topic" | "example" | "exampleKind" | "image" | "tip" | "category"
>;
type Suggestion = Editable & { key: string };

export const Route = createFileRoute("/decks/$deckId")({
  head: () => ({
    meta: [
      { title: "Review deck — BrainFigure" },
      { name: "description", content: "Review, edit and add flashcards before you study." },
      { property: "og:title", content: "Review deck — BrainFigure" },
      { property: "og:description", content: "Review, edit and add flashcards before you study." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Review,
});

function CardEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: Editable;
  onSave: (c: Editable) => void;
  onCancel: () => void;
}) {
  const [front, setFront] = useState(initial.front);
  const [back, setBack] = useState(initial.back);
  const [topic, setTopic] = useState(initial.topic);
  const [example, setExample] = useState(initial.example ?? "");
  const [kind, setKind] = useState<"code" | "text">(initial.exampleKind ?? "text");
  const [image, setImage] = useState(initial.image);
  const [tip, setTip] = useState(initial.tip ?? "");
  const [category, setCategory] = useState<CategoryId | "">(initial.category ?? "");
  const imgRef = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-3">
      <Textarea
        aria-label="Front"
        value={front}
        onChange={(e) => setFront(e.target.value)}
        placeholder="Front"
        className="min-h-16"
      />
      <Textarea
        aria-label="Back"
        value={back}
        onChange={(e) => setBack(e.target.value)}
        placeholder="Back"
        className="min-h-20"
      />
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Example on the back:</span>
          {(["text", "code"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`rounded-md px-2 py-0.5 ${kind === k ? "bg-primary-soft font-medium" : "text-muted-foreground"}`}
            >
              {k === "code" ? "Code" : "Text"}
            </button>
          ))}
        </div>
        <Textarea
          aria-label="Example"
          value={example}
          onChange={(e) => setExample(e.target.value)}
          placeholder="Optional worked example or code snippet"
          className={`min-h-16 ${kind === "code" ? "font-mono text-sm" : ""}`}
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          aria-label="Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Topic"
        />
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => setCategory(isCategory(e.target.value) ? e.target.value : "")}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">Uncategorized</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <Textarea
        aria-label="Card tip"
        value={tip}
        onChange={(e) => setTip(e.target.value)}
        placeholder="Optional memory cue or hint"
        className="min-h-16"
      />
      <input
        ref={imgRef}
        type="file"
        accept="image/*"
        className="hidden"
        data-testid="card-image-input"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setImage(await shrinkImage(f, 1000));
          e.target.value = "";
        }}
      />
      {image ? (
        <div className="flex items-start gap-3">
          <img
            src={image}
            alt="Diagram on the back of this card"
            className="max-h-32 rounded-lg border border-border bg-card"
          />
          <Button size="sm" variant="ghost" onClick={() => setImage(undefined)}>
            <X /> Remove image
          </Button>
        </div>
      ) : (
        <Button size="sm" variant="outline" type="button" onClick={() => imgRef.current?.click()}>
          <ImagePlus /> Add diagram to back
        </Button>
      )}
      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={!front.trim() || !back.trim()}
          onClick={() =>
            onSave({
              front: front.trim(),
              back: back.trim(),
              topic: topic.trim() || "General",
              example: example.trim() || undefined,
              exampleKind: example.trim() ? kind : undefined,
              image,
              tip: tip.trim() || undefined,
              category: category || undefined,
            })
          }
        >
          <Check /> Save card
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function CardView({ c }: { c: Editable & Partial<Card> }) {
  return (
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase">Front</p>
        <p className="mt-0.5 break-words font-serif font-bold">{c.front}</p>
        {c.tip && (
          <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
            {c.tip}
          </p>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase">Back</p>
        <p className="mt-0.5 text-foreground/85">{c.back}</p>
        <CardExtras card={c} compact />
      </div>
    </div>
  );
}

function Review() {
  const { deckId } = Route.useParams();
  const deck = useDeck(deckId);
  const navigate = useNavigate();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const decks = useDecks();
  const gen = useServerFn(generateCards);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CategoryId | "uncategorized" | "all">("all");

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

  const setCards = (fn: (c: Card[]) => Card[]) =>
    updateDeck(deck.id, (d) => ({ ...d, cards: fn(d.cards) }));
  const topics = [...new Set(deck.cards.map((c) => c.topic))];

  async function suggest() {
    if (!deck) return;
    setSuggesting(true);
    try {
      const existing = [...allFronts(decks ?? []), ...suggestions.map((x) => x.front)];
      const res = await gen({
        data: {
          text: deck.materials.slice(0, 200_000),
          images: [],
          count: 10,
          style: "mix",
          avoid: existing.slice(0, 1500),
        },
      });
      const fresh = withoutDuplicates(res.cards, existing);
      if (res.error || fresh.length === 0) {
        toast.error(
          res.error ?? "Your materials are already well covered — no new cards to suggest.",
        );
        return;
      }
      setSuggestions((s) => [
        ...s,
        ...fresh.map((c) => ({
          key: Math.random().toString(36).slice(2),
          front: c.front,
          back: c.back,
          topic: c.topic,
          example: c.example ?? undefined,
          exampleKind: c.example ? c.exampleKind : undefined,
          category: c.category,
        })),
      ]);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSuggesting(false);
    }
  }

  return (
    <Shell>
      <Link
        to="/"
        search={{ view: "library" }}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Deck library
      </Link>
      <section className="deck-detail-header mt-4">
        <ChevronPattern className="deck-detail-pattern" />
        <div className="relative min-w-0">
          <p className="eyebrow text-[#f0c2c8]">{deck.course || "Study deck"}</p>
          <h1 className="mt-2 break-words font-serif text-3xl font-bold sm:text-4xl">
            {deck.name}
          </h1>
          <p className="mt-2 text-sm text-[#f3dcd5]">
            {deck.cards.length} cards · {masteryPercent(deck)}% mastered
          </p>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2">
          {deck.cards.length > 0 && (
            <>
              <Button asChild size="lg" className="hero-action">
                <Link to="/study/$deckId" params={{ deckId: deck.id }}>
                  <Brain /> Study cards
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="detail-action">
                <Link to="/practice/$deckId" params={{ deckId: deck.id }}>
                  <Mic /> Spoken practice
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="detail-action">
                <Link to="/quiz/$deckId" params={{ deckId: deck.id }}>
                  <ListChecks /> Quiz
                </Link>
              </Button>
            </>
          )}
        </div>
      </section>

      <Tabs defaultValue="cards" className="mt-8">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0">
          <TabsTrigger value="cards">Cards</TabsTrigger>
          <TabsTrigger value="references">Notes & references</TabsTrigger>
          <TabsTrigger value="oral">Spoken feedback ({deck.oralAttempts?.length ?? 0})</TabsTrigger>
        </TabsList>
        <TabsContent value="cards">
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-bold">Review your cards</h2>
            <div className="flex flex-wrap gap-1">
              <Button
                variant="ghost"
                size="sm"
                disabled={suggesting || !deck.materials.trim()}
                onClick={suggest}
              >
                {suggesting ? <Loader2 className="animate-spin" /> : <Lightbulb />} Suggest cards
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setAdding(true)}>
                <Plus /> Add card
              </Button>
            </div>
          </div>
          <Input
            aria-label="Search cards or topics"
            className="mt-4"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search cards or topics"
          />

          {suggestions.length > 0 && (
            <section className="mt-4 rounded-2xl border border-dashed border-primary/50 bg-primary-soft/40 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">
                  Suggested from your materials — keep the ones you like
                </p>
                <Button size="sm" variant="ghost" onClick={() => setSuggestions([])}>
                  Dismiss all
                </Button>
              </div>
              <ul className="mt-3 space-y-3">
                {suggestions.map((sg) => (
                  <li
                    key={sg.key}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl bg-card p-3"
                  >
                    <div className="min-w-0">
                      <CardView c={sg} />
                      <Badge variant="secondary" className="mt-2">
                        {sg.topic}
                      </Badge>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <Button
                        size="sm"
                        onClick={() => {
                          setCards((cs) => [
                            ...cs,
                            newCard(sg.front, sg.back, sg.topic, {
                              example: sg.example,
                              exampleKind: sg.exampleKind,
                              category: sg.category,
                            }),
                          ]);
                          setSuggestions((x) => x.filter((y) => y.key !== sg.key));
                        }}
                      >
                        <Plus /> Keep
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSuggestions((x) => x.filter((y) => y.key !== sg.key))}
                      >
                        Skip
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label htmlFor="category-filter" className="text-sm font-medium text-muted-foreground">
              Category
            </label>
            <select
              id="category-filter"
              value={filter}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "all" || value === "uncategorized" || isCategory(value))
                  setFilter(value);
              }}
              className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
            >
              {[
                { id: "all" as const, label: "All cards" },
                ...CATEGORIES,
                { id: "uncategorized" as const, label: "Uncategorized" },
              ].map((cat) => {
                const list = cat.id === "all" ? deck.cards : cardsInCategory(deck.cards, cat.id);
                if (cat.id === "uncategorized" && !list.length) return null;
                return (
                  <option key={cat.id} value={cat.id}>
                    {cat.label} ({list.length})
                  </option>
                );
              })}
            </select>
          </div>
          {filter !== "all" && cardsInCategory(deck.cards, filter).length > 0 && (
            <Button asChild size="sm" variant="outline" className="mt-3">
              <Link to="/study/$deckId" params={{ deckId: deck.id }} search={{ category: filter }}>
                <Brain /> Study{" "}
                {filter === "uncategorized" ? "uncategorized" : categoryLabel(filter)} cards
              </Link>
            </Button>
          )}

          {topics.length > 1 && (
            <p className="mt-3 text-sm text-muted-foreground">
              {topics.length} topics: {topics.join(" · ")}
            </p>
          )}

          <ul className="mt-4 space-y-3">
            {adding && (
              <li className="rounded-lg border border-primary bg-card p-4">
                <CardEditor
                  initial={{ front: "", back: "", topic: "" }}
                  onCancel={() => setAdding(false)}
                  onSave={(c) => {
                    setCards((cs) => [
                      newCard(c.front, c.back, c.topic, {
                        example: c.example,
                        exampleKind: c.exampleKind,
                        image: c.image,
                        tip: c.tip,
                        category: c.category,
                      }),
                      ...cs,
                    ]);
                    setAdding(false);
                  }}
                />
              </li>
            )}
            {[...(filter === "all" ? deck.cards : cardsInCategory(deck.cards, filter))]
              .filter((card) =>
                `${card.front} ${card.back} ${card.topic}`
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              )
              .sort((a, b) => topics.indexOf(a.topic) - topics.indexOf(b.topic))
              .map((c) => (
                <li key={c.id} className="rounded-lg border border-border bg-card p-4">
                  {editing === c.id ? (
                    <CardEditor
                      initial={c}
                      onCancel={() => setEditing(null)}
                      onSave={(v) => {
                        setCards((cs) => cs.map((x) => (x.id === c.id ? { ...x, ...v } : x)));
                        setEditing(null);
                      }}
                    />
                  ) : (
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                      <div className="min-w-0 space-y-3">
                        <CardView c={c} />
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary">{c.topic}</Badge>
                          <Badge variant="outline">{categoryLabel(c.category)}</Badge>
                          {isMastered(c) && (
                            <Badge className="bg-primary-soft text-foreground">Mastered</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit card"
                          onClick={() => setEditing(c.id)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete card"
                          onClick={() => setCards((cs) => cs.filter((x) => x.id !== c.id))}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
          </ul>
        </TabsContent>
        <TabsContent value="references">
          <NotesReferences deck={deck} />
        </TabsContent>
        <TabsContent value="oral">
          <h2 className="mt-6 font-serif text-xl font-bold">Your spoken feedback</h2>
          {!deck.oralAttempts?.length && (
            <p className="mt-4 text-sm text-muted-foreground">No answers assessed yet.</p>
          )}
          {[...(deck.oralAttempts ?? [])].reverse().map((attempt) => (
            <details key={attempt.id} className="border-b border-border py-5">
              <summary className="flex cursor-pointer items-start justify-between gap-4">
                <span className="min-w-0">
                  <span className="block break-words font-serif font-bold">
                    {deck.cards.find((card) => card.id === attempt.cardId)?.front ??
                      "Previous card"}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {new Date(attempt.at).toLocaleString()}
                  </span>
                </span>
                <span className="shrink-0 font-semibold text-primary">
                  {oralScore(attempt.feedback) === null
                    ? "Not graded"
                    : `${oralScore(attempt.feedback)} / 100`}
                </span>
              </summary>
              <p className="my-4 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                {attempt.answer}
              </p>
              <FeedbackView feedback={attempt.feedback} />
            </details>
          ))}
        </TabsContent>
      </Tabs>

      <div className="mt-12 border-t border-border pt-6">
        <Button
          variant="ghost"
          className="text-destructive"
          onClick={() => {
            if (confirm("Delete this deck and its progress?")) {
              deleteDeck(deck.id);
              navigate({ to: "/" });
            }
          }}
        >
          <Trash2 /> Delete deck
        </Button>
      </div>
    </Shell>
  );
}
