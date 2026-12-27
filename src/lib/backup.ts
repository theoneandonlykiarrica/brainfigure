import { z } from "zod";
import { DECKS_KEY, getSavedDecks, refreshDecks } from "./decks";
import { STUDY_DAYS_KEY, getStudyDays, refreshStudyDays } from "./streak";
import { feedbackSchema } from "./oral";
import { CATEGORY_IDS } from "./categories";
import { CODE_PROGRESS_KEY, codeProgressSchema, readCodeProgress } from "./code-practice";

const count = z.number().int().nonnegative();
const cardSchema = z.object({
  id: z.string().min(1),
  front: z.string(),
  back: z.string(),
  topic: z.string(),
  streak: count,
  reviews: count,
  lastRating: z.enum(["got", "learning"]).optional(),
  example: z.string().optional(),
  exampleKind: z.enum(["code", "text"]).optional(),
  image: z
    .string()
    .regex(/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/)
    .optional(),
  tip: z.string().optional(),
  category: z.enum(CATEGORY_IDS).optional(),
});
const deckSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  course: z.string(),
  createdAt: count,
  cards: z
    .array(cardSchema)
    .refine((cards) => new Set(cards.map((c) => c.id)).size === cards.length),
  materials: z.string(),
  notes: z.string().optional(),
  oralAttempts: z
    .array(
      z.object({
        id: z.string().min(1),
        cardId: z.string().min(1),
        at: count,
        answer: z.string(),
        feedback: feedbackSchema,
      }),
    )
    .optional(),
});
const schema = z.object({
  format: z.literal("hearth-backup"),
  version: z.literal(1),
  exportedAt: z.string().datetime(),
  decks: z
    .array(deckSchema)
    .refine((decks) => new Set(decks.map((d) => d.id)).size === decks.length),
  codeProgress: codeProgressSchema.optional(),
  studyDays: z.array(
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((day) => {
        const date = new Date(`${day}T00:00:00Z`);
        return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
      }),
  ),
});
export type Backup = z.infer<typeof schema>;

export function createBackup() {
  return JSON.stringify(
    {
      format: "hearth-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      decks: getSavedDecks(),
      studyDays: getStudyDays(),
      codeProgress: readCodeProgress(),
    },
    null,
    2,
  );
}

export function parseBackup(text: string): Backup {
  try {
    return schema.parse(JSON.parse(text));
  } catch {
    throw new Error(
      "This isn't a supported BrainFigure backup. Choose a JSON file downloaded with Export backup.",
    );
  }
}

/** Keep unrelated decks; matching IDs deliberately restore the backed-up version. */
export function restoreBackup(backup: Backup) {
  const checked = schema.parse(backup);
  const incoming = new Set(checked.decks.map((d) => d.id));
  const decks = [...checked.decks, ...getSavedDecks().filter((d) => !incoming.has(d.id))];
  const studyDays = [...new Set([...getStudyDays(), ...checked.studyDays])].sort();
  const previousDecks = localStorage.getItem(DECKS_KEY);
  const previousDays = localStorage.getItem(STUDY_DAYS_KEY);
  const previousCode = localStorage.getItem(CODE_PROGRESS_KEY);
  const codeProgress = readCodeProgress();
  for (const [id, entry] of Object.entries(checked.codeProgress ?? {})) {
    if (!codeProgress[id] || entry.at >= codeProgress[id].at) codeProgress[id] = entry;
  }
  try {
    localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
    localStorage.setItem(STUDY_DAYS_KEY, JSON.stringify(studyDays));
    if (checked.codeProgress) localStorage.setItem(CODE_PROGRESS_KEY, JSON.stringify(codeProgress));
  } catch {
    if (previousDecks === null) localStorage.removeItem(DECKS_KEY);
    else localStorage.setItem(DECKS_KEY, previousDecks);
    if (previousDays === null) localStorage.removeItem(STUDY_DAYS_KEY);
    else localStorage.setItem(STUDY_DAYS_KEY, previousDays);
    if (previousCode === null) localStorage.removeItem(CODE_PROGRESS_KEY);
    else localStorage.setItem(CODE_PROGRESS_KEY, previousCode);
    throw new Error(
      "There isn't enough browser storage to restore this backup. Your existing decks haven't changed.",
    );
  }
  refreshDecks();
  refreshStudyDays();
}

export async function downloadBackup() {
  const blob = new Blob([createBackup()], { type: "application/json;charset=utf-8" });
  const filename = `brainfigure-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
