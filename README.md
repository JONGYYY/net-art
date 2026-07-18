# prove you're real

A net art piece disguised as an endless human-verification gate.

It opens as a routine "are you a robot?" security check, then slowly mutates —
from mundane CAPTCHA tasks into subjective, intimate, absurd, and finally
existential ones. The system keeps demanding more proof of your humanity, then
admits it was never able to recognize it. The piece questions why being online
so often means *performing* humanity for a system that does not actually know us.

## Experience flow

The whole piece is a single data-driven sequence (`src/data/steps.ts`) across
seven stages:

0. **Arrival** — fake "checking your browser" loader + "I'm not a robot" checkbox
1. **The familiar** — real CAPTCHA tasks (traffic lights, crosswalks, distorted text)
2. **The uncanny turn** — "select images that contain a human", "that feel warm", "where someone looks lonely"
3. **Personal interrogation** — how human do you feel, when did you last cry, the last thing you lied about
4. **Absurd / impossible** — images that remind you of home, the one that makes you saddest, an audio "heartbeat" CAPTCHA, "click the dot the moment you feel something"
5. **The system doubts you** — escalating failures, UI glitches, "describe a memory only you would have", rapid confessions
6. **Revelation** — it gives up, reflects your data back at you, and offers to make you *verify again*

A **restart** control is available at all times, plus an ironic "Verify again"
button on the finale.

## Tech

- [Vite](https://vitejs.dev/) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Framer Motion](https://www.framer.com/motion/) for transitions and emotional beats
- Web Audio API for the synthesized heartbeat/breath (no audio files)
- Images are bundled locally under `public/img/` and served from the app's own
  origin, so they always load instantly, work offline, and match their labels.
  A generated gradient fallback covers any missing file.

## Images

Every grid image is listed in `src/data/images.manifest.json` (id → keyword).
The photos are downloaded once into `public/img/<id>.jpg` and committed to the
repo, so the app never depends on a third-party image host at runtime.

To re-fetch or refresh them (real Creative Commons photos via the Openverse
API, with a `picsum.photos` fallback):

```bash
npm run fetch-images          # fills in any missing images
npm run fetch-images -- --force   # re-download everything
```

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

## Build

```bash
npm run build    # type-checks + bundles to dist/
npm run preview  # preview the production build
```

## Project structure

```
src/
  App.tsx                  # the step engine + mood/background driver
  experience.tsx           # global metrics, recorded answers, glitch level
  types.ts                 # the discriminated-union Step model
  data/
    steps.ts               # the entire authored experience
    images.ts              # remote image sourcing + fallback
    audio.ts               # Web Audio heartbeat / breath
  components/
    ui.tsx                 # widget chrome, distorted text, buttons, tiles
    screens/               # one component per step type
```

Adding or reordering steps is just editing the `steps` array — no new plumbing
required.
