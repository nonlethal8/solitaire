# Solitaire

Klondike solitaire, web-based gebouwd met React, TypeScript en Vite. Speelt in de browser op iPad, iPhone en pc.

**Spelen:** https://nonlethal8.github.io/solitaire/

## Besturing

- Tap/klik een kaart om hem te selecteren, tap/klik het doel om te verplaatsen
- De stock anklikken trekt een kaart; bij een lege stock draait ↻ de waste terug in de stock
- Doel: alle vier de foundations opbouwen van A tot K, één per suit

## Development

```bash
npm install
npm run dev     # development server
npm test        # unit tests (Vitest)
npm run build   # typecheck + production build
```

## Structuur

- `src/game/` — spelmodel (deck, state, interactielogica), pure functies en unit-getest
- `src/App.tsx`, `src/CardView.tsx` — de UI

## Deployment

GitHub Pages via `.github/workflows/deploy.yml`: bij elke push naar `main` draaien de tests en de build, daarna wordt `dist/` gedeployd.
