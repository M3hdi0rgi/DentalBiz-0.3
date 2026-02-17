# Functional Pages & Features Breakdown

## 1. Dashboard (`/`)
**Purpose**: The "Command Center" for the practice.
-   **Components**: `DailyHuddle`, KPI Widgets (Production Today, New Patients), `AppointmentList` (Today's Schedule).
-   **Workflow**: 
    -   Providers check "Production vs Goal".
    -   Receptionists see "Arriving Soon" patients.
    -   "Daily Huddle" lists critical flags (e.g., "3 Lab Cases due today").
-   **Behavior**: Auto-refreshes on focus. Clicking a KPI drills down to Analytics.

## 2. Calendar (`/calendar`)
**Purpose**: The central scheduling engine.
-   **Components**: `CalendarView` (FullCalendar wrapper), `AppointmentCard`, `ContextMenus`.
-   **Interactions**:
    -   **Drag & Drop**: Move appointments between times/doctors.
    -   **Click Empty Slot**: Opens `NewAppointmentModal`.
    -   **Click Appointment**: Opens `AppointmentDetail` (Edit/Status Change).
-   **Key Features**: Filter by Provider, Day/Week/Month views, Colored status indicators (Confirmed, Arrived, In Chair).

## 3. Patients Module (`/patients`, `/patients/:id`)
**Purpose**: Electronic Health Records (EHR) management.
-   **List View**: Searchable table of all patients (Name, Phone, Balance, Last Visit).
-   **Detail View (`PatientDetail`)**:
    -   **Overview**: Demographics & Medical Alerts.
    -   **Clinical**: Odontogram & Treatment Planning.
    -   **Financial**: Ledger & Invoicing.
    -   **Gallery**: Images/X-Rays.
-   **Edge Cases**: Handling deleted patients (soft delete vs hard delete).

## 4. Chairside (`/chairside`)
**Purpose**: The specific interface for the Doctor inside the operatory.
-   **Components**: `EncounterWorkflow`, `Odontogram`, `ProcedureMacroButtons`.
-   **Workflow**:
    1.  Patient moved to "In Chair" status.
    2.  Doctor opens Chairside view.
    3.  Selects teeth on 3D chart -> Selects procedure -> Adds to "Today's Work".
    4.  Signs clinical note -> "Complete Encounter".
-   **Automation**: Completing an encounter auto-generates a Billing Record.

## 5. Lab Tracker (`/lab`)
**Purpose**: Managing external laboratory work (Crowns, Bridges).
-   **Components**: `KanbanBoard` (Planned -> Sent -> Production -> Received).
-   **Interactions**: Dragging a case card updates its status.
-   **Integration**: Links back to the specific Patient and Appointment date.

## 6. Waiting List (`/waiting-list`)
**Purpose**: Fill gaps in the schedule.
-   **Components**: `SmartSuggestions`, `WaitlistTable`.
-   **Logic**:
    -   **Recall**: Patients due for hygiene (6 months+).
    -   **Short Call**: Patients who want earlier slots.
-   **Feature**: "Fill Gap" button searches this list for matching appointment durations.

## 7. Analytics (`/analytics`)
**Purpose**: Business intelligence.
-   **Components**: `Financials` (Charts/Graphs), `ProductionReport`.
-   **Metrics**: Gross Production, Collection Rate, New Patient Count, Case Acceptance %.

## 8. Settings (`/settings`)
**Purpose**: Configuration.
-   **Features**:
    -   Practice Profile (Address, Logo).
    -   User/Staff Management.
    -   Service Fee Schedule (Prices/Codes).
    -   System Settings (Theme, Backup/Restore).

## 9. Communications (`/communications`)
**Purpose**: Messaging center.
-   **Features**: WhatsApp integration status, automated reminder logs.
