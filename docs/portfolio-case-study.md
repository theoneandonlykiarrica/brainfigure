# BrainFigure — Study workspace redesign

## Brief

BrainFigure turns course materials into flashcards, quizzes, and spoken teach-back practice. The redesign organizes these activities around a shared workspace and makes the next study action visible.

## Audience

The working audience is students reviewing course material, particularly learners practicing technical explanations. This is a design hypothesis to validate through interviews and usability sessions.

## Design decisions

- A responsive workspace provides Overview, Deck library, Progress, and Settings.
- The overview links to a suggested deck using existing card ratings.
- A searchable library and course filter help learners find material.
- Deck creation follows Materials, Configure, and Review.
- Flashcards use a focused flip interaction, keyboard shortcuts, and explicit self-rating.
- Teach-back shows Explain, Clarify, and Reflect stages. Knowledge accuracy and explanation quality remain separate.
- Burgundy and cream anchor the palette. Chevron artwork appears on covers and brand surfaces. Reading areas remain plain.
- Dark mode, visible focus, reduced motion, and responsive navigation support varied contexts.

## Walkthrough

1. Open Overview and create a deck.
2. Enter a deck name and course, then paste notes or upload materials.
3. Configure the number and style of cards, review the inputs, and generate.
4. Open the deck and review or edit cards.
5. Study cards, rate each answer, then try spoken practice or a quiz.
6. Visit Progress to review mastery and streaks.
7. Open Settings to export a backup or change the appearance from the header.

For a local demo without a model server, create a deck with a course name and import `docs/sample-systems-deck.csv` using Import spreadsheet. Quiz generation and AI feedback require the configured model. Microphone transcription requires Whisper.

## Validation

Automated tests and a production build check functional regressions. Browser review covered desktop and a 390-pixel mobile viewport for the overview and navigation. These checks do not establish usability outcomes.

### Suggested usability study

Ask participants to create a deck, find a specific course, complete a card session, and explain a concept aloud. Record task completion, time on task, errors, and qualitative feedback. Obtain consent before recording. Compare with the previous interface using the same tasks and report the sample size and limitations.

## Portfolio presentation

Capture the overview, library search, creation review, card front and back, and teach-back feedback with a sample deck. Include a short walkthrough of the transitions and an explanation of the design trade-offs. Add measured results only after testing.

## Acquisition diligence

The redesign is implemented in the existing React and TanStack workspace. Cloud sync requires Supabase anonymous authentication and the current SQL policies. Existing cloud rows need a trusted ownership migration. Public deployments need edge protections in addition to per-process model limits. Review third-party licensing and verify live integrations before production use.

## Code practice

The workspace includes nine original exercises across JavaScript, TypeScript and Python. Learners explain a snippet before revealing a reference and key points, then self-rate their understanding. Language filters and local progress are available without an AI server. Code ratings are included in JSON backups. See `validation-report.md` for the completed walkthrough and remaining participant research.
