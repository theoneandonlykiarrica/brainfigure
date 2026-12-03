

## Project rules
- Decks and study progress live only in localStorage via src/lib/decks.ts (useSyncExternalStore, null on server) — the app has no accounts by design.
- File text extraction (pdfjs-dist, mammoth) runs in the browser in src/lib/extract.ts, loaded with dynamic import — keeps heavy libs out of the Worker.
- AI calls go through src/lib/ai.server.ts (streamResponse + json_schema) from server fns in ai.functions.ts — streaming avoids request timeouts.
- Spaced repetition rules live in src/lib/study.ts with tests in src/test/study.test.ts.
- Dark mode: `.dark` class on <html>, set pre-hydration by themeScript in src/lib/theme.ts (key hearth.theme) — avoids a light flash.
- Study-day streak lives in src/lib/streak.ts (localStorage), recorded on each rating in study — same no-accounts rule.
- Duplicate cards are blocked twice: existing fronts go to the AI as "avoid", then withoutDuplicates() filters client-side — the model alone is not reliable.
- Card examples/diagrams: Card.example/exampleKind/image; AI picks imageIndex from the user's uploaded images only, never generates images — cards must stay grounded in materials.
- Spreadsheet import in src/lib/sheet.ts (own CSV parser, read-excel-file for .xlsx, dynamic import).
- Browser-only backups use a versioned, validated JSON format in src/lib/backup.ts; restore keeps unrelated decks, replaces matching IDs after confirmation, and persists decks and study days before refreshing subscribers so storage errors do not silently lose progress.
- Oral practice uses browser MediaRecorder with format negotiation, explicit transcription and grading actions, and track cleanup; recorded audio is ephemeral, while transcripts/feedback persist inside decks and backups.
- Oral assessment schemas and exact-quote checking live in src/lib/oral.ts; knowledge and explanation scores are independent, insufficient evidence withholds grades, and user ratings—not AI scores—control mastery.
- Teach-back submits the initial answer plus a targeted clarification before persisting feedback or revealing the model explanation; the server strips reference answers from the initial response to prevent early disclosure.
- Full-screen study uses a fixed, scrollable focus view with safe-area insets; this works on iPhone without depending on the Fullscreen API.
- Card categories are a fixed list in src/lib/categories.ts (optional Card.category; older cards show as Uncategorized); decks remain courses/topics — keeps one source for AI schema, backups and filters.
