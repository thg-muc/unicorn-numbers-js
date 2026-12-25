# Unicorn Numbers

Progressive Web App that teaches children aged 3-6 the numbers 0-9, in English and German. Vanilla JavaScript (ES modules), Tailwind CSS 3, no bundler, no backend. Deployed as a static site on Vercel.

## Commands

See the table in `README.md`. Before finishing a change, run `npm run lint`, `npm run test:coverage` and `npm run test:e2e`.

## Target platforms

Test all of these on bigger changes (layout, screen flow, audio, service worker, dependencies):

| Device            | Orientation         | Browser                         | Installed PWA               |
| ----------------- | ------------------- | ------------------------------- | --------------------------- |
| Desktop           | -                   | `test:e2e`                      | -                           |
| Phone             | portrait, landscape | `test:e2e` + Safari (simulator) | Home screen app (simulator) |
| Tablet            | portrait, landscape | `test:e2e` + Safari (simulator) | Home screen app (simulator) |
| 8" Android tablet | portrait, landscape | `test:e2e`                      | `test:e2e` (landscape size) |

- The 8" Android tablet (1340 x 800 px, 180 dpi, 1191 x 711 CSS px) is only covered by size, not on a real device.
- `npm run test:e2e` runs in Chrome only. Safari and the PWA are checked by hand in the iOS Simulator: serve the build on localhost, open it in Safari, then Share > Add to Home Screen.
- Play from the start to the first questions in each: starter unicorn, number presentation, question, and check that sound plays and nothing is cut off.
- The PWA has no browser bars, so the notch and the home indicator overlap the page. Safari in landscape has the least height.
- The service worker keeps serving the cached files. Use a new port per build (or bump `CACHE_NAME`) to see changes.

## Structure

| Path                 | Content                                                                               |
| -------------------- | ------------------------------------------------------------------------------------- |
| `index.html`         | Markup of all screens: start, intro, number presentation, game, end, rewards, gallery |
| `js/main.js`         | Entry point, service worker registration, Vercel Analytics                            |
| `js/controller.js`   | `GameController`: screen flow, taps, rendering                                        |
| `js/session.js`      | `GameSession`: one game (rounds, questions, score) and its constants                  |
| `js/choices.js`      | Answer cards per question, look-alike table                                           |
| `js/rewards.js`      | `RewardsManager`: star bank, unicorn collection, saving                               |
| `js/pictures.js`     | Hand-drawn SVG picture per number                                                     |
| `js/audio.js`        | Narration, sound effects, language                                                    |
| `js/translations.js` | All UI texts                                                                          |
| `styles/input.css`   | Source styles. `styles.css` is generated and committed: never edit it by hand         |
| `service-worker.js`  | Offline cache                                                                         |
| `tests/unit`         | Vitest with jsdom                                                                     |
| `tests/e2e`          | Playwright in all target modes, see `playwright.config.js`                            |

## Game rules

- 4 numbers per game, 4 questions per number. No number repeats from the previous game (`lastNumbers` in localStorage). A question has one attempt; a wrong answer shows the solution and the picture.
- Questions 1-2 are `easy` (clearly different letters). Question 3 is `similar` (a similar number and a similar letter), question 4 is `similar-numbers`.
- The hint fades out: `picture`, then `dots` (only the dotted digit), then `listen` (speaker icon). Tapping it always repeats the narration.
- 1 star per correct answer. With `STARS_PER_UNICORN` stars at the end of a game a unicorn can be picked, which uses up all stars. Fewer stars carry over. So a perfect game (16) gives exactly one unicorn, and the easy questions alone (8) are not enough. The first one is free.
- The spoken welcome (`intro.mp3`) plays only at the first intro screen after opening the app and after starting over.
- With the 15th unicorn the Unicorn Queen appears once (`queenSeen`), also for collections completed before she existed. Tapping her in the gallery shows her again.
- The gallery ("My unicorns") is on the start and intro screen as soon as one unicorn is unlocked. It shows only unlocked ones, plus the queen once the collection is full.
- The reset button only appears on the start and intro screen once all unicorns are unlocked, and always asks first.

## Layout goals

- **Balanced:** a frame sits in the middle of the window, with the same space above and below it. Inside a frame the margins on opposite sides match too, so no empty room is reserved for hidden elements.
- **Even rows and columns:** the 15 unicorns are shown as 5 x 3 or 3 x 5. Only where three rows of tappable cards do not fit (phone in landscape in Safari) is a centered 8 + 7 allowed.
- **Gallery:** any number of unicorns works, `layoutGallery()` picks the columns with the largest cards and prefers full rows (16 with the queen: 4 x 4 or 8 x 2).
- **Use the space:** cards, pictures and text grow with the window. Nothing touches an edge, and gaps between elements are equal.
- **Whole window:** no bars or strips in another color, also not around the notch or the home indicator.

`npm run test:e2e` checks the centering, the grid and that everything fits.

## Things to watch out for

- **Look-alikes:** never pair a number with a letter that looks identical in the card fonts (0/O, 1/I). The question would have two right answers.
- **Pictures match the recordings:** the narration in `assets/audio/{en,de}/{n}.mp3` names the object. Changing an object needs new recordings and an update of `assets/audio/narration-scripts.md`.
- **Pictures are shown twice at once**, so their SVG must not contain ids or gradients.
- **Taps:** children tap fast and repeatedly. Every handler has to respect `this.busy`, which is set while something animates, including the fade-in of a new screen.
- **Timers on a screen** go through `later()`, so they stop when the screen changes.
- **Service worker:** add new files to `PRECACHE_URLS` and bump `CACHE_NAME` with every release. Otherwise installed apps keep the old version.
- **Saved progress** (`unicornRewards`, `preferredLanguage`, `lastNumbers` in localStorage) belongs to real children. Keep old saves readable.
- **Layout:** every screen has to fit without scrolling, including on phones in landscape, where Safari leaves only about 270px of height (`--vh` is the visible height). Size by viewport width and height (`min(..vw, ..vh)`); tap targets are at least 48px.
- **iOS PWA:** keep `apple-mobile-web-app-status-bar-style` on `black-translucent` and the `min-height: 100lvh` for `display-mode: standalone`. With `default`, all taps are shifted after opening the app in landscape and turning it; without the height there is a white strip at the bottom. Always test: open in portrait, open in landscape, and turn it both ways.
- **Tailwind stays on version 3:** version 4 needs Safari 16.4 / Chrome 111, which would lock out older tablets.

## Conventions

- Prettier formats on commit (single quotes, no semicolons).
- Commit messages follow Conventional Commits, without mentioning AI tools.
- Every UI text exists in both languages.
- Code, comments and docs are in English.
