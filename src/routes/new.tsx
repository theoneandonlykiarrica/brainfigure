import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { Upload, X, FileText, ImageIcon, Sparkles, Loader2, Sheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Shell } from "@/components/Shell";
import { generateCards } from "@/lib/ai.functions";
import { extractFile, type Extracted } from "@/lib/extract";
import { newCard, saveDeck, uid, useDecks, allFronts, withoutDuplicates } from "@/lib/decks";
import { readSpreadsheet } from "@/lib/sheet";

export const Route = createFileRoute("/new")({
  head: () => ({
    meta: [
      { title: "New deck — BrainFigure" },
      {
        name: "description",
        content: "Create a flashcard deck from your notes, PDFs, documents or slides.",
      },
      { property: "og:title", content: "New deck — BrainFigure" },
      {
        property: "og:description",
        content: "Create a flashcard deck from your notes, PDFs, documents or slides.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewDeck,
});

const STYLES = [
  { value: "terms", label: "Terms & definitions" },
  { value: "concepts", label: "Concept questions" },
  { value: "mix", label: "A mix" },
] as const;

function Choice<T extends string | number>({
  value,
  current,
  onSelect,
  children,
}: {
  value: T;
  current: T;
  onSelect: (v: T) => void;
  children: React.ReactNode;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(value)}
      className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
        active
          ? "border-primary bg-primary-soft text-foreground"
          : "border-border bg-card hover:border-ring"
      }`}
    >
      {children}
    </button>
  );
}

function NewDeck() {
  const navigate = useNavigate();
  const gen = useServerFn(generateCards);
  const fileRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLInputElement>(null);
  const decks = useDecks();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [notes, setNotes] = useState("");
  const [files, setFiles] = useState<Extracted[]>([]);
  const [reading, setReading] = useState(false);
  const [count, setCount] = useState<10 | 25 | 50 | 100>(25);
  const [style, setStyle] = useState<"terms" | "concepts" | "mix">("mix");
  const [busy, setBusy] = useState(false);

  async function onFiles(list: FileList | null) {
    if (!list) return;
    setReading(true);
    for (const f of Array.from(list)) {
      try {
        const ex = await extractFile(f);
        setFiles((prev) => [...prev, ex]);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : `Couldn't read ${f.name}`);
      }
    }
    setReading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  const text = [notes, ...files.filter((f) => f.text).map((f) => `--- ${f.name} ---\n${f.text}`)]
    .join("\n\n")
    .trim();
  const images = files.flatMap((f) => (f.image ? [f.image] : []));
  async function onSheet(f: File | undefined) {
    if (sheetRef.current) sheetRef.current.value = "";
    if (!f) return;
    if (!name.trim() || !course.trim()) {
      toast.error("Add a deck name and course name first.");
      return;
    }
    try {
      const rows = await readSpreadsheet(f);
      const fresh = withoutDuplicates(rows, allFronts(decks ?? []));
      if (fresh.length === 0) {
        toast.error(
          rows.length
            ? "Every card in that sheet is already in your decks."
            : "We couldn't find cards in that sheet. Use columns Front, Back and (optionally) Topic, Example.",
        );
        return;
      }
      const id = uid();
      saveDeck({
        id,
        name: name.trim(),
        course: course.trim(),
        createdAt: Date.now(),
        materials: fresh
          .map((c) => `${c.front}: ${c.back}${c.example ? ` (Example: ${c.example})` : ""}`)
          .join("\n"),
        cards: fresh.map((c) =>
          newCard(
            c.front,
            c.back,
            c.topic,
            c.example ? { example: c.example, exampleKind: "text" } : {},
          ),
        ),
      });
      const skipped = rows.length - fresh.length;
      toast.success(
        `Imported ${fresh.length} cards${skipped ? ` · skipped ${skipped} already in your decks` : ""}`,
      );
      navigate({ to: "/decks/$deckId", params: { deckId: id } });
    } catch {
      toast.error(`Couldn't read ${f.name}. Try a .csv or .xlsx file.`);
    }
  }

  const ready = name.trim() && course.trim() && (text.length > 0 || images.length > 0) && !reading;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    try {
      const existing = allFronts(decks ?? []);
      const imgs = images.slice(0, 20);
      const res = await gen({
        data: {
          text: text.slice(0, 400_000),
          images: imgs,
          count,
          style,
          avoid: existing.slice(0, 1500),
        },
      });
      const fresh = withoutDuplicates(res.cards, existing);
      if (res.error || fresh.length === 0) {
        toast.error(res.error ?? "We couldn't find enough in these materials to make cards.");
        return;
      }
      const id = uid();
      saveDeck({
        id,
        name: name.trim(),
        course: course.trim(),
        createdAt: Date.now(),
        materials: text.slice(0, 200_000),
        cards: fresh.map((c) =>
          newCard(c.front, c.back, c.topic, {
            category: c.category,
            ...(c.example ? { example: c.example, exampleKind: c.exampleKind } : {}),
            ...(c.imageIndex >= 0 ? { image: imgs[c.imageIndex] } : {}),
          }),
        ),
      });
      const topics = new Set(fresh.map((c) => c.topic)).size;
      toast.success(
        `${fresh.length} cards across ${topics} topic${topics === 1 ? "" : "s"} ready for review`,
      );
      navigate({ to: "/decks/$deckId", params: { deckId: id } });
    } catch {
      toast.error("Something went wrong. Your materials are still here — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell narrow>
      <div className="mb-5 grid grid-cols-3 gap-2" aria-label="Deck creation progress">
        {["Materials", "Configure", "Review"].map((label, i) => (
          <div key={label} aria-current={i === step ? "step" : undefined}>
            <div className={`h-1 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`} />
            <p
              className={`mt-2 text-xs font-semibold ${i === step ? "text-primary" : "text-muted-foreground"}`}
            >
              {i + 1}. {label}
            </p>
          </div>
        ))}
      </div>
      <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight">
        {["Add materials", "Configure cards", "Review your deck"][step]}
      </h1>
      <p className="mt-1 text-muted-foreground">
        Bring your own notes. We'll only use what's in them.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-8">
        {step === 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Deck name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Cell biology — week 3"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course">Course name</Label>
                <Input
                  id="course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="BIO 101"
                />
              </div>
            </div>

            <section className="space-y-3">
              <Label htmlFor="notes">Your materials</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Paste lecture notes, readings or a study guide…"
                className="min-h-40 bg-card"
              />
              <input
                ref={fileRef}
                type="file"
                multiple
                accept=".pdf,.docx,.txt,image/*"
                className="hidden"
                data-testid="file-input"
                onChange={(e) => onFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  onFiles(e.dataTransfer.files);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-card px-4 py-5 text-sm text-muted-foreground transition hover:border-ring hover:text-foreground"
              >
                {reading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                {reading
                  ? "Reading files…"
                  : "Upload or drop as many .pdf, .docx, .txt or slide images as you like"}
              </button>
              {files.length > 0 && (
                <ul className="space-y-2">
                  {files.map((f, i) => (
                    <li
                      key={i}
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg bg-muted px-3 py-2 text-sm"
                    >
                      {f.image ? (
                        <ImageIcon className="size-4 text-primary" />
                      ) : (
                        <FileText className="size-4 text-primary" />
                      )}
                      <span className="truncate">{f.name}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => setFiles(files.filter((_, j) => j !== i))}
                      >
                        <X className="size-4 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
        {step === 1 && (
          <>
            <section className="space-y-3">
              <Label>How many cards?</Label>
              <div className="grid grid-cols-4 gap-3">
                {([10, 25, 50, 100] as const).map((n) => (
                  <Choice key={n} value={n} current={count} onSelect={setCount}>
                    {n} cards
                  </Choice>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <Label>Card style</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {STYLES.map((s) => (
                  <Choice key={s.value} value={s.value} current={style} onSelect={setStyle}>
                    {s.label}
                  </Choice>
                ))}
              </div>
            </section>
          </>
        )}
        {step === 2 && (
          <section className="stat-panel space-y-3">
            <h2 className="font-serif text-xl font-bold">{name}</h2>
            <p className="text-sm text-muted-foreground">
              {course} · {count} cards · {STYLES.find((s) => s.value === style)?.label}
            </p>
            <p className="text-sm">
              {files.length} files · {text.length.toLocaleString()} characters of text
            </p>
            <p className="text-sm text-muted-foreground">
              Your materials will be sent to the configured study model to generate cards.
            </p>
          </section>
        )}
        <div className="flex gap-3">
          {step > 0 && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={busy}
              onClick={() => setStep(step - 1)}
            >
              Back
            </Button>
          )}
          <Button type="submit" size="lg" className="flex-1" disabled={!ready || busy}>
            {busy ? <Loader2 className="animate-spin" /> : step === 2 ? <Sparkles /> : null}
            {busy ? "Generating cards…" : step === 2 ? "Generate flashcards" : "Continue"}
          </Button>
        </div>
        {busy && (
          <p className="text-center text-sm text-muted-foreground">
            This can take a minute or two for long papers. Good time to stretch.
          </p>
        )}
      </form>

      {step === 0 && (
        <section className="mt-10 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-serif text-lg">Already have cards in a spreadsheet?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Import a .csv or .xlsx with columns Front, Back and optionally Topic and Example. Fill
            in the deck and course name above first. Cards already in your other decks are skipped.
          </p>
          <input
            ref={sheetRef}
            type="file"
            accept=".csv,.tsv,.txt,.xlsx"
            className="hidden"
            data-testid="sheet-input"
            onChange={(e) => onSheet(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => sheetRef.current?.click()}
          >
            <Sheet /> Import spreadsheet
          </Button>
        </section>
      )}
    </Shell>
  );
}
