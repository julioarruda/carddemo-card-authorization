# Angular Enterprise App Archetype Guide

## Overview

This is an Angular 18 application archetype using standalone components, feature-based folders with lazy-loaded routes, signals for state, typed reactive forms, and HttpClient with functional interceptors. It runs out of the box with `npm start` — the example feature ships an in-memory dataset with simulated latency, so no backend is required until you wire a real API.

## Project Structure

```text
src/
├── main.ts                       # bootstrapApplication entry point
├── index.html
├── styles.scss                   # Global CSS variables only — styling lives in components
└── app/
    ├── app.component.ts          # Shell: navigation + <router-outlet /> (no business logic)
    ├── app.config.ts             # Providers: router, HttpClient + interceptors
    ├── app.routes.ts             # Root routes; every feature is lazy-loaded
    ├── core/                     # Singletons and cross-cutting concerns
    │   ├── interceptors/
    │   │   └── error.interceptor.ts    # Single HTTP error funnel
    │   └── services/
    │       └── notification.service.ts # Signal-based toast store
    ├── shared/                   # Reusable presentational building blocks
    │   └── components/
    │       └── page-header.component.ts
    └── features/{name}/          # One folder per domain feature
        ├── {name}.routes.ts      # Lazy route table (loadComponent per page)
        ├── models/               # Interfaces and payload types
        ├── services/             # {name}.service.ts — state (signals) + data access
        └── pages/                # Routed components (list, detail, form)
```

## Architecture Layers

Dependency direction: `features -> shared/core`; never the reverse.

### 1. Shell (`app.component.ts`, `app.config.ts`, `app.routes.ts`)

- The shell provides layout and navigation only.
- All feature routes are lazy (`loadChildren` to `{name}.routes.ts`, `loadComponent` per page) so the initial bundle stays small.
- `withComponentInputBinding()` is enabled: routed components receive route params as `input()`s — do not inject `ActivatedRoute` for simple params.

### 2. Core (`app/core`)

- Root-provided singletons: interceptors, app-wide services, guards.
- HTTP errors funnel through `error.interceptor.ts`, which notifies the user and re-throws. Components never handle raw `HttpErrorResponse`.
- Core never imports from features.

### 3. Shared (`app/shared`)

- Presentational, reusable standalone components/pipes/directives.
- Receive all data via `input()` signals; emit via `output()`. No services injected, no feature imports.

### 4. Features (`app/features/{name}`)

- Self-contained: routes + models + services + pages.
- The feature **service** owns both state and data access: state as private writable signals exposed `asReadonly()`, plus `computed()` derivations. Components read signals and call service methods — they never mutate state directly.
- The archetype's example service uses an in-memory dataset with simulated latency. To integrate a real backend, inject `HttpClient` and replace the method bodies (`load`, `getById`, `create`, `update`, `remove`) keeping the same signatures — pages do not change.
- Cross-feature access happens only through routing or a core service, never by importing another feature's internals.

## Components

- Standalone only (`standalone: true`); no NgModules.
- Use the built-in control flow (`@if`, `@for` with `track`) instead of `*ngIf`/`*ngFor`.
- Signal inputs: `input()` / `input.required<T>()`; local UI state via `signal()`; derivations via `computed()`.
- Small components keep inline `template`/`styles`; extract to files only when they grow beyond ~100 template lines.
- Change detection stays default with `provideZoneChangeDetection({ eventCoalescing: true })`.

## Forms

- Typed reactive forms via `NonNullableFormBuilder`.
- Structural validation with `Validators` on the form group; error messages render only when the control is `dirty || touched`.
- On submit: `markAllAsTouched()` when invalid; disable the submit button while saving.
- Create and edit share one form component; the mode derives from the optional `id` route input.

## Naming Conventions

- Files kebab-case with Angular suffixes: `customer-list.component.ts`, `customer.service.ts`, `customers.routes.ts`.
- Classes PascalCase with suffix (`CustomerListComponent`); selectors `app-` prefixed kebab-case.
- Signals plain camelCase (`customers`, `loading`); observables suffixed `$` (`request$`).
- Route paths kebab-case and plural for collections (`/customers`, `/customers/:id/edit`).
- Import alias `@app/*` maps to `src/app/*` — use it for cross-folder imports (core/shared); relative paths inside a feature.

## Adding a New Feature

1. Create `src/app/features/{name}/` with `models/`, `services/`, `pages/`.
2. Define the model interfaces and a payload type in `models/`.
3. Implement `{name}.service.ts`: signal state + data access (follow `customer.service.ts`).
4. Build the routed pages (list/detail/form) reading service signals.
5. Add `{name}.routes.ts` with `loadComponent` entries.
6. Register in `app.routes.ts` via `loadChildren`, and add the nav link in `app.component.ts`.
7. Add `*.spec.ts` tests next to the service.

## Testing

- Karma + Jasmine via `npm test`; specs live next to what they test.
- Test feature services directly through `TestBed.inject` (see `customer.service.spec.ts`).
- When services use HttpClient, switch to `provideHttpClientTesting()` and assert the outgoing requests.

## Available Dependencies

- **Angular 18** (core, router, forms, HttpClient) — standalone APIs
- **RxJS 7** for async composition
- **Karma + Jasmine** for unit tests
- **SCSS** styling (CSS variables defined in `styles.scss`)

## DO NOT

- **Create NgModules**: everything is standalone.
- **Import features from shared/core** (or from other features): the dependency direction is features → shared/core only.
- **Put HTTP calls or state in components**: both belong to the feature service.
- **Handle raw HTTP errors in components**: the error interceptor is the single funnel.
- **Use `*ngIf`/`*ngFor`**: use the `@if`/`@for` control flow with `track`.
- **Add new npm packages**: use the provided dependencies only.
