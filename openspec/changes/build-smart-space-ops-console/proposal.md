## Why

The repository currently only contains the interview materials and a mock API, but the required React application, tests, and delivery documents do not exist yet. We need a complete, production-style take-home submission that fulfills the dashboard, work-order, AI assistant, and bug-fix requirements while staying easy to run and review.

## What Changes

- Build a React 18 + TypeScript + Vite frontend for smart-space device monitoring and maintenance operations.
- Add a device dashboard with building selection, summary metrics, filters, device detail viewing, and integrated alert visibility.
- Add work-order management with listing, filtering, creation, detail viewing, and valid status progression.
- Add an AI assistant sidebar that executes the mock chat tool-calling loop, visualizes tool activity, and handles failures gracefully.
- Fix and integrate the provided alert panel component bugs so alert fetching, auto-refresh, and acknowledgement updates behave correctly.
- Add meaningful unit tests plus submission documents covering design decisions, bug analysis, and AI usage.

## Capabilities

### New Capabilities
- `device-status-dashboard`: Present building-scoped device monitoring, filtering, summary metrics, device details, and alert visibility for operations staff.
- `work-order-management`: Support browsing, filtering, creating, and progressing maintenance work orders tied to devices.
- `ai-maintenance-assistant`: Provide a chat assistant that completes the chat/tool/tool-result loop against the mock LLM API and surfaces intermediate tool states.

### Modified Capabilities

None.

## Impact

- Adds a new frontend application and build/test configuration in the repository root.
- Consumes the existing mock server APIs for buildings, devices, alerts, work orders, and chat.
- Introduces client-side state management, reusable UI primitives, and automated tests.
- Produces interview delivery artifacts for bug analysis, design explanation, and AI usage documentation.
