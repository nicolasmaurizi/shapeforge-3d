# ShapeForge 3D

ShapeForge 3D is an interactive browser-based 3D object configurator. The current foundation includes a professional application shell and an interactive Three.js viewport with camera controls, lighting, dynamic geometry selection, reference grid, and optional axes.

## Technology stack

Next.js App Router, React, strict TypeScript, Material UI, Three.js, React Three Fiber, Drei, Zustand, React Hook Form, Zod, ESLint, and Prettier.

## Architecture

The project separates presentation from future domain behavior. Functional React components own rendering and interaction, while domain interfaces provide serializable contracts for scene data. Zustand currently holds only lightweight UI/application state. Three.js dependencies are installed and isolated from the server-rendered shell so a client-only viewport can be added without WebGL SSR issues.

## Structure

```text
src/
  app/                    Next.js routes, metadata, global styles
  components/layout/      Application shell and layout primitives
  domain/                 Serializable contracts, entities, and geometry factory
  features/configurator/  Configurator state, selector, inspector, and viewport modules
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
npm run format:check   # Prettier validation
npm run build          # Production build
npm run start          # Start production server
```

## Current viewport

The viewport renders one configurable blue object at a time. Box, sphere, cylinder, and cone geometries are created through a typed `GeometryFactory`, aligned to the ground plane, and shown with a perspective camera, orbit rotation, damping, zoom, pan, soft shadows, a ground grid, and toolbar actions for camera reset, grid visibility, and axes visibility. WebGL initialization has a user-friendly fallback.

## Planned phases

1. Add validated editable geometry/material configuration forms.
2. Add object selection and transformation state.
3. Add serialization, persistence, and export workflows.
4. Add tests, accessibility refinements, and performance instrumentation.

## Limitations

The current application contains one demonstration object only. Configuration controls, object selection, persistence, export, backend services, and authentication are intentionally out of scope for this phase.
