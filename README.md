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

Optional. Enable **Anonymous Sign-Ins** in Supabase Auth, run `supabase/schema.sql`, and set the public project URL and anon key. The app creates a signed anonymous session without a login screen. Never use a service-role key in the browser. Consider enabling CAPTCHA and platform rate limits for public deployments.

**Persistent on phone & Vercel:** by default cards live in this browser only. To make them persist across your phone and a Vercel deploy, open **Settings → Cloud sync** and set a **Sync Passphrase** (e.g. `brain-kiarrica-2026`) on this device, then enter the _same_ passphrase on your phone at the Vercel URL. Both devices hash it to `hk-<sha256>` and share Supabase rows via the `hk-%` RLS policy — no accounts. Without a passphrase, each browser stays private. `localhost` on a phone is its own device, so use the Vercel URL or LAN IP (`http://<your-mac>:5173`) + same Supabase env for phone testing.

The updated policies restrict rows to their authenticated owner plus shared `hk-%` rows. Existing rows created with the old random device ID do not automatically belong to a new anonymous user. Back up local data before upgrading. For existing cloud data, use a trusted administrative migration to map verified owners to their new auth user IDs. Do not restore the old permissive policies. Clearing browser storage can lose access to the anonymous session, so keep JSON backups.

Sync merges remote-only decks and preserves local versions on ID conflicts. Sync failures are reported in the app. The model request budget is per server process; use deployment-level rate limits and access controls for publicly hosted services.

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
