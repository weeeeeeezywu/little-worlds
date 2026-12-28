# Little Worlds

An interactive digital greeting-card prototype built with React, Vite, Three.js and React Three Fiber.

## Live preview

After GitHub Pages is enabled and the Actions deployment succeeds:
https://weeeeeeezywu.github.io/little-worlds/

## Local development

- Node.js 20 LTS recommended
- npm

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Interaction

- Drag to orbit around the floating island.
- Scroll or pinch to zoom.
- Tap the three glowing memory markers to open story cards.
- Edit the recipient name.
- Open the final letter.

This is a front-end visual prototype. It does not yet upload photos, store private greeting cards, process payments, or send messages. Replace the primitive scene assets with polished GLB models before production.

Every push to `main` automatically rebuilds and deploys the preview through GitHub Actions.
