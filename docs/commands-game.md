# Commands: Drag & Match, Listen & pick, Do it!

The Commands screen is at `/learn/kids/games/commands` (Kids, then Spell School). It has a switcher for the **sections** (Commands 1, Commands 2: Around the House, and more later) and a **Mixed review** that draws from all of them. `?s=commands-2&a=listen` opens a section and activity directly.

| Part | File |
|---|---|
| The sections and their commands | `src/data/commands-game.ts` (`COMMAND_SECTIONS`) |
| The rules of Listen & pick, Mixed review and Do it! (no React, tested) | `src/lib/commands-activities.ts`, tests in `src/lib/commands-activities.test.ts` |
| The match rules (no React, tested) | `src/lib/match-game.ts`, tests in `src/lib/match-game.test.ts` |
| The screens | `CommandsHub.tsx` (switcher), `CommandMatch.tsx` (drag and match), `ListenPick.tsx`, `DoIt.tsx`, `CommandPic.tsx`, in `src/app/learn/kids/wizard/`; styles in `commands.css` |
| The page (reads the list, passes it down) | `src/app/learn/kids/games/commands/page.tsx` |
| Photos | `public/assets/<section imageDir>/<id>.webp` (square, 512 x 512): `commands/` for Commands 1, `commands2/` for Commands 2 |
| Tutor recordings (optional) | `public/assets/audio/<id>.mp3` |

## Add a command to a section

1. Add the photo to the section's folder, for example `public/assets/commands2/<id>.webp` (square, 512 x 512).
2. Optional: add your recording `public/assets/audio/<id>.mp3`. Without it the app speaks the word with its Bengali voice (bn-IN).
3. Add one line to the section's list in `src/data/commands-game.ts`:

   ```ts
   s2({ id: "khao", bn: "খাও", ro: "Khao", en: "Eat", alt: "A bowl of rice to eat" }),
   ```

   `id` must be unique across ALL sections. `alt` describes the photo for screen readers. `image` and `audio` can be set on the line if a file lives somewhere else.
4. That is all. Rounds are picked at random from the whole section.

## Add a new section of commands

1. In `src/data/commands-game.ts`, add a list of commands (use a helper like `s2`, with a new section id) and add an entry to `COMMAND_SECTIONS`: `id`, `title`, `blurb`, `imageDir` (the photo folder under `public/assets/`), `progressId`, optional `activities` (`"match"`, `"listen"`, `"doit"`; default all three) and optional `notes` (the parents and tutors box).
2. Put the photos in `public/assets/<imageDir>/`.
3. Progress: add `<progressId>` and `<progressId>-listen` to the allowed games in `recordKidsSession` (`src/app/actions.ts`), and add lessons with ids `kids/game-<progressId>` and `kids/game-<progressId>-listen` to the Kids course in `src/data/curriculum.ts` so they tick.
4. The section switcher, the activities and the Mixed review pick the new section up by themselves.

The Commands 2 pictures in this repository are stand-ins (emoji on a soft background). Replace them with your own photos by saving files with the same names in `public/assets/commands2/`.

## How it plays

- Drag a picture onto a word box (mouse, finger or pen). Or tap a picture, then tap a box. With a keyboard: Tab to a picture, Enter to pick it up, Tab to a box, Enter to place it. Escape puts the picture down.
- Right: the picture snaps into the box, a chime plays, the word is spoken, the score goes up. Wrong: the picture shakes and goes back, with no penalty.
- Listen mode hides the words. The tutor says a command (or taps 🔊 on a box) and the child finds the picture.
- A round of 5 or 10 that is finished is saved to the child's progress (the lesson ticks). Rounds of 3 are not saved. Nothing else is kept.

- **Learn (the content to read, before the games):** every command with its picture, the Bengali, Banglish and English together, a line for when a child hears it, and how to show it with the body (`when` and `gesture` on each command). Tap Hear it to listen. The same words are also a card lesson and a quiz (`/learn/kids/commands-2/learn` and `/quiz`), like Commands 1.
- **Listen & pick:** the app plays the command (your recording, or the browser's Bengali voice), the child taps the matching picture out of 3 or 4. A wrong tap shakes the picture and dims it, with no penalty. A star for every question; a finished round of 5 or 10 is saved. The words are only shown after the answer, and only if the tutor switches that on.
- **Mixed review:** the same game, with questions and pictures drawn from every section, so older words keep coming back.
- **Do it!:** action cards for movement play with a grown-up. No score, nothing to get wrong; arrow keys or the Back and Next buttons move between cards.

## Tests

`npm test` runs the match rules (a correct match, a wrong match, a double drop, a finished round) and the rules of Listen & pick, Mixed review (it draws from both sections) and Do it! (`src/lib/commands-activities.test.ts`).
