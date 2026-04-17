## ADDED Requirements

### Requirement: Operators can browse and filter work orders
The system SHALL load work orders from the mock API and present each work order's ID, title, status, priority, associated device, and creation time. The operator SHALL be able to filter the list by work-order status.

#### Scenario: Filtering work orders by status
- **WHEN** the operator selects status `pending`
- **THEN** the list shows only work orders whose status is `pending`

### Requirement: Operators can inspect work-order details
The system SHALL let the operator open a work-order detail view from the list. The detail view SHALL show the full title, description, associated device, current status, priority, creation time, and update time.

#### Scenario: Opening a work-order detail view
- **WHEN** the operator clicks work order `WO-002`
- **THEN** the system opens a detail view with the stored metadata for `WO-002`

### Requirement: Operators can create work orders for devices
The system SHALL provide a work-order form with title, description, associated device, and priority fields. Submitting a valid form SHALL create a new work order through the API and insert it into the work-order list with initial status `pending`.

#### Scenario: Creating a work order from the form
- **WHEN** the operator submits a valid work-order form
- **THEN** the system creates the work order through `POST /api/work-orders`
- **AND** the newly created work order appears in the list as `pending`

### Requirement: Device-initiated work-order creation preselects the device
The system SHALL support launching the work-order form from a selected device so the associated device is prefilled and remains editable before submission.

#### Scenario: Starting work-order creation from device details
- **WHEN** the operator clicks the create-work-order action from a device detail view
- **THEN** the work-order form opens with that device preselected

### Requirement: Work-order status progression follows valid transitions
The system SHALL only advance work orders along the allowed status path `pending -> assigned -> in_progress -> completed`. The UI SHALL show the next valid transition and SHALL handle invalid transition errors from the API with a clear message.

#### Scenario: Advancing a work order to the next status
- **WHEN** the operator advances a work order currently in `assigned`
- **THEN** the system sends `in_progress` as the next status
- **AND** the refreshed detail view shows the work order in `in_progress`

#### Scenario: Invalid transition error is surfaced
- **WHEN** the API rejects a status update as invalid
- **THEN** the UI shows an error message instead of silently failing
