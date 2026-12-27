# Redesign validation report

## Automated checks

- 42 Vitest tests passed, including code-practice reveal, rating, language filtering, backup restoration, and generated-card placeholder rejection.
- TypeScript and the production build passed.
- Build warnings remain for deprecated TanStack inputValidator usage and Vite path configuration.

## Live AI

The application ran locally against an isolated Ollama instance using Qwen 2.5 0.5B. A direct AI-client JSON smoke test passed. The browser generated a deck from synthetic cache notes and opened the review screen. The small model also returned a placeholder card, so the generation pipeline now rejects empty answers and obvious prompt headings. This does not guarantee factual correctness. Review generated cards before studying.

## Database and Supabase

The actual `supabase/schema.sql` was applied to PostgreSQL 17. The SQL test in `supabase/tests/rls.sql` passed with simulated authenticated identities. It checked owner reads and writes, cross-user reads, updates and deletes, and forged ownership.

A full local Supabase stack could not start. Both tested official database images failed with an exec format error in Docker. The PostgreSQL test used a small `auth.uid()` test function and role grants. It does not verify Supabase Auth, PostgREST, browser sessions, or hosted sync. No hosted project credentials were configured and no hosted data was accessed.

To finish end-to-end verification, run the SQL test against a disposable Supabase project and test two anonymous sessions through the app after enabling anonymous sign-ins. Back up existing data before applying schema changes to a production project.

## Agent-led usability walkthrough

The following tasks were completed in a local browser using synthetic data.

| Task                   | Observation                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------- |
| Find code practice     | The workspace navigation opened the exercise list.                                      |
| Explain a snippet      | The reveal action stayed disabled until an answer was entered.                          |
| Compare and rate       | The reference appeared and a rating advanced to the next snippet.                       |
| Create a deck          | Materials, configuration and review led to a successful live AI generation.             |
| Review generated cards | One placeholder appeared with the small model. A filter and regression test were added. |

These are task walkthroughs performed by the development agent. No human participants were recruited, so there are no measured user success rates or timing results. For a participant study, use the tasks above plus library search and flashcard review. Record consent, task completion, errors, time on task and feedback.
