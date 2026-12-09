# ShapeForge 3D Architecture

## A. Overview

ShapeForge 3D is a browser-based 3D editor built as a Next.js App Router application. Its architecture is intentionally pragmatic: server-rendered application chrome and metadata surround a client-side editor, while the scene model remains serializable and independent from React and Three.js.

The main boundaries are:

- **Application shell:** `src/app`, layout components, MUI theme providers, and editor composition.
- **Application state:** the Zustand configurator store in `src/features/configurator/store`.
- **Domain model:** typed scene, geometry, material, and transform entities in `src/domain/entities`.
- **Domain behavior:** validation, geometry/material creation, transforms, persistence, and serialization in `src/domain/services` and `src/domain/factories`.
- **Rendering adapter:** React Three Fiber and Three.js components in `src/features/configurator/components/viewport`, with browser-only helpers in `src/lib/three`.
- **External boundaries:** versioned localStorage persistence and JSON, PNG, and GLB export workflows.

The App Router layout remains compatible with SSR. The editor and WebGL viewport are client components, and browser-only work is deferred to client lifecycle boundaries. `AppRouterCacheProvider` handles MUI/Emotion style integration for the App Router.

## B. High-level architecture

```mermaid
flowchart LR
  Next[Next.js App Router]
  UI[React and MUI editor UI]
  State[Zustand configurator store]
  Domain[Domain entities and services]
  Factories[Geometry and material factories]
  Viewport[React Three Fiber and Three.js viewport]
  Persistence[Versioned scene persistence]
  Export[Import and export infrastructure]

  Next --> UI
  UI --> State
  State --> Domain
  Domain --> Factories
  State --> Viewport
  State --> Persistence
  UI --> Export
  Export --> Domain
  Export --> Viewport
  Viewport --> Factories
```

The store is the source of truth for the editable scene. The Three.js object graph is a rendering projection, not a second domain model. User actions enter through UI commands or controls, are validated before mutation, and then become visible through subscribed projections.

## C. Scene data flow

```mermaid
flowchart TD
  User[User interaction]
  Command[React command or editor action]
  Store[Zustand scene state]
  Validation[Domain validation and transformation]
  Render[React Three Fiber render projection]
  Observe[Persistence bridge observes committed state]
  Debounce[Debounced autosave and lifecycle flush]
  Storage[(localStorage)]
  Export[On-demand export command]
  Files[(JSON PNG GLB files)]

  User --> Command
  Command --> Store
  Store --> Validation
  Validation --> Store
  Store --> Render
  Store --> Observe
  Observe -. debounced .-> Debounce
  Debounce --> Storage
  User --> Export
  Export --> Validation
  Export --> Files
  Export --> Render
```

Import follows the reverse boundary: a file is parsed, deserialized, and validated as a complete `SceneDocument`; only a valid document is passed to the store replacement action. This keeps invalid or oversized data from partially mutating the active scene. Local restoration uses the same document validation path. Autosave starts only after hydration has reached a terminal state, and lifecycle events flush the latest committed revision.

## D. Module responsibilities

| Area | Main location | Responsibility |
| --- | --- | --- |
| App Router | `src/app` | Root layout, metadata, global styles, and route composition. |
| Theme and SSR styling | `src/theme`, `src/app/layout.tsx` | Theme creation, persisted theme mode, and MUI/Emotion App Router integration. |
| Shell and commands | `src/components/layout` | Compose panels, toolbar, status feedback, and scene-file command orchestration. |
| Configurator state | `src/features/configurator/store` | Own serializable scene state, selection, UI options, persistence lifecycle status, and guarded mutations. |
| Scene entities | `src/domain/entities` | Typed geometry, material, transform, object, scene, and versioned document contracts. |
| Domain services | `src/domain/services` | Validate and transform configurations; serialize, persist, and export scene data. |
| Factories | `src/domain/factories` | Create Three.js geometries and materials from validated domain configurations. |
| Viewport | `src/features/configurator/components/viewport` | Project selected scene objects into R3F, manage camera/controls, lighting, grid, gizmos, and export capture. |
| Three.js utilities | `src/lib/three` | Procedural textures, material rendering adapters, export scene creation, and resource disposal. |
| Persistence bridge | `ScenePersistenceBridge.tsx` and `ScenePersistenceService.ts` | Observe committed store revisions, debounce writes, restore safely, and flush on page lifecycle events. |
| Tests | `src/**/*.test.ts`, `*.integration.test.tsx`, `tests/e2e` | Domain/store tests, jsdom integration tests, and Chromium smoke coverage. |

## E. Design principles in practice

### Single Responsibility Principle

Responsibilities are split where they represent different reasons to change. Geometry and material factories create render resources; domain services validate and transform data; `ScenePersistenceService` owns storage and autosave mechanics; `useSceneFileCommands` coordinates user-facing import/export feedback; and the shell composes the UI. This is pragmatic decomposition rather than a rule that every file must expose one function.

### Open/Closed Principle

Geometry types, parameter definitions, defaults, material presets, and factory boundaries provide explicit extension points. A new supported geometry normally adds a typed configuration, definition, factory branch, and focused UI/test coverage. The implementation is not a plugin system: discriminated unions and exhaustive switches intentionally make supported-domain changes visible at compile time.

### Dependency Inversion Principle

Domain entities and validation do not depend on React, MUI, or browser rendering. Browser concerns are kept at service and adapter boundaries. The application currently uses concrete services rather than a dependency-injection container; the important dependency direction is that the domain model does not import presentation code or the R3F scene graph.

### Composition over inheritance

The UI is composed from functional React components, hooks, panels, bridges, and viewport primitives. Scene objects are represented by data and factory functions rather than an inheritance hierarchy. R3F composes a stable transform group, mesh, controls, and scene helpers around each object.

### Separation of concerns

The serializable scene model is separate from its Three.js projection. Form drafts can remain local to a component while committed values live in Zustand. Persistence and exports operate on versioned documents, while PNG/GLB capture uses a dedicated clean export scene so editor-only controls are not serialized as user content.

### Type-safe domain modeling

Geometry parameters use discriminated unions, scene documents have an explicit schema version, and deserialization performs runtime validation before data enters the store. Centralized limits cover object count, object names, and serialized size. Degrees/radians and object-pivot conventions are converted at the appropriate boundary instead of being hidden in UI code.

## F. Testing architecture

The test layers match the application boundaries:

- **Vitest Node tests** cover domain entities, serializers, services, factories, and store behavior without a browser.
- **React Testing Library/jsdom integration tests** cover selected-object editing, persistence lifecycle behavior, scene-file command orchestration, and Strict Mode remount scenarios. They intentionally do not claim to render WebGL.
- **Playwright Chromium smoke tests** exercise the production-style app boundary: loading the shell and viewport, creating/selecting an object, editing dimensions, and verifying persistence after reload. This is where browser console and WebGL behavior can be observed.

Run the default unit suite with `npm run test`, integration coverage with `npm run test:integration`, and the browser smoke test with `npm run test:e2e`. The Playwright browser must be installed with `npx playwright install chromium`; a WebGL-capable environment is required for full viewport verification.

## G. Architectural decisions and tradeoffs

| Decision | Benefit | Tradeoff |
| --- | --- | --- |
| Zustand stores serializable scene data | Easy persistence, deterministic updates, and simple UI subscriptions. | The store must avoid putting Three.js resources or transient render objects into state. |
| R3F is a projection of the store | Keeps rendering concerns out of the domain and makes selection/serialization predictable. | Changes cross a React-to-Three.js boundary and require explicit resource disposal. |
| Versioned localStorage documents | Enables schema validation, safe restoration, and future migrations. | Storage is browser-local, quota-limited, and not a cloud backup. |
| Debounced autosave with lifecycle flush | Reduces writes while preserving the latest committed scene on tab/page lifecycle events. | A crash before the debounce or lifecycle event can lose the most recent short-lived edit. |
| Procedural CanvasTextures | No network asset dependency or licensing burden; textures are portable in exports where supported. | They are intentionally lightweight and less detailed than authored texture assets. |
| Separate JSON, PNG, and GLB boundaries | Each export can match its format and omit editor-only state. | Export code must maintain a dedicated clean scene and resource lifecycle. |
| MUI App Router cache integration | Supported Emotion SSR behavior without a custom cache implementation. | Provider and client/server boundaries must remain stable to avoid hydration regressions. |
| Pragmatic layering instead of a full framework | Low ceremony and appropriate complexity for a focused editor. | There is no generic plugin/DI/migration framework; extensions must follow existing conventions. |

## Related documentation

- [Project README](../README.md)
- [Root layout and providers](../src/app/layout.tsx)
- [Configurator store](../src/features/configurator/store/useConfiguratorStore.ts)
- [Scene document model and serializer](../src/domain/entities/SceneDocument.ts)
- [Scene persistence service](../src/domain/services/ScenePersistenceService.ts)
- [Viewport entry point](../src/features/configurator/components/viewport/SceneViewport.tsx)
