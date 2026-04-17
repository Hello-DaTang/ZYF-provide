## ADDED Requirements

### Requirement: Operators can chat with the maintenance assistant from a collapsible sidebar
The system SHALL provide a right-side AI assistant panel that can be opened and collapsed from the main layout. The panel SHALL show prior conversation messages and a text input for sending new prompts.

#### Scenario: Opening the assistant panel
- **WHEN** the operator activates the AI assistant toggle
- **THEN** the assistant sidebar becomes visible with the chat history and composer

### Requirement: Assistant executes the chat tool-calling loop
The system SHALL send user messages to `POST /api/chat`. If the assistant response contains `tool_calls`, the client SHALL execute the mapped tool requests, append tool result messages, and call the chat API again until it receives a final assistant text response.

#### Scenario: Querying devices through tool calling
- **WHEN** the operator asks for `B3` fault devices and the chat API returns a `query_devices` tool call
- **THEN** the client requests the matching device API with the provided arguments
- **AND** appends the tool result into the message history
- **AND** sends the updated message history back to `POST /api/chat`
- **AND** renders the final assistant answer

### Requirement: Assistant visualizes tool activity inside the conversation
The system SHALL render intermediate tool activity cards that show the invoked tool name, arguments, running state, and final result summary so the operator can understand what the assistant is doing.

#### Scenario: Rendering an in-progress tool card
- **WHEN** a tool call has started and the tool response has not returned yet
- **THEN** the conversation shows a pending tool activity card for that tool

#### Scenario: Rendering a completed tool card
- **WHEN** a tool call finishes successfully
- **THEN** the corresponding tool activity card shows success and the returned result count or object summary

### Requirement: Assistant supports work-order creation tools
The system SHALL map `create_work_order` tool calls to the work-order creation API and keep the work-order list synchronized after successful creation.

#### Scenario: Assistant creates a work order
- **WHEN** the assistant returns a `create_work_order` tool call with valid arguments
- **THEN** the client creates the work order through the API
- **AND** the work-order list is refreshed
- **AND** the final assistant message confirms the created work order

### Requirement: Assistant failures are surfaced gracefully
The system SHALL preserve the existing conversation when chat or tool execution fails and SHALL display a friendly assistant-facing error state instead of blanking the sidebar or silently swallowing the failure.

#### Scenario: Tool execution fails
- **WHEN** a mapped tool request returns an error response or network failure
- **THEN** the conversation shows an error-state tool card or assistant message explaining that the request failed
- **AND** the operator can continue chatting afterwards
