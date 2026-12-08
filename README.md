# ShapeForge 3D

ShapeForge 3D is an interactive browser-based 3D object configurator. The current foundation includes a professional application shell, dynamic geometry selection, editable parametric dimensions, and an interactive Three.js viewport.

## Technology stack

Next.js App Router, React, strict TypeScript, Material UI, Three.js, React Three Fiber, Drei, Zustand, React Hook Form, Zod, ESLint, and Prettier.

## Architecture

The project separates presentation from future domain behavior. Functional React components own rendering and interaction, while domain interfaces provide serializable contracts for scene data. Zustand currently holds only lightweight UI/application state. Three.js dependencies are installed and isolated from the server-rendered shell so a client-only viewport can be added without WebGL SSR issues.

## Structure

```text
src/
  app/                    Next.js routes, metadata, global styles
  components/layout/      Application shell and layout primitives
  domain/                 Serializable contracts, entities, validation services, and factory
  features/configurator/  Configurator state, dimensions panel, inspector, and viewport
  theme/                  MUI theme factory and client registry
public/assets/             Future textures, models, and icons
```

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Commands

```bash
npm run typecheck       # TypeScript validation
npm run lint            # ESLint
npm run test            # Vitest domain and store tests
npm run format:check   # Prettier validation
npm run build          # Production build
npm run start          # Start production server
```

## Current viewport

The viewport renders one configurable blue object at a time. Box, sphere, cylinder, and cone geometries are created through a typed `GeometryFactory`, aligned to the ground plane, and shown with a perspective camera, orbit rotation, damping, zoom, pan, soft shadows, a ground grid, and toolbar actions for camera reset, grid visibility, and axes visibility. The Dimensions panel uses centralized metadata to drive synchronized sliders and numeric inputs, with domain validation for ranges, integer segments, and geometry-specific parameters. WebGL initialization has a user-friendly fallback.

## Planned phases

1. Add material configuration forms.
2. Add object selection and transformation state.
3. Add serialization, persistence, and export workflows.
4. Add broader accessibility and performance instrumentation.

## Limitations

The current application supports one scene object with editable geometry dimensions. Material editing, object selection, transformations, persistence, export, backend services, and authentication are intentionally out of scope for this phase.
