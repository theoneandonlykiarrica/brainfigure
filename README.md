# BrainFigure OS

A local-first study app: turn course materials into flashcards, quizzes, and oral practice. No accounts — data lives in your browser and optionally syncs to Supabase.

## Run locally

```sh
npm install
cp .env.example .env
# fill in Supabase + local AI vars
npm run dev
```

## Local AI

- LLM: Ollama/LM Studio OpenAI-compatible server. Set `LOCAL_AI_BASE_URL`, `LOCAL_AI_MODEL`.
- Transcription: Whisper server (whisper.cpp). Set `LOCAL_WHISPER_URL`.

## Persistence

Optional Supabase: create a project, run `supabase/schema.sql`, set `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`.

## Scripts

- `npm run dev` — dev server
- `npm run build` — production build
- `npm test` — run tests
# BrainFigure
