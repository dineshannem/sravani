# Secret Santa Gift Reveal

An interactive, cinematic Secret Santa gift reveal experience crafted with React, TypeScript, Tailwind CSS, Three.js, Framer Motion, GSAP, Canvas 2D particles, and procedural Web Audio API sound design.

## Features

- **Cinematic Intro**: Multi-depth snowfall, sequential glowing Christmas string lights, animated Christmas tree silhouette, typewriter headline, and radial golden transition.
- **Interactive 3D Gift Box**: Composite Three.js PBR gift box (`MeshPhysicalMaterial` velvet and brushed-gold satin ribbons, 3D `TubeGeometry` bow, `RoomEnvironment` reflections) that floats, tilts with pointer movement, shakes with anticipation, unties its bow, lifts its hinged lid, and emits a volumetric golden light burst.
- **15 Secret Santa Messages**: Animated Christmas dispatch card with golden typography, sweeping shimmer border, keyboard navigation (`ArrowLeft`/`ArrowRight`), and progress indicator (`1 / 15`).
- **Mystery Clue Dossier**: Interactive Secret Santa guess modal with suspenseful clue reveals that preserve sender anonymity.
- **Grand Finale Celebration**: Multi-stage fireworks, golden confetti, twinkling stars, glowing Christmas tree centerpiece, synthesized festive music-box ambience toggle, and replay flow.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build

```bash
npm run build
npm run preview
```
