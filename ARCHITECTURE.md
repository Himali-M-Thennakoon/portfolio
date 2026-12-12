# Architecture

The application separates portfolio content, navigation state, immersive rendering and accessible professional presentation.

## Main layers

1. `src/data` provides typed, centralised professional content.
2. `src/store` owns mode, zone and settings state.
3. `src/components/three` renders the procedural arena and volleyball animation.
4. `src/components/interface` provides the HUD, panels and Professional View.
5. `src/app` supplies Next.js metadata and routes.

The immersive and professional experiences consume the same profile and section data.
