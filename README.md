# Shmup Stage 1 Quiz

A quiz to see how well you know shmup stage 1 themes.

Built with Vue 3, TypeScript, Vite, Tailwind CSS 4, Reka UI and Lucide icons.

## How to play

1. Pick a difficulty: **Novice** (choose from 4 games), **Intermediate** (choose from 8) or **Advanced** (search the whole list).
2. 20 stage 1 themes are drawn from the pool, with at most three from any one series. Listen to the embedded YouTube video and guess which game it's from.
3. You get **one guess** per song (Advanced mode also lets you skip). The answer is revealed before you move on. In Advanced mode, games that have already come up are greyed out in the search.
4. After 20 questions you get your score, a shareable result grid, and a full answer breakdown.

There is also a **Daily Challenge**: everyone gets the same 20 songs each (UTC) day, progress is saved in the browser so you can pick up where you left off, and on some days it becomes a themed **special event** (e.g. Cirno Day on 9 September, which can be replayed for a week afterwards). See [`src/data/specialEvents.ts`](src/data/specialEvents.ts).

## Development

This project uses [yarn](https://yarnpkg.com/).

```bash
yarn install
yarn dev            # start dev server
yarn build          # type-check and production build
yarn lint           # lint, including the game list / Series sort order
yarn type-check     # type-check the app and the tests
yarn test:offline   # unit tests that need no network
yarn test           # everything, including the YouTube availability checks (needs internet)
```

`yarn test` also checks that every video in the game list is still embeddable. Set `YOUTUBE_API_KEY` to use the strict YouTube Data API check (this is what CI does); without it a weaker oEmbed check is used. See [`src/data/README.md`](src/data/README.md).

In development, a few URLs jump straight to states that are slow to reach by hand:

- `/results?fill-<novice|intermediate|advanced>[-daily][&fill-score=<n>]` — a finished quiz (see [`src/debug/fillQuiz.ts`](src/debug/fillQuiz.ts))
- `/?debug-event=<event id>` — act as if that special event were today (`?debug-event=off` to stop)

### How it fits together

- `src/quiz/` — the quiz builder: pure, seeded and unit-tested. The daily quiz is the same for everyone because it is built from a seed derived from the date, so the order in which the random generator is consumed matters.
- `src/composables/useQuiz.ts` — the current quiz session (progress, answers, resuming).
- `src/storage/` — everything kept in `localStorage`.
- `src/data/` — the game list and special events.
- `src/assets/main.css` — design tokens and shared styles. Two candidate looks exist for now (`?design=attract` or `?design=pocket`).

## Updating the game list

The list of games and their YouTube video IDs lives in [`src/data/games.ts`](src/data/games.ts); see [`src/data/README.md`](src/data/README.md) for the format.

The game list **must stay sorted** alphabetically (with numeric-aware ordering). Run `yarn lint` to verify — the custom `local/sorted-games` ESLint rule will report an error if any entry is out of order.
