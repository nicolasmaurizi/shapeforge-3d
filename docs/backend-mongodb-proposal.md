# Proposed Backend Architecture — MongoDB

> Status: future architectural proposal. This backend is not implemented, and the current editor remains local-first.

## 2.1 Executive Summary

ShapeForge 3D can evolve from browser-local scene persistence to optional remote scene storage by placing a small Next.js API in front of MongoDB. The API would accept and return the existing versioned scene document model, validate it on the server, and associate each stored scene with an authenticated owner.

The initial goal should be reliable manual save and load. Local autosave would remain the fast recovery mechanism, while remote persistence would be an explicit user action. Authentication, authorization, optimistic concurrency, and storage limits are prerequisites for exposing the API publicly.

This document describes a proposed architecture only. It does not add backend code, database connections, dependencies, authentication, or cloud synchronization to the current application.

## 2.2 Current Architecture

The current application is a Next.js App Router client editor using React and Material UI for the interface, Zustand for serializable configurator state, and React Three Fiber/Three.js for the viewport. Domain entities and services define geometry, materials, transforms, scene objects, serialization, validation, persistence, and export behavior without depending on React.

`SceneDocument` is the current interchange contract. It has `schemaVersion: 1`, application metadata, and a `scene` containing `objects` and `selectedObjectId`. Each `SceneObject` contains a discriminated geometry configuration, position, rotation, scale, and material configuration. Geometry supports box, sphere, cylinder, and cone; material state includes preset, color, physical properties, wireframe, and texture preset.

`ScenePersistenceService` serializes validated documents to the namespaced localStorage key `shapeforge3d.scene.v1`. The persistence bridge restores after client hydration, debounces saves, and flushes lifecycle events. This provides local recovery but has expected limitations: data is tied to one browser profile, is subject to browser quota and privacy settings, cannot be shared across devices, and has no account ownership, server backup, or concurrent editing.

## 2.3 Proposed Architecture

```mermaid
flowchart LR
  UI[React UI]
  Commands[Application commands]
  API[Next.js Route Handlers]
  Services[Backend application services]
  Mongo[(MongoDB scenes collection)]
  Store[Zustand active editor state]
  R3F[React Three Fiber rendering]
  Local[(localStorage recovery)]

  UI --> Commands
  Commands --> Store
  Store --> R3F
  Store --> Local
  Commands --> API
  API --> Services
  Services --> Mongo
```

Zustand remains the active editor state and React Three Fiber remains the rendering projection. localStorage remains local recovery storage. MongoDB is an optional remote persistence boundary reached through authenticated application commands and Next.js Route Handlers; it is not a replacement for the in-memory editor state.

The server should validate incoming data as a `SceneDocument` before mapping it to a MongoDB record. Route handlers should authenticate the caller, authorize ownership, invoke an application service, and return a consistent JSON response. MongoDB access should stay behind a repository so domain validation does not depend on the database driver.

## 2.4 MongoDB Data Model

### Collection proposal

Use a `scenes` collection with one document per saved scene:

| Field | Type | Purpose |
| --- | --- | --- |
| `_id` | `ObjectId` | MongoDB document identifier, exposed as a string at the API boundary. |
| `ownerId` | string | Authenticated user identifier; never trusted from an unauthenticated request body. |
| `name` | string | User-facing scene name, subject to a separately defined server limit. |
| `schemaVersion` | number | ShapeForge scene schema version, currently `1`. |
| `revision` | number | Monotonically increasing version used for optimistic concurrency. |
| `objects` | embedded array | Existing `SceneObject[]`, validated through `SceneDocument`. |
| `selectedObjectId` | string or null | Current selection, if it still refers to an embedded object. |
| `createdAt` | date | Server-managed creation timestamp. |
| `updatedAt` | date | Server-managed last-write timestamp. |

Embedding objects is appropriate because a scene is normally loaded and saved as one bounded aggregate. It preserves atomic scene replacement and keeps geometry, material, and transform state together. The repository would map the stored fields to the current document contract:

```ts
type StoredScene = {
  _id: ObjectId;
  ownerId: string;
  name: string;
  schemaVersion: 1;
  revision: number;
  objects: SceneObject[];
  selectedObjectId: string | null;
  createdAt: Date;
  updatedAt: Date;
};
```

The MongoDB record intentionally does not replace `SceneDocument`'s `metadata.application` and `metadata.exportedAt` envelope. On API input, the server can accept a `SceneDocument`, validate it, and persist its `scene.objects`, `scene.selectedObjectId`, and `schemaVersion` alongside server-owned metadata. On export or API response, it can reconstruct a `SceneDocument` with a current `exportedAt` value. MongoDB metadata such as `ownerId`, `revision`, and timestamps is not part of the existing local scene schema.

### Example document

```json
{
  "_id": "665f2c6f4b6f3a0c9f7f1001",
  "ownerId": "user_123",
  "name": "Display study",
  "schemaVersion": 1,
  "revision": 3,
  "objects": [
    {
      "id": "scene-object-1",
      "name": "Box",
      "geometry": {
        "id": "scene-object-1-geometry",
        "name": "Box",
        "parameters": { "type": "box", "width": 2, "height": 2, "depth": 2 }
      },
      "position": [0, 0, 0],
      "rotation": [0, 0, 0],
      "scale": [1, 1, 1],
      "material": {
        "preset": "custom",
        "color": "#4C9DFF",
        "metalness": 0.15,
        "roughness": 0.45,
        "opacity": 1,
        "transparent": false,
        "transmission": 0,
        "ior": 1.5,
        "thickness": 0.5,
        "wireframe": false,
        "texture": "none"
      }
    }
  ],
  "selectedObjectId": "scene-object-1",
  "createdAt": "2026-01-01T12:00:00.000Z",
  "updatedAt": "2026-01-01T12:05:00.000Z"
}
```

The example uses only fields supported by the current domain model. The application currently limits a scene to 100 objects, object names to 64 characters, and a serialized scene to 5 MiB. MongoDB's BSON document limit is 16 MiB, but the application limit should remain the stricter contract because it also governs local persistence and file import/export. The server should measure the encoded request/document and reject payloads that exceed the application limit before attempting a write.

Recommended indexes are `{ ownerId: 1, updatedAt: -1 }` for listing a user's scenes and `{ ownerId: 1, _id: 1 }` for ownership-scoped lookup. A unique index on an owner-scoped client identifier is optional if the product later introduces stable client IDs.

## 2.5 REST API Proposal

All responses should be JSON. A successful single-scene response uses `{ "scene": { ... } }`; a list uses `{ "scenes": [ ... ] }`; failures use `{ "error": { "code": "...", "message": "..." } }`. The API should return a serialized scene representation plus MongoDB metadata, or a deliberately documented summary for list responses.

### `POST /api/scenes`

Creates a scene owned by the authenticated user.

Request:

```json
{
  "name": "Display study",
  "document": { "schemaVersion": 1, "metadata": {}, "scene": { "objects": [], "selectedObjectId": null } }
}
```

The server validates the document with the same domain rules, takes `ownerId` from the authenticated session, initializes `revision` to `1`, and assigns timestamps. Response: `201 Created` with `{ "scene": { "id", "name", "revision", "document", "createdAt", "updatedAt" } }`.

Possible errors: `400` invalid JSON or validation failure, `401` unauthenticated, `413` over the 5 MiB scene limit, `429` rate limited, and `500` storage failure.

### `GET /api/scenes`

Lists scenes owned by the authenticated user, ordered by `updatedAt` descending. The initial response should return summaries such as `id`, `name`, `schemaVersion`, `revision`, `createdAt`, and `updatedAt`, not every object payload. Response: `200 OK` with `{ "scenes": [ ... ] }`.

Possible errors: `401` unauthenticated and `500` storage failure. Pagination should be added before allowing a large number of scenes per account.

### `GET /api/scenes/:id`

Loads one owned scene and reconstructs a validated `SceneDocument` in the response. Response: `200 OK` with the single-scene envelope.

Possible errors: `400` malformed ID, `401` unauthenticated, `403` not authorized if the product distinguishes ownership from existence, `404` scene not found, and `500` storage failure. The implementation should avoid leaking whether another user's ID exists if privacy policy requires a uniform `404`.

### `PUT /api/scenes/:id`

Replaces the scene document after an explicit remote save. Request:

```json
{
  "name": "Display study",
  "revision": 3,
  "document": { "schemaVersion": 1, "metadata": {}, "scene": { "objects": [], "selectedObjectId": null } }
}
```

The repository updates only when the supplied revision matches the stored revision, then increments the stored revision and updates `updatedAt`. Response: `200 OK` with the new revision and scene.

Possible errors: `400` invalid ID, name, document, or revision; `401` unauthenticated; `403` unauthorized; `404` not found; `409` revision conflict; `413` over the scene size limit; `429` rate limited; and `500` storage failure.

### `DELETE /api/scenes/:id`

Deletes one owned scene. Response: `204 No Content` on success.

Possible errors: `400` malformed ID, `401` unauthenticated, `403` unauthorized, `404` not found, `429` rate limited, and `500` storage failure. Deletion should be explicit and should not be inferred from an empty scene document.

## 2.6 Validation and Security

Server-side validation is mandatory even though the client already uses `SceneSerializer`. The API should parse the request, enforce `schemaVersion`, validate every object and discriminated geometry/material field, reject duplicate IDs and invalid selections, and enforce the existing limits before database mutation:

- Maximum 100 scene objects.
- Maximum 5 MiB serialized scene document.
- Maximum 64 characters per object name.
- Existing numeric ranges for geometry parameters, transforms, and material properties.

The server should also define a bounded scene-name length and request body limit. Client-provided `ownerId`, revision, timestamps, and MongoDB operators must not be trusted. Route parameters should be parsed as `ObjectId` values without constructing raw query fragments. Repository queries should use typed filters and ownership predicates such as `{ _id, ownerId: authenticatedUserId }`.

Private scenes require authentication on every endpoint, and every read, update, and delete must enforce ownership. Public write endpoints must not be deployed without suitable access controls. MongoDB credentials and signing secrets must remain server-side environment variables or managed secrets; they must never be exposed in client-side code or returned in API responses.

Rate limiting should cover scene creation, replacement, and listing. Request logging should omit scene contents and secrets while retaining request IDs, user IDs where appropriate, status, and latency. Additional controls may include maximum scene count per user, abuse monitoring, and a retention policy.

## 2.7 Persistence Strategy

### Manual remote save and load

The first integration should add explicit Save and Load commands. Save sends the current validated scene snapshot and the last known remote revision. Load replaces the editor scene only after the response is fully validated, mirroring the current atomic local import behavior.

### Local recovery compatibility

The existing local autosave should continue to run independently. It protects work during network outages, browser restarts, or before a user chooses to save remotely. A successful remote save does not need to clear local recovery data until a later product decision defines that behavior.

### Optimistic concurrency

The client sends its last remote `revision` with `PUT`. The server performs a conditional update and returns `409 Conflict` when another update has advanced the revision. The client should keep the local scene intact, present the conflict clearly, and offer a deliberate reload or resolution flow. It should not silently overwrite the remote scene.

### Failure handling

Network, authentication, validation, quota, and server errors should be represented as actionable UI states. A failed remote save must not discard local changes. Automatic cloud synchronization is intentionally excluded from the initial requirement because it increases conflict, offline, and lifecycle complexity.

## 2.8 Technology Decisions

### MongoDB native Node.js driver versus Mongoose

| Option | Strengths | Tradeoffs |
| --- | --- | --- |
| Native MongoDB Node.js driver | Small dependency surface, direct queries, explicit repository behavior, and good fit for one bounded document aggregate. | Requires writing collection typing, validation wiring, and mapping logic explicitly. |
| Mongoose | Familiar schemas, model helpers, middleware, and convenient validation conventions. | Adds an abstraction and runtime model lifecycle that may duplicate the existing `SceneDocument` validation contract. |

For the initial scope, the native driver is the pragmatic recommendation. Keep `SceneDocument` as the domain contract, validate it before persistence, and use a small typed repository for MongoDB mapping. Mongoose could be reconsidered if the system later needs many models, model middleware, or a team standard that justifies the extra layer.

Next.js Route Handlers are suitable because the proposed API is small, colocated with the App Router, and primarily performs authenticated CRUD over a bounded aggregate. They can share TypeScript contracts and application services with the frontend without introducing a separate service deployment. A long-lived, cached MongoDB client must be managed carefully for serverless and development reload behavior.

The proposal intentionally avoids microservices, event buses, queues, and distributed infrastructure. None is justified for manual scene CRUD and local-first recovery.

## 2.9 Proposed Backend Structure

The following is illustrative proposed structure, not a description of existing files:

```text
src/
  app/api/scenes/
    route.ts                 # POST and GET /api/scenes
    [id]/route.ts            # GET, PUT, DELETE /api/scenes/:id
  backend/
    application/
      sceneCommands.ts       # use cases and orchestration
    domain/
      sceneValidation.ts     # server entry point to SceneDocument validation
      sceneErrors.ts
    infrastructure/
      mongodb/
        client.ts            # connection lifecycle
        sceneRepository.ts   # owner-scoped MongoDB queries
        sceneMapper.ts       # SceneDocument <-> StoredScene
```

Route handlers should translate HTTP concerns into application commands. Application services should coordinate authentication context, validation, revision checks, and repository calls. Domain validation should remain independent from MongoDB. The repository should own collection access, indexes, and persistence-specific mapping; connection management should be centralized and should never be imported into client components.

## 2.10 Future Implementation Roadmap

These are proposed stages, not completed work:

1. **MongoDB connection and repository:** define server-only configuration, connection lifecycle, collection indexes, typed mapping, and repository tests.
2. **Scene CRUD API:** add the five route operations, server validation, size/count limits, consistent errors, and revision checks.
3. **Authentication and authorization:** establish session identity, owner-scoped queries, rate limiting, secret management, and security review.
4. **Editor save/load integration:** add explicit remote commands while retaining local autosave and safe failure behavior.
5. **Integration tests and deployment:** test route contracts, authorization, conflicts, limits, and deploy with monitored database access.

## 2.11 Architectural Tradeoffs

### Embedded documents versus separate object collections

Embedding keeps a scene atomic, matches the current aggregate-shaped `SceneDocument`, and makes load/save simple. Separate object collections would help if objects became independently addressable, extremely numerous, or collaboratively edited, but would add joins, transaction concerns, and more complex authorization. The current 100-object and 5 MiB limits favor embedding.

### Local versus remote persistence

LocalStorage is immediate and resilient to network failure but is device- and browser-specific. MongoDB enables account-based access and cross-device recovery but introduces authentication, availability, latency, operational cost, and privacy responsibilities. A local-first plus explicit remote-save model is the safest initial progression.

### Data size limits

The 5 MiB application limit is stricter than MongoDB's 16 MiB BSON limit and should remain the user-facing contract. It keeps local storage, API payloads, serialization, and database writes aligned. Future binary assets or large imported models should use object storage with references rather than expanding the scene document.

### Concurrency

Revision-based optimistic concurrency is adequate for manual saves and prevents silent last-write-wins data loss. It does not provide collaborative editing, operation merging, or presence. Those capabilities would require a separate product and consistency design.

### Authentication complexity and operational cost

Remote persistence is not only a database feature: sessions, ownership, rate limiting, secret rotation, backups, monitoring, migrations, and privacy policy become part of the product. The native driver and Route Handlers keep the first implementation small, but production deployment still requires managed operational controls.

### Future multiuser support

The `ownerId` boundary and revision field leave room for sharing permissions or collaboration later. They do not implement sharing or collaborative editing today. Any future multiuser feature should add explicit authorization rules and a conflict model rather than assuming that a shared scene ID is sufficient.

