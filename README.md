# Looping Dice (Web)

A web + PWA rewrite of [LoopingDice](https://github.com/JoshMermel/LoopingDice), a toroidal grid puzzle game with 500+ handcrafted levels across 11 mechanics and an endless Infinity level generator.

## Features

- **500+ handcrafted levels** across Classic, Heavy, Mirror, Hybrid, Grandmaster, and Experimental packs bundled offline into the static build
- **All game mechanics**: Basic, Wide, Gear, Carousel, Lightning, Bandaged, Dynamic Blocking, Static Cells, Arrows, Enabler, Heavy, Mirror, and Hybrid levels
- **Infinity Mode**: Custom Level Builder, "I'm feeling lucky", and Recent Levels history
- **Touch + Desktop controls**: Unified Pointer Events with cell-scaled swipe thresholds, live drag preview, and keyboard shortcuts (`Ctrl/Cmd+Z` undo, `Ctrl/Cmd+Shift+Z` redo, `R` reset)
- **Responsive Portrait & Landscape layouts** + **Light / Dark theme**
- **Shareable hash URLs** (`#/level/<id>`, `#/infinity/play/<params>`)
- **Installable PWA** with offline caching via `vite-plugin-pwa`
- **Local persistence** via `localStorage` (stars, personal bests, in-progress board saves, expanded packs)

## Development

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit tests
npm run build    # Type-check + production PWA build into dist/
npm run preview  # Preview production build locally
```

## Deploying to GitHub Pages

Push this repository to `JoshMermel/looping-dice`, then in **Settings → Pages** set **Source** to **GitHub Actions**. Every push to `main` runs the test suite, builds with `BASE_PATH=/looping-dice/`, and deploys automatically to `https://joshmermelstein.com/looping-dice/`.

## License

GPL v3.0 — see [LICENSE](./LICENSE).
