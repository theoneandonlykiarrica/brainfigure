# BrainFigure OS

Local-first study app: turn course materials into flashcards, quizzes, and oral practice. No accounts — data lives in your browser and optionally syncs to Supabase.

## Capabilities
- Flashcard generation from PDFs/images/text via local LLM
- Multiple-choice quizzes (4 options, validated)
- Oral practice with Whisper transcription + AI grading
- Spaced repetition study mode
- Supabase sync (optional, device-key based)
- Backups (versioned JSON)

## Still being tested
- Local model JSON reliability (qwen3:4b-instruct)
- Whisper transcription accuracy
- Supabase RLS/hydration flow
- iPhone/LAN access + HTTPS for mic

## Run locally

```sh
npm install
cp .env.example .env
# fill Supabase + local AI vars
npm run dev
```

## Local AI
- LLM: Ollama/LM Studio OpenAI-compatible. Set `LOCAL_AI_BASE_URL`, `LOCAL_AI_MODEL`.
- Transcription: Whisper server. Set `LOCAL_WHISPER_URL`.

## Persistence
Optional Supabase: run `supabase/schema.sql`, set `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`.

## Scripts
- `npm run dev` — dev server
- `npm run build` — production build
- `npm test` — run tests
# brainfigure
