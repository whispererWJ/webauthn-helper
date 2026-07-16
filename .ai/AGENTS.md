# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Project Essentials

- Framework-agnostic WebAuthn helper library with a Vue 3 example in [`example/`](example/).
- Library source lives in [`lib/`](lib/); tests are co-located as `*.test.ts`.
- Package name is `@whisperer07/webauthn-helper`; peer dependency on Vue is optional.

## Build / Test Commands

- `npm run build:lib` — build the library to `dist/` (uses `vite --mode lib`).
- `npm run test` — run unit tests with Vitest under happy-dom.
- `npm run test:e2e` — run Puppeteer E2E tests against the Vite dev server.
- `npm run test:ui` — open Vitest UI.
- `npm run type-check` — run `vue-tsc --noEmit` (the example and lib are type-checked together).

## Test Conventions

- Unit tests run in `happy-dom` and stub globals with `vi.stubGlobal('navigator', ...)` and `vi.stubGlobal('PublicKeyCredential', ...)`. These stubs must be reset via `vi.unstubAllGlobals()` in `afterEach` to avoid leaking state.
- E2E tests in [`e2e/example.e2e.spec.ts`](e2e/example.e2e.spec.ts) spin up their own Vite server on port `5174` with `host: '127.0.0.1'` and launch Puppeteer headlessly.

## Code Style

- No ESLint or Prettier config files exist; `npm run lint` uses default `eslint` behavior and `npm run format` uses default `prettier`.
- Imports from the package alias `'webauthn-helper'` resolve to [`lib/index.ts`](lib/index.ts) thanks to Vite/TS aliases in [`vite.config.ts`](vite.config.ts), [`vitest.config.ts`](vitest.config.ts), and [`tsconfig.json`](tsconfig.json).

## Key Implementation Patterns

- [`WebAuthnHelper`](lib/webauthn-helper.ts) serializes binary WebAuthn responses to base64url strings via [`bufferToBase64Url()`](lib/utils.ts:21); use [`base64UrlToBuffer()`](lib/utils.ts:6) to convert back.
- All native `DOMException`s are normalized to [`WebAuthnError`](lib/types.ts:88) with codes from [`WebAuthnErrorCode`](lib/types.ts:77) by [`mapToWebAuthnError()`](lib/utils.ts:57).
- The library checks `typeof window`, `navigator.credentials`, and `PublicKeyCredential` to detect support; tests must stub all three.
