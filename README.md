# Yash Vardhan Singh: portfolio

A 3D portfolio merged from the red, graph, avatar and 3d-avatar versions. Crimson is the default theme (Lime, Violet and Gold are in the top bar).

- **Home**: the holographic avatar (`src/lib/avatar.js`). Scrolling circles the camera, then it fades into the 3D world.
- **Sections**: the red-style world (`src/lib/room.js`). One fixed canvas; the camera flies to a new 3D scene for each section while the text panel alternates left and right. `stop` and `side` on each `<Section>` pick the scene and the side.
- **Shortest path**: the 3D graph (`src/variants/graph.js`), pinned while you scroll. Nodes come from `journey` in `src/data/portfolio.js`.
- **Music**: `src/data/playlist.js`. It starts with English motivation, then a mix. The list button in the player picks any song. A song fails over to the next one if YouTube blocks embedding.
- **Content**: `src/data/portfolio.js`.

Run: `npm install`, then `npm run dev`.
