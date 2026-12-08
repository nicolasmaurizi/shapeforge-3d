# ShapeForge 3D

ShapeForge 3D is a frontend foundation for an interactive browser-based 3D object configurator. This phase establishes the application shell and extensible architecture; the 3D editor is intentionally not implemented yet.

## Technology stack

Next.js App Router, React, strict TypeScript, Material UI, Three.js, React Three Fiber, Drei, Zustand, React Hook Form, Zod, ESLint, and Prettier.

## Architecture

The project separates presentation from future domain behavior. Functional React components own rendering and interaction, while domain interfaces provide serializable contracts for scene data. Zustand currently holds only lightweight UI/application state. Three.js dependencies are installed and isolated from the server-rendered shell so a client-only viewport can be added without WebGL SSR issues.

## Structure

```text
src/
  app/                    Next.js routes, metadata, global styles
  components/layout/      Application shell and layout primitives
  domain/interfaces/      Serializable scene contracts
  features/configurator/  Configurator state and future feature modules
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

## Planned phases

1. Add a client-only React Three Fiber viewport and camera controls.
2. Add geometry/material strategies and object factories.
3. Add validated configuration forms and scene selection state.
4. Add serialization, persistence, and export workflows.
5. Add tests, accessibility refinements, and performance instrumentation.

## Limitations

The current application is a polished shell only. Theme switching is local to the shell and scene data is intentionally empty; no backend, authentication, persistence, or actual 3D objects are included.
