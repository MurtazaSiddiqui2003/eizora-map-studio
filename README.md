# Eizora Map Studio

**Build worlds. Shape places. Explore freely.**

Eizora Map Studio is a browser-based 3D sandbox and game-world builder.

## Current milestone — 0.1

- Interactive 3D viewport with orbit, pan and zoom
- Primitive object creation: cubes, spheres and cylinders
- Scene hierarchy and object selection
- Transform gizmos: move, rotate and scale
- Object naming and color editing
- Local project save and JSON export

## Stack

- Next.js + TypeScript
- React Three Fiber + Three.js
- Drei
- Browser localStorage (initial prototype)

## Run locally

```bash
npm install
npm run dev
```

## Roadmap

1. Stable scene editing and project persistence
2. Undo/redo and numeric transform inspector
3. Terrain sculpting
4. GLB/GLTF import and export
5. Environment assets and game-engine workflows

The product is being developed around practical, testable world-building workflows rather than a static dashboard.