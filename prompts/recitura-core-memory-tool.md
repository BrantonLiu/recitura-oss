# Recitura Core Memory Tool Prompt

Use this prompt with a coding agent when you want to recreate the core Recitura loop without copying the full codebase.

## Prompt

```text
Build a small web application called "Recitura" that helps a user memorize one fixed passage through repeated active recall.

Product definition:
- This is not a general note-taking app.
- This is not a flashcard system.
- This is not a speech-delivery coach.
- It is a fixed-content memory practice tool.

Core user job:
- The user already has one passage they need to remember.
- They need a faster way to find weak spots than rereading.
- They should leave knowing what they missed and where they still need repetition.

Required flow:
1. Paste one passage.
2. Save it as a single practice item.
3. Generate a masked version of the passage.
4. Let the user answer masked words with typed recall.
5. Support "peek" for a missed word.
6. Support "remask" to regenerate the drill.
7. Finish with a result summary.
8. Save session history so the same passage can be practiced again later.

Required product constraints:
- Typed recall first. Voice is out of scope.
- AI is optional. The core loop must still work if AI is unavailable.
- Never place real API keys in the client bundle.
- Keep the scope on one fixed passage at a time.
- Preserve user trust: no fake features, no placeholder screens in the main flow.

Data model:
- Passage: id, title, summary, content, tags, createdAt, updatedAt
- Practice session: id, timestamp, difficulty, maskedWordCount, masteryScore, duration, peekCount
- Settings: difficulty, language, maskProbability

Required UI surfaces:
- Landing / intro page
- Passage intake page
- Passage library
- Practice screen
- Passage detail / history screen

Practice UX rules:
- Mask only word tokens, not punctuation.
- Allow difficulty levels that change mask density.
- Show progress during a session.
- Make peek explicit and count it in results.
- Let the user finish a session and see a compact summary.

Implementation guidance:
- Use a clean, testable separation between UI and domain logic.
- Put tokenization, masking, and scoring in pure functions or pure services.
- Add tests for the masking and scoring rules.
- Prefer a simple, reliable persistence layer before adding more features.

Non-goals:
- spaced repetition planner
- flashcards
- speech recognition
- teleprompter mode
- social features
- multi-user collaboration
- growth loops

Deliverables:
- a runnable app
- a short README explaining the product and how to run it
- tests for the domain logic
- one paragraph explaining what is intentionally not built yet
```

## What This Prompt Is For

Use it when you want:

- a clean-room rebuild
- a slimmer prototype
- a stack migration
- a coding-model handoff without dragging the whole repo along

## What It Intentionally Leaves Open

- framework choice
- deployment target
- persistence implementation details
- visual design language

That keeps the prompt reusable while preserving the actual product thesis.
