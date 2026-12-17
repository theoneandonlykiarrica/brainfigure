# BrainFigure OS

Local-first study app: turn course materials (PDFs, images, text, spreadsheets) into flashcards, quizzes, and oral practice. No accounts — data lives in your browser and optionally syncs to Supabase.

## Capabilities
- Flashcard generation from course materials via a local LLM (Ollama/LM Studio)
- Multiple-choice quizzes with 4 options, answer shuffling, and deterministic grading
- Spoken (oral) practice: MediaRecorder → Whisper transcription → AI grading
- Spaced-repetition study mode with streaks
- Optional Supabase sync (device-key based, no accounts)
- Versioned JSON backups (export/import)
- Dark mode, full-screen study view, card categories

## Tech Stack
- TanStack Start (React 19, Vite, TypeScript)
- Tailwind CSS + Radix UI
- Ollama/LM Studio (OpenAI-compatible) for LLM
- Whisper (whisper.cpp) for transcription
- Supabase (optional persistence)
- Vitest for tests

## Quick Start
```sh
npm install
cp .env.example .env
# fill in Supabase + local AI vars
npm run dev
```
Open http://localhost:5173

## Environment Variables
See `.env.example`:
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- `LOCAL_AI_BASE_URL`, `LOCAL_AI_MODEL`, `LOCAL_AI_API_KEY`
- `LOCAL_WHISPER_URL`

## Local AI Setup
- LLM: run Ollama (`ollama serve`) and pull a model (e.g., `ollama pull qwen3:4b-instruct`).
- Whisper: run whisper.cpp server on port 8080.

## Persistence
Optional. Create a Supabase project, run `supabase/schema.sql`, set env vars.

## Scripts
- `npm run dev` — dev server (LAN-exposed)
- `npm run build` — production build
- `npm test` — run tests

## Contributing
1. Fork the repo and create a branch: `git checkout -b bionic/your-feature`
2. Make changes; keep PRs focused.
3. Run `npm test` and `tsc --noEmit` before submitting.
4. Open a PR against `main` with a clear description.

## Issues
- Use GitHub Issues. Include steps to reproduce, expected vs actual, and logs.
- For model-output problems, attach the "AI raw"/"AI parsed" console output.

## Specs / Notes
- No accounts by design; data is per-browser unless Supabase sync is configured.
- AI calls go through `src/lib/ai.server.ts` (local OpenAI-compatible endpoint).
- Card categories are a fixed list in `src/lib/categories.ts`.

## Class Chat Snippet
> BrainFigure OS turns your notes/PDFs into flashcards, quizzes, and spoken practice — fully local (Ollama + Whisper), no accounts, optional Supabase sync. Run: `npm install && npm run dev`. Repo: https://github.com/theoneandonlykiarrica/brainfigure
