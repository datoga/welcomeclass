# WelcomeClass

**Live demo:** https://welcomeclass.vercel.app
**Repository:** https://github.com/datoga/welcomeclass

Help newly arrived Russian-speaking students follow a class in Spain while they are still learning Spanish.

## The problem

A new student arrives mid-term. The teacher speaks Spanish, the board is in Spanish, the worksheet is in Spanish, and the student speaks Russian. They can follow almost nothing on day one, and the teacher has no time to translate everything twice.

## The solution

WelcomeClass has three parts: a home page at `/` that presents the project with a one-tap demo, the app itself at `/app`, which opens straight into the class, with no accounts, and a dedicated teacher portal at `/teach`.

- **Class:** live translated captions from the teacher through a Whisperr broadcast room. The teacher speaks Spanish; students read in Russian.
- **Speak:** short spoken exchanges. A large microphone button, speech recognition, text-to-speech, and a classroom phrasebook (Russian to Spanish and Spanish to Russian).
- **Read:** point the camera at a book page, worksheet, or board note. On-device OCR reads the page and translates it, with translated blocks shown over the photo when their position is known.

Routes: `/` is the home page (project, demo, teacher setup summary, with links to both the student app and the teacher area). `/app` is the student app (Class), with `/app/speak`, `/app/read`, and `/app/about` under it. `/teach` is the dedicated teacher portal, with its own shell: room and class management, a large student QR with a board view, the session timer and restart checklist, quick fixes, and a link to the full guide. The old paths `/teacher` and `/app/teacher` redirect to `/teach`; `/speak`, `/read`, and `/about` redirect to their `/app` equivalents, and old `/?room=...` links redirect to `/app?room=...`.

The interface is in English or Spanish (EN/ES switcher, saved in the browser), and Russian appears only as student-facing translation content.

## Screenshots

Screenshots coming soon. The three screens are Class, Speak, and Read, with Teacher setup as a secondary page.

- `docs/screenshots/class.png` (placeholder)
- `docs/screenshots/speak.png` (placeholder)
- `docs/screenshots/read.png` (placeholder)

## Try the demo (no setup)

Open the home page and the demo is right there: a realistic lesson playing
with Spanish captions and the Russian translation underneath, tap-a-phrase
Speak demo, and a sample Read page, all clearly labelled Demo. Open `/app`
and it starts in Class with the same demo running until a live room is
connected. No Whisperr room, camera, or microphone needed.

- **Class:** tap Play / Next on the demo caption stream.
- **Speak:** tap a demo phrase to hear and see it translated instantly.
- **Read:** tap "Demo page" — a sample Spanish page is read by OCR and
  translated in one tap.

The demo never pretends to be live: demo content is labelled Demo, a live
class is labelled Live.

## How it works

1. The teacher starts a Whisperr broadcast: source language Spanish, target language Russian, Share Link on.
2. The teacher pastes the room link into **Teacher setup**. A student QR code is generated.
3. Students scan the teacher's QR code with the camera in the app (Class → Scan QR), or open the app link with `/app?room=<encoded-whisperr-room-url>`, and land on the Class screen with the live room connected. A student can save several named teachers (for example "Ana — Maths" and "Carlos — Science") and switch between them with one tap; teachers are stored only in that browser's localStorage, with no accounts and nothing sent to a server.
4. Students follow the captions, use Speak for quick questions, and Read for pages and worksheets.

Translation works in layers: the built-in phrasebook and dictionary first, an optional translation provider through the Hono API second, and a clear "No offline translation for this phrase yet" message when neither can help. The app is fully usable with the phrasebook alone.

## Teacher setup

The teacher portal lives at `/teach`, separate from the student app:
three steps (paste the room link, show the student QR code, restart the
broadcast when the free session stops ~2 min), a large QR with a
"Show on board" view, the session timer and restart checklist, saved
classes/teachers, and quick fixes. Two flavours — teacher phone, or PC
plus microphone — plus the full restart checklist and troubleshooting
live in the full guide: [`docs/teacher-guide.md`](docs/teacher-guide.md).
The portal shares the same browser-only teacher/room data as the
student app, so a room saved in one shows in the other.

Students can also scan a teacher's QR code from the Class screen
("Scan QR") and save several named teachers on the device, switching
between them with one tap. Teachers are stored only in the browser's
localStorage; there are no accounts and nothing is sent to a server.

## Whisperr free limit and restart flow

Whisperr free web sessions can stop after about 2 minutes. This is a limit of the free plan, not of this app, and WelcomeClass does not promise a full free lesson.

- Start the session timer on the Class screen when the teacher begins speaking. It warns at 2 minutes.
- When captions stop: stop the recording in Whisperr and start a new broadcast.
- Copy the new room link if it changed (on the web app the link usually stays the same) and paste it into Teacher setup.
- Tell students to refresh the Class screen if their captions freeze.
- On phones, each broadcast can get a new room link, so re-paste it every time.

Students can choose their own reading language inside the Whisperr room when available; in this setup the default target is Russian.

## Tech stack and installed versions

| Piece | Version |
| --- | --- |
| Node.js | 26.2.0 (`.nvmrc` contains `26`, `engines.node` is `>=26 <27`) |
| pnpm (Corepack) | 12.30.1 |
| Solid | 2.0.5 (`solid-js`, `@solidjs/web`) |
| Solid Router | 2.0.1 |
| Vite | 8.4.4 |
| @solidjs/vite-plugin (start mode) | 3.0.1 |
| Hono | 5.0.3 |
| Tailwind CSS | 4.3.5 |
| TypeScript | 7.1.2 |
| Tesseract.js (browser OCR) | 7.0.0 |
| qrcode | 1.5.4 |
| jsQR (camera QR scanning, lazy-loaded) | 1.4.0 |
| Vitest | 5.1.2 |

Versions were verified against npm at install time and are pinned in `package.json`. The lockfile (`pnpm-lock.yaml`) is committed.

Icons are inline SVG (lucide-solid 1.94.0 only supports Solid 1, so it is not compatible with Solid 2).

## Local development

```bash
pnpm install
pnpm dev        # frontend + Hono API on one command (http://localhost:5173)
pnpm typecheck
pnpm test
pnpm build
```

`pnpm dev` serves the Solid app with Vite and mounts the Hono API under `/api` in development. In production the same Hono app runs as a Vercel Function (`api/index.ts`).

### API

- `GET /api/health` returns `{ ok, app, version, timestamp }`.
- `GET /api/config` returns public feature flags, including whether a translation provider is configured. It never returns secrets.
- `POST /api/translate` accepts `{ text, sourceLanguage, targetLanguage }` and returns `{ translation, provider, confidence, fallbackReason }`. Unknown phrases without a provider return a clear fallback reason instead of a fake translation.

## Environment variables

All optional. The app works with no secrets.

| Variable | Purpose |
| --- | --- |
| `TRANSLATION_PROVIDER_URL` | Optional translation provider endpoint (POST, JSON in, `{ translation }` out). |
| `TRANSLATION_PROVIDER_KEY` | Optional provider API key. Never exposed to the browser. |
| `TRANSLATION_PROVIDER_NAME` | Display name for the provider in API responses. |

See `.env.example`.

## Deployment notes (Vercel)

- Build command: `./node_modules/.bin/vite build` (the same as `pnpm build`). Output directory: `dist/client` (Solid 2 start mode, client build).
- Install command: `npx -y pnpm@12.30.1 install`. The Vercel build image ships an old system pnpm (6.x) that rejects the `engines.pnpm >=9` field, so the install fetches pnpm 12.30.1 explicitly; `package.json` pins every dependency exactly, so the install is still deterministic without the lockfile in the deployment payload.
- The Hono API is deployed as Vercel Functions, one explicit file per endpoint (`api/health.ts`, `api/config.ts`, `api/translate.ts`, plus `api/index.ts` for `/api` itself). Each file calls the shared Hono app through `src/server/vercel.ts`, a small Node-style `(req, res)` handler that builds a web Request itself. Two details matter on Vercel and were learned from failed deployments: imports between the API files use explicit `.js` extensions (for example `../src/server/vercel.js` for `vercel.ts`), because Vercel runs the functions as plain Node ESM on Node 26 and extensionless relative imports fail there with `ERR_MODULE_NOT_FOUND`; and a dynamic `api/[...path].ts` catch-all did not register from an inline file deployment, so endpoints are explicit files. `vercel.json` falls back to `/index.html` for the SPA routes.
- Node 26 is requested via `engines.node` (`>=26 <27`) and `.nvmrc`.
- No environment variables are required for a working deployment.

## Privacy notes for minors

- No accounts. Students open a link or scan a QR code.
- Saved teachers (name + room link) live only in the browser's localStorage on that device. They are never sent to a server, and deleting them in the app removes them.
- No analytics by default.
- This app does not store audio or photos. Speech recognition and OCR run in the browser; captured photos stay on the device and are never uploaded by this app.
- The Whisperr room itself is run by the teacher's Whisperr account and is subject to Whisperr's own terms and privacy policy. The school should review them.
- Any optional translation provider must be reviewed by the school before it is enabled, because it would receive text the teacher or student sends for translation.

## Roadmap

- Real translation provider (pluggable through the existing `/api/translate` endpoint).
- Better OCR overlay: word-level positions and tap-to-hear for each block.
- Glossary per subject (maths, science, history).
- Catalan as an additional source language option.
- More student languages beyond Russian.

## Architecture decision

**Why Solid + Vite + Hono:** Solid 2's start mode in `@solidjs/vite-plugin` is the maintained path for Solid apps: the plugin owns entries, dev serving, and the build, with no separate framework to learn. Vite gives a fast dev loop and a static client build. Hono is a small, dependency-light API layer that runs unchanged in Vite dev (as middleware) and on Vercel (as a Function). The whole stack deploys as static files plus one function, with no server to maintain.

**Why not Next.js:** this is a small client-first classroom tool, not a content site. Next.js would add a full framework, server rendering, and routing conventions for a problem that is a static SPA plus three small API endpoints.

**Why not SolidStart:** SolidStart is the old path. There is no SolidStart for Solid 2; its replacement is start mode in `@solidjs/vite-plugin` (`solid({ start: true })`), which this app uses.

**Why not TanStack Start or Nitro:** no hard blocker was hit, so no migration was made. If one appears, it will be documented here.

## License

MIT. See `LICENSE`.
