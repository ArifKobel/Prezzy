# Architecture

How Prezzy works under the hood. For what it does, see the [README](../README.md).

## Stack

- React with TanStack Router/Start and TanStack Query, Tailwind CSS
- NestJS API with Drizzle ORM on Postgres
- Yjs for collaborative editing, socket.io as the transport and for audience updates
- pnpm workspaces + Turborepo, Biome for linting

## Repo layout

```
apps/web              frontend (routes, editor, presenter, audience views)
apps/api              nestjs api (rest, yjs collab gateway, drizzle schema)
packages/shared       types shared between web and api
packages/editor-doc   shared Yjs document and editing commands
packages/ui           design system: tokens, components and Storybook (`pnpm storybook`)
packages/env          typed env handling
packages/config       shared tsconfig
```

## How editing works

The editor does not talk to REST endpoints. Each presentation is a Yjs document: slides, elements, title and theme all live in one CRDT that the browser edits locally, so every interaction is instant and undo/redo falls out of `Y.UndoManager`. The API keeps an authoritative copy of each open document in memory and syncs it with all connected editors over socket.io using the standard y-protocols sync and awareness messages. Conflicts between concurrent editors are resolved by the CRDT itself, and presence (cursors, selections, active slide) rides on the same connection via the awareness protocol.

The server persists the document as an update blob and, debounced, materializes it back into ordinary `slides` and `slide_elements` rows. Presenter mode, the audience views and the dashboard read those rows over plain REST, so they stay decoupled from the CRDT. Decks that existed before a document was ever opened are hydrated from their rows on first connect.

## How questions work

A question is not a special slide type. The voting slide holds the source element (`quiz` or `wordcloud`), which owns the question, options, timer and all audience responses. The question and results slides hold mirror elements that point at the source through `props.sourceId` and render a different `props.stage`. Editing a shared field on any member writes it to the whole group, deleting the source promotes a mirror, and `setQuestionStep` adds or removes the question and results slides. The slide strip and the flow view derive groups from this, so no extra table or migration is needed.

At presentation time each slide is one step. Opening a slide makes it live and stamps the time, the API only accepts answers for the source element while its voting slide is live and inside the timer, and scores quiz answers by how fast they arrived.

The shared editor document and commands live in `packages/editor-doc`. The web editor and server-side automation use the same Yjs operations. React binds to them through the interaction state machine and selection store in `apps/web/src/lib/editor`.

## Slide elements

Every element is a row in `slide_elements` with a `type` and a free-form `props` object, so a new element needs no migration. The editor side is driven by one registry (`apps/web/src/lib/editor/element-registry.tsx`): each entry has a label, category, search keywords, a preview and an insert action, and the element panel, search and category chips are all derived from it. Rendering lives in `apps/web/src/components/elements`, one component per type, shared by the editor canvas, thumbnails, the participant view and presenter mode. Components that would be heavy or interactive while editing (video, embed, countdown) render a static poster unless the canvas is `live`.

Adding an element type touches the shared `ElementType`, the MCP schema and prop diagnostics in the API, the element defaults, one renderer, one registry entry and, if it has settings, one context bar mode.

## MCP

The API exposes a stateless MCP 2026-07-28 Streamable HTTP endpoint at `/api/mcp`. It uses OAuth 2.1 bearer tokens and publishes RFC 9728 protected resource metadata at `/.well-known/oauth-protected-resource/api/mcp`.

The `slide_preview` tool renders a slide through the real web renderer and returns a PNG to the model. Production API images must include Playwright Chromium (`pnpm exec playwright install chromium`).

`question_add` creates a poll, quiz or word cloud group in one call.

Prefer semantic `slide_add` layouts (`title`, `bullets`, `cards-grid`, `stats-row`, `compare-2col`, `quote`) or atomic `slide_set_content` over repeated element calls. Manual geometry is measured as percentages of the 960x540, 16:9 slide. Text supports native `fontSize`, `bold`, `align`, and `textColor` props. Element colors can reference `bg`, `surface`, `text`, `muted`, `heading`, or `accent` theme tokens.

Configure the public URL and a separate cookie-signing secret in `apps/api/.env`:

```env
PUBLIC_URL=https://prezzy.example
OAUTH_COOKIE_SECRET=replace-with-a-long-random-secret
```

Prezzy hosts its own OAuth 2.1 authorization server at `/api/oauth`. It uses the existing Prezzy login, requires PKCE, and supports Client ID Metadata Documents. The write scope exposes both reading and editing tools.

`OAUTH_JWKS` must contain a persistent private JSON Web Key Set in production. Generate it once with `pnpm -F api oauth:keygen`, store the JSON output as a secret, and keep it stable across deployments. If omitted locally, `oidc-provider` creates development-only keys.
