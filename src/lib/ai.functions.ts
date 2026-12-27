import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateJson } from "./ai.server";
import { isUsableGeneratedCard } from "./generated-card";
import { CATEGORIES, CATEGORY_IDS, type CategoryId } from "./categories";

const RULES =
  "Use ONLY facts stated in the provided course materials. Never add outside knowledge, examples or facts that are not in the materials. If the materials do not contain enough distinct facts, return fewer items rather than inventing. Never turn instructions, headings, or placeholder values into cards.";

const cardsInput = z.object({
  text: z.string().max(400_000),
  images: z.array(z.string().max(8_000_000)).max(20),
  count: z.union([z.literal(10), z.literal(25), z.literal(50), z.literal(100)]),
  style: z.enum(["terms", "concepts", "mix"]),
  avoid: z.array(z.string().max(500)).max(3000).default([]),
});

type GenCard = {
  front: string;
  back: string;
  topic: string;
  example: string;
  exampleKind: "code" | "text" | "none";
  imageIndex: number;
  category: CategoryId;
};

export const generateCards = createServerFn({ method: "POST" })
  .inputValidator((d) => cardsInput.parse(d))
  .handler(async ({ data }) => {
    const styleText =
      data.style === "terms"
        ? "Each card: front is a key term, back is its definition as given in the materials."
        : data.style === "concepts"
          ? "Each card: front is a question testing understanding of a concept, back is a concise answer from the materials."
          : "Mix term/definition cards and concept question cards roughly half and half.";
    const avoid = data.avoid.slice(0, 1500);
    const res = await generateJson<{ cards: GenCard[] }>({
      name: "flashcards",
      instructions: `You create study flashcards for a student. ${RULES} ${styleText} Create up to ${data.count} cards. First split the materials into their main topics or themes (sections, chapters, recurring ideas), then spread the cards across every topic in proportion to how much the materials cover it, so long papers are covered end to end. Keep fronts short and backs under 40 words. Tag each card with a short topic name (2-4 words) for its topic or theme, reusing the same names consistently. Also give each card exactly one category: ${CATEGORIES.map((c) => `"${c.id}" (${c.hint})`).join(", ")}. Within each topic, cover every category the materials genuinely support, but never invent content just to fill a category. Examples: when the materials contain a code snippet, worked example, sample or illustration for the card's idea, put it in "example" (copied or closely adapted from the materials) and set exampleKind to "code" for code or "text" otherwise; else use an empty string and "none". Images: the images are numbered from 0 in the order given. When one shows a diagram, framework or architecture that illustrates a card, set imageIndex to its number; otherwise -1.${avoid.length ? " Do NOT create cards that repeat or closely duplicate any of the existing cards listed by the user." : ""}`,
      content: [
        { type: "input_text", text: `Course materials:\n\n${data.text || "(see images)"}` },
        ...(avoid.length
          ? [
              {
                type: "input_text" as const,
                text: `Existing cards to avoid repeating:\n${avoid.map((f) => `- ${f}`).join("\n")}`,
              },
            ]
          : []),
        ...data.images.map((url) => ({
          type: "input_image" as const,
          image_url: url,
          detail: "auto" as const,
        })),
      ],
      schema: {
        type: "object",
        additionalProperties: false,
        required: ["cards"],
        properties: {
          cards: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: [
                "front",
                "back",
                "topic",
                "example",
                "exampleKind",
                "imageIndex",
                "category",
              ],
              properties: {
                front: { type: "string" },
                back: { type: "string" },
                topic: { type: "string" },
                example: { type: "string" },
                exampleKind: { type: "string", enum: ["code", "text", "none"] },
                imageIndex: { type: "integer" },
                category: { type: "string", enum: CATEGORY_IDS },
              },
            },
          },
        },
      },
    });
    if ("error" in res) return { cards: [], error: res.error };
    let raw = res.data as any;
    if (!raw?.cards) {
      if (Array.isArray(raw)) raw = { cards: raw };
      else if (Array.isArray(raw?.flashcards)) raw.cards = raw.flashcards;
      else if (Array.isArray(raw?.items)) raw.cards = raw.items;
      else if (raw?.front && raw?.back) raw = { cards: [raw] };
    }
    const validated = z
      .object({
        cards: z.array(
          z.object({
            front: z.string(),
            back: z.string(),
            topic: z
              .string()
              .nullish()
              .transform((v) => v ?? "General"),
            example: z
              .string()
              .nullish()
              .transform((v) => v ?? ""),
            exampleKind: z
              .enum(["code", "text", "none"])
              .nullish()
              .transform((v) => v ?? "none"),
            imageIndex: z
              .number()
              .int()
              .nullish()
              .transform((v) => v ?? -1),
            category: z
              .string()
              .nullish()
              .transform((v) => v ?? "terminology"),
          }),
        ),
      })
      .safeParse(raw);
    if (!validated.success) {
      console.error(
        "Invalid card data:",
        validated.error.issues.map(({ path, message }) => ({ path, message })),
      );
      return { cards: [], error: "Model returned invalid data." };
    }
    const cards = validated.data.cards
      .filter(isUsableGeneratedCard)
      .slice(0, data.count)
      .map((c) => ({
        front: c.front,
        back: c.back,
        topic: c.topic,
        category: CATEGORY_IDS.includes(c.category as any)
          ? (c.category as any)
          : ("terminology" as const),
        example: c.exampleKind !== "none" && c.example.trim() ? c.example.trim() : null,
        exampleKind: c.exampleKind === "code" ? ("code" as const) : ("text" as const),
        imageIndex:
          Number.isInteger(c.imageIndex) && c.imageIndex >= 0 && c.imageIndex < data.images.length
            ? c.imageIndex
            : -1,
      }));
    return { cards, error: null };
  });

const quizInput = z.object({
  materials: z.string().max(400_000),
  cards: z.array(z.object({ front: z.string(), back: z.string(), topic: z.string() })).max(200),
});

export const generateQuiz = createServerFn({ method: "POST" })
  .inputValidator((d) => quizInput.parse(d))
  .handler(async ({ data }) => {
    const res = await generateJson<{
      questions: {
        question: string;
        correctAnswer: string;
        distractors: string[];
        explanation: string;
      }[];
    }>({
      name: "quiz",
      instructions: `You write a 10-question multiple-choice quiz for a student. ${RULES} For each question provide the correct answer (grounded in the materials) and exactly 3 plausible but clearly wrong distractors. The explanation is one short sentence based on the materials.`,
      content: [
        {
          type: "input_text",
          text: `Flashcards:\n${data.cards.map((c) => `- [${c.topic}] ${c.front} — ${c.back}`).join("\n")}\n\nCourse materials:\n${data.materials.slice(0, 200_000) || "(only flashcards available)"}`,
        },
      ],
      schema: {
        type: "object",
        additionalProperties: false,
        required: ["questions"],
        properties: {
          questions: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["question", "correctAnswer", "distractors", "explanation"],
              properties: {
                question: { type: "string" },
                correctAnswer: { type: "string" },
                distractors: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 3 },
                explanation: { type: "string" },
              },
            },
          },
        },
      },
    });
    if ("error" in res) return { questions: [], error: res.error };
    // Normalize alternative top-level keys (quiz -> questions).
    const raw = res.data as any;
    if (raw && !raw.questions && Array.isArray(raw.quiz)) raw.questions = raw.quiz;
    // Normalize legacy model output (options + correct_answer index) into authoritative shape.
    const raw2 = raw;
    if (raw?.questions?.[0]?.options && raw.questions[0].correctAnswer === undefined) {
      raw.questions = raw.questions.map((q: any) => {
        const idx =
          typeof q.correct_answer === "number"
            ? q.correct_answer
            : typeof q.answerIndex === "number"
              ? q.answerIndex
              : 0;
        const opts = q.options || [];
        const correctAnswer = opts[idx] ?? opts[0];
        const distractors = opts.filter((_: any, i: number) => i !== idx);
        return { question: q.question, correctAnswer, distractors, explanation: q.explanation };
      });
    }
    const validated = z
      .object({
        questions: z
          .array(
            z.object({
              question: z.string().min(1),
              correctAnswer: z.string().min(1),
              distractors: z.array(z.string().min(1)).length(3),
              explanation: z.string().default(""),
            }),
          )
          .max(10),
      })
      .safeParse(raw);
    if (!validated.success) {
      console.error("quiz validation", validated.error.issues);
      return { questions: [], error: "Model returned invalid data." };
    }
    const questions = validated.data.questions.slice(0, 10).map((q: any) => {
      const opts = [q.correctAnswer, ...q.distractors];
      // shuffle
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      const answerIndex = opts.indexOf(q.correctAnswer);
      return {
        question: q.question ?? "",
        options: opts,
        answerIndex,
        explanation: q.explanation ?? "",
      };
    });
    return { questions, error: null };
  });
