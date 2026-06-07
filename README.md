# Multicam Studio Planner

A local-first React and Konva app for creating printable top-down multi-camera studio plans.

The first prototype focuses on cameras, simple subject markers, and export/print workflows. Users can place and rotate numbered cameras, aim them toward hosts or guests, edit camera details, and export the finished plan as a PNG or browser print/PDF layout.

## Features

- Add, drag, select, delete, and duplicate cameras.
- Rotate cameras with an on-canvas handle.
- Show camera number badges and translucent direction cones.
- Add and drag subject markers for hosts or guests.
- Edit camera metadata: number, label, shot type, input/server, lens/objective, and notes.
- Persist the current plan in browser localStorage.
- Export the visual plan as PNG.
- Print or save a clean PDF layout with a camera list.

## Tech Stack

- React
- TypeScript
- Vite
- Konva / react-konva
- lucide-react

## Local Development

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, usually `http://localhost:5173/`.

## Build

```bash
npm run build
```

## License

MIT
