# Angular Enterprise App Archetype

An Angular 18 application archetype with standalone components, lazy-loaded feature folders, signals, and typed reactive forms. Built and maintained by the **Wynxx team**.

## Features

- **Angular 18** standalone APIs — no NgModules
- **Feature-based structure** with lazy routes (`core/` + `shared/` + `features/`)
- **Signals** for state (service-owned, `computed()` derivations) with the new `@if`/`@for` control flow
- **Typed reactive forms** (`NonNullableFormBuilder`) with validation UX
- **HttpClient + functional interceptor** as the single HTTP error funnel, feeding a signal-based notification store
- **Complete example feature**: customer list (with filtering), detail and create/edit form — backed by an in-memory dataset so it runs without a backend
- **Karma + Jasmine** unit tests for the example service

## Getting Started

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200). No backend needed — the example feature uses in-memory data with simulated latency. To connect a real API, replace the method bodies of `CustomerService` with `HttpClient` calls (same signatures — components don't change).

## Running Tests

```bash
npm test
```

## Project Structure

```text
src/app/
├── app.component.ts     # Shell (nav + router outlet)
├── app.config.ts        # Providers: router, HttpClient, interceptors
├── app.routes.ts        # Root routes (lazy features)
├── core/                # Singletons: interceptors, notification service
├── shared/              # Reusable presentational components
└── features/customers/  # Example feature: routes, models, service, pages
```

## Conventions

The authoritative conventions document consumed by the Wynxx code-generation agents is [archetype.md](archetype.md) — read it before adding features so generated code keeps the dependency direction (features → shared/core), the service-owned signal state pattern, and the naming rules.

---

Built by the Wynxx System Modernization Team.
