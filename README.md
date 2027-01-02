# micheal-lanham.com

Micheal Lanham’s personal website features books, interactive research on learning agents, games, a filmmaking course, architecture reviews and training workshops.

Live at https://micheal-lanham.com/ on GitHub Pages.

## Stack and structure

Vite 7, React 19, TypeScript, Tailwind 3, React Router and Three.js. The homepage introduces Micheal and four ideas behind his work on learning agents. Books, courses, demos, research and services share the homepage palette in `src/helix.css`, `src/collections.css` and `src/research.css`. Standalone games keep the original paper, ink and brass palette.

`scripts/prerender.mjs` uses `src/entry-server.tsx` to generate HTML for every content route, plus a 404 page, sitemap, and robots.txt. The browser hydrates the same route tree. Keep `PAGE_PATHS` in `src/lib/metadata.ts` aligned with the data and router when adding page types.

## Ideas in 3D

- Edit the explanations, labels and related resources for instinctual learning, agent harnesses, metacognition and Directed Intelligent Evolution in `src/data/ideas.ts`. Each idea has its own URL fragment and two views.
- The opening illustration is `public/helix/nautilus.webp`. The diagrams use procedural Three.js models in `src/components/helix/models.ts`. The renderer loads as the selected diagram comes into view. Drag or use the rotation buttons to turn it. Each comparison changes the model, caption and callouts. Reduced motion switches views immediately.
- Book models in `src/components/helix/bookModel.ts` use the existing cover files. Their spines, reading guides and provisional title cards come from the book metadata. A title with no official artwork uses a typographic cover marked in development.
- Demo and filmmaking comparisons are defined in `src/data/diagrams.ts`. The diagrams in `lessonModels.ts` share the studio and controls with the homepage. The film camera uses two framings of the same still from The Traveler.
- After changing the models or camera, run `npm run ideas` with local Chrome and WebGL 2 to regenerate the 18 WebP stills and their label positions in `src/data/idea-pins.json`. Browsers without WebGL can still compare both views. The prerendered pages keep the library, games and course content available without JavaScript. See `tests/collections.spec.ts` for the collection checks.

## Site guide and research

`src/lib/helix.ts` uses the current page, selected diagram, previous answer and catalogue to find an answer. The course lookup calls the same release checks used on the syllabus. A direct question about a known title or lesson can go straight to the source. For other questions, the guide ranks examples with a small English embedding model and word overlap. Close matches prompt a choice. A low score can leave a question unanswered. The text of each answer comes from the site's written material.

Opening the guide or visiting `/research/` loads the 4.1 MB model from this site. If loading fails, word matching and direct lookups remain available. The browser sends no question or feedback to a server. An explicit correction stores a normalized question and its topic in this tab's memory, up to 30 entries. Reloading or choosing **Forget choices** clears them. The research experiments and the sample architecture review use isolated choices.

- Edit starting examples in `src/data/guideTopics.ts` and answer text in `src/lib/helix.ts`. The 3D diagram in `src/components/helix/routeModel.ts` draws the two best matches or a single direct path. The scores measure similarity.
- Edit candidate examples and selection questions in `src/data/guideCases.ts`. Keep evaluation questions separate. The selection procedure in `src/lib/guide/selection.ts` adds one example per generation when it fixes a miss without losing a previously correct topic. The browser experiment reruns the same procedure locally.
- Run `npm run guide:train` to regenerate `src/data/guidePolicy.json` for review. This updates the examples used in subsequent builds. Model weights stay fixed. The report compares the starting examples with the selected examples on a separate set of questions. It measures topic selection before the catalogue lookups. Use fresh questions for independent evaluation after tuning.
- `npm run guide:check` reproduces the report and checks for duplicate questions, unexpected model bytes and losses of previously correct held-out topics. It runs as part of `npm test`. Browser checks for the answers and diagrams live in `tests/helix.spec.ts` and `tests/research.spec.ts`.
- The repository includes the quantized [Potion Base 4M](https://huggingface.co/minishlab/potion-base-4M) model under its MIT licence in `public/guide/`. To rebuild that file, run `node scripts/pack-guide-model.mjs`. The script fetches the pinned upstream weights and vocabulary, verifies both hashes and packs each row with its own scale. Normal builds use the checked-in file.

## Editing content

- **Book bibliography:** `src/components/books/booksData.ts`. Verify titles, dates, ISBNs, and destinations against publisher listings before editing.
- **Book discovery, audiences, early access, covers:** `src/data/books.ts`.
- **Services and inquiry prompts:** `src/data/services.ts`. Scope and schedule are agreed per engagement; do not add unconfirmed promises.
- **Demos:** `src/data/demos.ts`, including `UNITY_GUIDES` (How to play and a text description for the Unity games, repeated in each game's `index.html`; a test keeps the two identical). Original standalone game URLs are preserved under `public/demos/`.
- **Courses and lesson downloads:** `src/data/courses.ts` holds the modules, lessons and release dates; `src/data/course-downloads.json` (filmmaking) and `src/data/agents-course-links.json` (agents) map each lesson to its folder on GitHub (`files`), its public folder on Google Drive, which holds the video to download (`drive`), and its video on YouTube. Link to a lesson’s own Drive folder, never to the folder above it, which also holds lessons that aren’t out yet. A lesson's links appear only once its release time (16:00 UTC on its release day) has passed at build time (`__BUILD_TIME__` in `vite.config.ts`), so the prerendered HTML and hydration agree (a course with `filesEarly` opens its files sooner); `deploy.yml` rebuilds the site daily at 16:10 UTC to publish each morning's links. The course's playlist and trailer links in `courses.ts` switch on the same way (`liveFrom`), from the trailer's release time. The course art lives in `public/courses/`.
- **AI films, music videos and short series** appear at `/films/` and on the homepage. Link straight to `/films/#music-videos` or to an individual title such as `/films/#riding`. The Rolling preview uses the illustrated storyboard and the original Rolling instrumental. Keep the private review mix out of the published media. Edit `src/data/films.ts` to update the introductions, runtimes and featured selections. Set a clip’s optional `watchUrl` to its full YouTube video or public viewer link to add a link to the full episode or music video. The files in `public/films/` are WebP stills, short MP4 previews and matching English WebVTT captions. Keep full masters, private folders and review cuts outside the site. Share a spotlight with `/films/?feature=tea` or open the episodes with `/films/#alice-chase`. Run `tests/films.spec.ts` to check navigation, on-demand playback and captions.
- **Filmmaking lessons** use `src/data/filmmaking.ts` for the seven films, chapter times in lesson 0.2 and module links. Keep `src/data/filmExercises.ts` keyed by syllabus number. Share a lesson with a link such as `/courses/learn-ai-filmmaking/#lesson-1.1`. The player loads YouTube when the visitor presses Play. Marking a lesson complete stores its number in that browser, with an in-memory fallback if storage is unavailable. Check these flows with `tests/courses.spec.ts`.
- **Lesson pages:** a released filmmaking lesson can have a page of its own, such as `/courses/learn-ai-filmmaking/character-sheet/`, with the player, the steps, the prompts, notes and the full transcript. `src/data/lesson-pages.json` holds each page’s address, titles and description, keyed by syllabus number. `src/data/lesson-text/<number>.json` holds the long text, which loads only on that page. The transcript is the lesson’s captions from its GitHub folder, cut at the chapters in its YouTube description. A page, its sitemap entry and the links to it appear once the lesson’s video is out. Google lists a video only if it can load it without a click, so a lesson page contacts YouTube as soon as it opens; the course page waits for Play. Check them with `tests/lesson-page.spec.ts`.
- **Biography and homepage copy:** `src/sections/`.
- **Email address:** `src/data/contact.ts`.
- **Page metadata:** `src/lib/metadata.ts`; default social tags and font preloads: `index.html`.
- **Fonts:** self-hosted subsets in `public/fonts/` (with their OFL licences), declared in `src/index.css` for the site and `public/fonts/fonts.css` for the demo pages. `scripts/subset-fonts.py` rebuilds them; it is needed only to change the character set or weights.
- **Image sources:** `public/asset-sources.txt` documents the publisher-sourced author photograph and book covers, and the AI-generated course art. After adding or replacing a cover in `public/books/`, course art in `public/courses/`, or the portrait, run `npm run images` to rebuild the responsive WebP files in `public/img/` and `src/data/images.json`; `npm test` fails until you do.
- **Icons:** after changing `public/logo.svg`, run `npm run icons` to rebuild `apple-touch-icon.png` and `favicon.ico`.
- **Social cards:** after changing a book, a demo, the portrait or the logo, run `npm run social` (needs Chrome) to rebuild `public/social/` and `src/data/social.json`; `npm test` fails until you do.

## Run and verify

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview -- --port 4173
```

Browser tests use installed Google Chrome locally. Against a running production preview, set `SITE_URL=http://127.0.0.1:4173` and `STATIC_CHECK=1`, then run `npm run test:browser`. Without these variables, tests target the development server on port 3000 and skip the static HTML check. CI installs Chromium and starts its own production preview.

Tests cover narrow layouts, keyboard focus, book filters, direct shared links and `index.html` aliases, hydration after the year changes, the 404 metadata, service inquiries, demo loading/recovery (including the Unity phone notice, standalone errors and the embed at 1,024 px), all three concept games, scene by scene, reduced motion, automated accessibility (WCAG tags plus heading order and label-in-name), self-hosted fonts with no third-party requests, and HTML without JavaScript. `npm test` checks that the responsive images, the social cards, the palette and the guide report are current.

## Publish

Push to `main`. `.github/workflows/deploy.yml` installs dependencies, lints, runs `npm test`, builds all static pages, runs browser checks, and publishes `dist/` to GitHub Pages. Verify the workflow succeeds and inspect the live site after deployment.

Do not hand-edit `dist/`. GitHub Pages serves the generated `index.html` files at nested routes and the generated `404.html` for missing pages. The original game folders, CNAME, and social assets are copied from `public/`.

## Demos

The Selection Engine (a companion to *Self-Improving Agents*), The Instinct Engine and The Difference Engine (companions to *The Instinctual Learning Agent Harness*) are native browser games. The retired Proof Gate and Helix Garden addresses redirect to The Selection Engine. The Perceptron, Multilayer Perceptron, and Autoencoder games are the original Unity WebGL teaching builds. They share one copy of the Unity 2019.3 engine in `public/demos/unity-2019.3/`, where `unity-player.js` starts each game with a status line, in-page errors with Try again, and a desktop-required notice on phones (skipped with `?device=any`). Desktop visitors may also choose an embedded player.

## History and licence

The first version (August 2026) was a single handwritten `index.html`, retained in git history at `7bb898d`. The repository uses GPL-3.0. Publisher names and book cover artwork remain the property of their respective owners.
