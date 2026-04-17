## ADDED Requirements

### Requirement: Dashboard shows building-scoped device monitoring
The system SHALL load the list of buildings and let the operator switch the active building from the left sidebar. When the active building changes, the dashboard SHALL refresh the device list, device metrics, and building alert panel for that building.

#### Scenario: Switching buildings refreshes dashboard data
- **WHEN** the operator selects building `B3`
- **THEN** the dashboard shows devices belonging to `B3`
- **AND** the summary metrics are recalculated from `B3` devices
- **AND** the alert panel requests alerts for `B3`

### Requirement: Dashboard supports status and device-type filtering
The system SHALL let the operator filter the current building's devices by status and device type. Filters SHALL update the visible device list without losing the selected building context.

#### Scenario: Filtering devices by status and type
- **WHEN** the active building is `B1` and the operator selects status `warning` and type `hvac`
- **THEN** the device list shows only `B1` devices that are both warning status and HVAC type

### Requirement: Dashboard shows operational summary metrics
The system SHALL display a summary section for the active building that includes device counts by type and device counts by status so operators can assess fleet health at a glance.

#### Scenario: Summary reflects active building inventory
- **WHEN** devices for the active building are loaded successfully
- **THEN** the dashboard shows a count card for each supported device type present in the dataset
- **AND** the dashboard shows counts for normal, warning, fault, and offline statuses

### Requirement: Operators can inspect device details and start repair work
The system SHALL let the operator open a device detail panel from the device list. The detail panel SHALL show device metadata, recent alerts for that device, and an action to start work-order creation for the selected device.

#### Scenario: Opening device details
- **WHEN** the operator clicks a device row
- **THEN** the system opens a detail view for that device
- **AND** the view shows the device name, building, floor, type, status, last-updated time, and recent alerts

### Requirement: Building alert panel stays synchronized and actionable
The system SHALL display a building-level alert panel that supports level filtering, optional auto-refresh, and alert acknowledgement. The panel SHALL react to building changes, SHALL stop background polling when auto-refresh is disabled or the view unmounts, and SHALL update an acknowledged alert in the UI immediately after a successful acknowledgement response.

#### Scenario: Acknowledging an alert updates the panel
- **WHEN** the operator acknowledges an unacknowledged alert and the API responds successfully
- **THEN** that alert is shown as acknowledged without requiring a full page reload

#### Scenario: Auto-refresh follows the selected building
- **WHEN** the active building changes while auto-refresh is enabled
- **THEN** subsequent alert refreshes request alerts for the newly selected building
