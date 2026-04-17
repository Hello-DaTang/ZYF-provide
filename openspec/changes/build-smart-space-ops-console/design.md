## Context

The repository only includes the take-home prompt, a wireframe, a mock API server, and a buggy alert component. The requested deliverable is a runnable React 18 + TypeScript frontend that can be started locally against the mock API, demonstrates thoughtful UI architecture, and includes tests plus written explanations for bug fixes, design decisions, and AI usage.

Constraints:

- Use React + TypeScript and keep local setup straightforward.
- The mock server is the system of record for all list/detail/mutation workflows.
- The AI chat must implement the full tool-calling loop on the client, not just a single request.
- The fixed alert panel must be integrated into the product, not left as an isolated patch.

## Goals / Non-Goals

**Goals:**

- Ship a polished single-page frontend with device monitoring, work-order operations, and a collapsible AI assistant.
- Keep data fetching and mutation logic predictable, testable, and easy to reason about.
- Model tool-calling as an explicit client workflow so intermediate tool states and failures are visible in the chat history.
- Fold the repaired alert component into the dashboard experience so the bug fix is observable in context.
- Produce concise documentation that maps directly to the interview deliverables.

**Non-Goals:**

- Extending or persisting the mock server beyond the provided API surface.
- Building mobile-specific layouts below the requested minimum width.
- Adding authentication, real-time sockets, or backend storage.

## Decisions

### Use Vite + React + TypeScript with a custom CSS design system

The app will be scaffolded with Vite for fast setup, predictable build output, and straightforward Vitest support. Styling will use a small custom token-driven CSS layer rather than a full UI library so the interface can feel tailored to the prompt, stay lightweight, and avoid spending time fighting library abstractions.

Alternatives considered:

- Ant Design or MUI: faster for commodity tables/forms, but heavier and more visually generic for a take-home where intentional UI polish matters.
- Tailwind: viable, but adds utility churn in a brand-new codebase and spreads design tokens across JSX instead of keeping the presentation system centralized.

### Use TanStack Query for server state and local React state for view state

Buildings, devices, alerts, and work orders are API-backed resources with caching, loading, refetch, and mutation concerns. TanStack Query fits this well and keeps async behavior out of presentation components. View concerns such as selected building, active tab, open drawers, and AI panel visibility remain local or in small parent components because they do not need a global store.

Alternatives considered:

- Manual `useEffect` + `fetch`: workable, but duplicates loading/error/invalidation logic across modules.
- Zustand or Redux: unnecessary for this scope because most shared data already lives in query caches.

### Keep API access and chat tool execution in dedicated service modules

The app will centralize REST calls in an API client module and define a separate chat workflow module that:

1. sends the current messages to `POST /api/chat`,
2. detects `tool_calls`,
3. invokes matching REST endpoints,
4. appends tool results as `tool` role messages,
5. re-calls the chat API for a final assistant response.

This separation makes the tool loop testable as a pure orchestration concern and allows the UI to subscribe to explicit progress events for intermediate state cards.

Alternatives considered:

- Running tool logic inline inside the chat component: faster at first, but harder to test and easy to tangle with rendering state.

### Integrate the repaired alert panel as a dashboard-side operational widget

The provided buggy alert component maps well to a building-level alert panel. It will be repaired, adapted to the app's shared type definitions, and rendered alongside the device board so its behavior is both demonstrable and useful. This also gives the dashboard a stronger operational feel than a table-only experience.

Alternatives considered:

- Submitting the fixed file standalone: acceptable per prompt, but weaker than integrating it into the working product.

### Prefer helper functions for domain formatting and status progression

Small pure helpers will cover mappings such as device status labels, work-order next-state transitions, floor formatting, and query building. This keeps components focused on structure and makes the most important business rules cheap to test.

## Risks / Trade-offs

- [Risk] The mock chat API may return incomplete arguments for `create_work_order`. → Mitigation: validate tool arguments on the client, surface a friendly assistant error, and avoid sending malformed work-order mutations.
- [Risk] Building a custom visual system takes longer than using a UI library. → Mitigation: keep a constrained token set and reuse a consistent card/table/button pattern across modules.
- [Risk] React Query plus local lifted state can still feel fragmented if boundaries are unclear. → Mitigation: keep fetch/mutate hooks in feature folders and reserve parent state only for selection and layout concerns.
- [Risk] Auto-refresh in the alert panel can leak timers or stale closures. → Mitigation: fix the provided component with stable dependencies, proper interval cleanup, and immutable state updates.

## Migration Plan

1. Scaffold the frontend app in the repository root with Vite, React, TypeScript, and Vitest.
2. Add shared API types and feature-level query/mutation hooks for devices, alerts, work orders, and chat.
3. Build the shell layout, dashboard, work-order page, and AI assistant sidebar.
4. Repair and integrate the alert panel.
5. Add tests and written deliverables, then verify with `pnpm test` and `pnpm build`.

Rollback is simple because the change is additive in a repository that currently lacks the frontend implementation.

## Open Questions

No critical open questions remain. The mock server contract and the take-home prompt provide enough detail to implement directly.
