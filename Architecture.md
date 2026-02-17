# NexusBiz Dental Edition: Architecture Document

## 1. High-Level System Overview

NexusBiz Dental Edition is a **client-side, offline-first Single Page Application (SPA)** built with React and TypeScript. It is designed to function as a Practice Management System (PMS) for dental clinics, specifically tailored for the Moroccan market (contextual data seeding).

### Core Components
- **Frontend Architecture**: React 18+ (Vite) using Functional Components and Hooks.
- **Styling Engine**: Tailwind CSS for utility-first styling, with custom animations via Framer Motion.
- **Routing**: Client-side routing via `react-router-dom` (HashRouter strategy for file-system compatibility in potential Electron wrappers).
- **State Management**: React Context API for global state (`SettingsContext`, `ProfileContext`) combined with localized component state.
- **Data Persistence**: LocalStorage implementation via a custom `DBService` generic that mimics a relational database structure.
- **Integrations**: 
    - **WhatsApp**: Template-based messaging generation (URL scheme).

---

## 2. Folder & File Structure Breakdown

```
/
├── components/           # UI Components organized by domain
│   ├── Analytics/        # Financial & Production dashboards
│   ├── Calendar/         # Full-calendar scheduling system
│   ├── Chairside/        # Clinical operatory interface
│   ├── Dashboard/        # Main landing view & widgets
│   ├── Encounter/        # Clinical note-taking & procedure logging
│   ├── Imaging/          # X-ray & extensive media viewers

│   ├── Lab/              # Laboratory case tracking
│   ├── Layout/           # Shell, Sidebar, TitleBar components
│   ├── Odontogram/       # Interactive dental charting (3D/2D)
│   ├── Patients/         # Patient management & details
│   ├── Reports/          # Static reporting modules
│   ├── Services/         # Fee schedule management
│   ├── Settings/         # App configuration
│   ├── Staff/            # HR & Provider management
│   ├── UI/               # Reusable primitive components (Buttons, Modals)
│   └── WaitingList/      # Cancellation & gap management
├── context/              # React Context Definitions (Profile, Settings)
├── database/             # SQL Schema reference (Schema.sql - for future backend)
├── hooks/                # Custom React Hooks
├── services/             # Business Logic & Data Access Layer
│   ├── db.ts             # LocalStorage ORM / Data Facade

│   ├── encryption.ts     # Field-level data masking (Simulated)
│   └── availability.ts   # Scheduling conflict detection
├── types.ts              # Global TypeScript interfaces
└── App.tsx               # Root component & Route definitions
```

---

## 3. Communication Flow & API Structure

### Internal Communication
The application does **not** consume a REST or GraphQL API for its core operations. Instead, it uses a direct service-layer pattern:

1.  **Component Action**: UI triggers an action (e.g., `saveAppointment`).
2.  **Service Layer**: The component calls `DBService.saveAppointment()`.
3.  **Persistence**: `DBService` reads from `localStorage`, modifies the JSON dataset, and writes it back.
4.  **Reactivity**: Context providers or local hooks re-fetch data to update the UI. *Note: There is no granular subscription model; updates typically require manual refresh or state lifts.*

### External Communication (Services)
-   **Export/Reporting**: Generates static files (PDF/CSV) client-side.

---

## 4. Data Flow & State Management

**Strategy**: Decentralized Service-Based State.

-   **Global State**: `SettingsContext` holds themes, currency, and practice metadata. `ProfileContext` holds the currently active user (provider) identity.
-   **Domain State**: Most data (Patients, Appointments) is fetched on-demand by components from `DBService`. There is **no global store** (like Redux) caching this data, meaning components fetch fresh data on mount.
-   **Prop Drilling**: Moderate use of prop drilling for modal visibility and selection states.

---

## 5. Security & Performance Considerations

### Security (Current Status: Low/Prototype)
-   **Authentication**: Non-existent. The app assumes a single trusted environment.
-   **Data At Rest**: Patient data is stored in `localStorage`. `EncryptionService` applies a weak Base64 obfuscation to sensitive fields (Phone, Email, LastName). **This is not HIPAA/GDPR compliant.**
-   **Access Control**: No Role-Based Access Control (RBAC) enforced in code; all users have admin privileges.

### Performance
-   **Load Time**: Excellent (Vite bundles are small).
-   **Runtime**: 
    -   `DBService` reads/writes entire arrays from localStorage. As data grows (e.g., >1000 patients), this will cause significant blocking on the main thread (JSON.parse/stringify overhead).
    -   **Rendering**: React Virtualization is not yet evident in long lists (e.g., PatientsList), which may lead to DOM bloat.

---

## 6. External Dependencies

-   **UI Framework**: React 18, TailwindCSS.
-   **Icons**: standard React icons (Lucide/Heroicons implied).
-   **Date Handling**: Native `Date` object (extensions likely in helpers).
-   **Routing**: `react-router-dom`.
-   **Animations**: `framer-motion`.
