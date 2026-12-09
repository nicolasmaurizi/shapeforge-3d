# ShapeForge 3D

ShapeForge 3D is an interactive browser-based 3D object configurator. The current foundation includes a professional application shell, dynamic geometry selection, editable parametric dimensions, material customization, and an interactive Three.js viewport.

## Technology stack

Next.js App Router, React, strict TypeScript, Material UI, Three.js, React Three Fiber, Drei, Zustand, React Hook Form, Zod, ESLint, and Prettier.

## Architecture

ShapeForge 3D uses a pragmatic layered client architecture. The App Router provides the server-rendered shell and metadata, while the editor runs in client components. Zustand owns the serializable scene state; typed domain entities, validation, services, and factories enforce scene rules; and React Three Fiber projects that state into the WebGL viewport. Persistence and file export remain explicit boundaries around the scene document.

```mermaid
flowchart LR
  UI[React and MUI UI] --> Store[Zustand scene state]
  Store --> Domain[Typed domain services]
  Domain --> Viewport[React Three Fiber viewport]
  Store --> Persistence[(Versioned localStorage)]
  UI --> Files[Import and export commands]
  Files --> Domain
```

See the [detailed architecture documentation](docs/architecture.md) for responsibilities, data flows, design principles, testing boundaries, and tradeoffs.

## Future Backend Architecture

A MongoDB-backed API has been designed as a possible future extension for remote scene persistence. It is a proposal only; the current application uses validated versioned scene documents and localStorage, with no backend, authentication, or cloud synchronization implemented. See the [MongoDB backend proposal](docs/backend-mongodb-proposal.md).

## Structure

```text
src/
  app/                    Next.js routes, metadata, global styles
  components/layout/      Application shell and layout primitives
  domain/                 Serializable contracts, entities, validation services, and factories
  features/configurator/  Configurator state, dimensions/material/transform panels, inspector, and viewport
  lib/three/              Client-only procedural texture generation
  theme/                  MUI theme factory and client registry
  docs/                   Architecture and system design documentation
public/assets/             Future textures, models, and icons
```

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production and Vercel

The app is a client-side 3D editor with no backend or required environment variables. Deploy the repository to Vercel using the default Next.js settings, or validate locally with `npm run build` followed by `npm run start`. Browser storage is local to each user and browser profile; it is not a cloud backup. WebGL support is required for the viewport, while the rest of the editor remains available with the viewport fallback.

## Commands

```bash
npm run typecheck       # TypeScript validation
npm run lint            # ESLint
npm run test            # Vitest domain and store tests
npm run test:integration # React and persistence integration tests
npm run test:e2e        # Playwright browser smoke test
npm run format:check   # Prettier validation
npm run build          # Production build
npm run start          # Start production server
```

## Testing architecture

Vitest runs the fast domain and store suite in a Node environment. React and persistence integration tests use React Testing Library with jsdom and are kept in `*.integration.test.tsx` files so they do not run as part of the default unit suite. Playwright runs separately against a deterministic Next.js development server with a fresh Chromium context.

Install the Playwright browser once before running the smoke test:

```bash
npx playwright install chromium
```

The browser test requires a WebGL-capable Chromium environment. If WebGL is unavailable, the application fallback can still render, but the full viewport workflow should be validated on a local machine with GPU/WebGL support.

## Current viewport

The viewport renders a selectable collection of configurable objects. Box, sphere, cylinder, and cone geometries are created through a typed `GeometryFactory`, aligned to the ground plane, and shown with a perspective camera, orbit rotation, damping, zoom, pan, soft shadows, a ground grid, and toolbar actions for camera reset, grid visibility, axes visibility, translate/rotate/scale mode, and local/world space. The Scene objects panel supports adding, selecting, renaming, duplicating, deleting, and resetting objects. The Dimensions panel uses centralized metadata to drive synchronized sliders and numeric inputs, with domain validation for ranges, integer segments, and geometry-specific parameters. WebGL initialization has a user-friendly fallback.

The viewport handles WebGL context loss with a recovery message. Selection changes keep stable object keys and memoized object nodes so unrelated geometry and texture resources are not recreated.

## Transformations

The Transformations panel edits position, rotation, and scale numerically and provides a dedicated reset action. Domain rotations are stored in degrees using XYZ order and converted to radians only at the Three.js boundary. Position X/Z values are world offsets; position Y is a user-controlled offset from the object’s supported ground placement. The viewport uses a stable transform `Group` as the pivot, with the geometry/material mesh as its centered child; Drei `TransformControls` attaches directly to that group. OrbitControls are disabled during gizmo dragging and restored when the interaction ends. Translate, rotate, scale, and local/world controls are available in the viewport toolbar.

## Materials and textures

The Materials panel supports Matte, Metallic, Glossy, Glass, and Custom presets, hexadecimal color editing, metalness, roughness, opacity, transmission, wireframe rendering, and texture presets for None, Wood, Metal, and Stone. Material settings are serializable and validated by `MaterialService` before entering Zustand state. Glass uses `MeshPhysicalMaterial` with transmission, IOR, and thickness; other presets use `MeshStandardMaterial`.

Wood, metal, and stone textures are lightweight procedural `CanvasTexture` instances generated locally in `src/lib/three/createProceduralTexture.ts`. No external texture URLs or third-party image assets are used, so there are no external asset licensing obligations. Textures are color-managed as sRGB, repeated, and disposed when replaced.

## Scene selection

Scene objects are stored as serializable Zustand data with stable unique IDs. Only the selected object receives TransformControls and the selection outline; geometry, material, and transform panels edit that selected object. Clicking empty viewport space clears selection, while deleting the selected object chooses the next object, then the previous object, and finally leaves the scene empty when the last object is deleted. New objects use deterministic horizontal spacing and duplicates receive a small positional offset.

## Persistence and scene files

The editor restores the last valid scene from the namespaced `shapeforge3d.scene.v1` localStorage entry after client hydration. Saves are debounced and include objects, geometry parameters, materials, textures, transforms, and valid selection; an intentionally empty scene is preserved. Corrupt or unsupported saved data is rejected without replacing the current working scene.

The Scene files menu exports and imports the versioned JSON document, exports a clean PNG of the current camera view, and exports a binary GLB containing only user objects. PNG and GLB exports omit the grid, axes, TransformControls, and selection outline. Procedural CanvasTextures are embedded when supported by the GLTF exporter; editor-only camera and control state is not exported. Import validates the complete document and replaces the scene atomically after confirmation.

## Planned phases

1. Add object selection and multi-object scene state.
2. Add serialization, persistence, and export workflows.
3. Add broader accessibility and performance instrumentation.

## Limitations

Backend services, cloud storage, authentication, undo/redo, and arbitrary GLB/GLTF model import remain out of scope. LocalStorage is subject to browser quota and privacy-mode restrictions. Gizmo changes are committed to Zustand on drag completion rather than on every pointer-move event. jsdom does not emulate WebGL; the Playwright smoke test requires a Chromium environment with WebGL support.
