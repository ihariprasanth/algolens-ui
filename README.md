# AlgoLens UI

**Live Demo:** https://algolens-ui.vercel.app

An interactive **React + Vite** algorithm visualizer covering **sorting step replay** (`Bubble`, `Insertion`, `Merge`, `Quick`) and **grid pathfinding** (`BFS`, `DFS`, `Dijkstra`, `A*`) with deterministic **Vitest** unit tests, styled with a **Swiss Editorial Paper Lab** light theme.

## Problem

Textbook pseudocode hides intermediate swaps, pivot partitions, and search frontiers. AlgoLens captures every algorithm state as an immutable frame so learners can step backward, step forward, toggle walls, and verify shortest-path guarantees hands-on.

## Architecture

```mermaid
flowchart LR
    UI["React UI (App.jsx)"] --> Sort["sorting.js<br/>Pure step-frame generator"]
    UI --> Path["pathfinding.js<br/>BFS / DFS / Dijkstra / A*"]
    Sort --> Playback["Playback Controls<br/>Play · Pause · Back · Next · Speed"]
    Path --> Grid["Interactive Accessible Grid<br/>Wall Toggles & Metrics"]
```

## Setup & Tests

```bash
npm install
npm test
npm run dev
npm run build
```

## Deployment

Static Vite bundle with `base: './'` — deploy directly on **Vercel** or **GitHub Pages** with zero backend requirements.

## License

MIT License — see [LICENSE](LICENSE).
