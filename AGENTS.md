# nuxt-rybbit-demo

A one-page Nuxt demo of Rybbit analytics

This file is for coding agents. `CLAUDE.md` imports it.

## House rules

- Never use the em dash. Use a plain dash (-) instead.
- Never edit a generated file by hand: `pnpm-lock.yaml` and anything else a tool writes. Change its source and run the tool instead.
- Commits are signed. No commit or pull request carries an AI or agent attribution line.

## This project

- The app only demonstrates Rybbit: keep the code as simple as the demonstration allows, and add nothing the demo does not show.
- `app/composables/useRybbit.ts` is the one place that calls Rybbit. `@nuxt/scripts` wraps pageview, event, identify and clearUserId. The rest goes to `window.rybbit` once Rybbit is ready, and each call to it says which wrapper is missing.
- There is no CI and no unit test: `.no-mistakes.yaml` says `no_ci: true`. The checks are `pnpm lint`, `pnpm format:check`, `pnpm type-check` and `pnpm build`.
- `docker-compose.yml` pins Rybbit and its databases. Bump the versions together, from Rybbit's own `docker-compose.yml` at the same tag. `renovate.json` bumps only Rybbit's two images.
