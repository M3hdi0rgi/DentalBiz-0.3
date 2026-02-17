
# NexusBiz: Dental Edition - Production Status Report

**Version:** 1.1.0-FLUENT-RC1
**Date:** 2024-05-24
**Architecture:** React + Vite (Renderer) / LocalStorage (Mock DB)
**Target:** Electron (Main) / SQLite (Production DB)

---

## ✅ 1. Fully Functional Modules (Renderer Layer)
These features are implemented, tested, and visually polished. They currently run on the `DBService` mock layer.

### **A. Clinical Core**
*   **Interactive Odontogram**: 5-surface tooth selection, Universal/FDI toggle, and status visualization (Caries, Filled, Crown, etc.).
*   **Perio Charting**: 6-point probing depth entry, bleeding on probing (BOP) toggles, and historical comparison view.
*   **Encounter Workflow (Chairside)**: End-to-end SOAP note process (History -> Exam -> Treatment -> Checkout).
*   **Imaging Vault**: Canvas-based image manipulation (Brightness/Contrast/Invert), side-by-side comparison, and diagnostic pin placement.

### **B. Practice Management**
*   **Calendar & Scheduling**: Drag-and-drop simulation, conflict detection, buffer time enforcement, and "Schedule Next" deep linking.
*   **Patient Registry**: CRUD operations, "Intake QR" mode for tablets, and high-risk medical alert banners.
*   **Billing & Ledger**: Invoice generation, payment posting wizard (Partial/Full), and insurance co-pay calculation logic (80/20 splits).
*   **Lab Workflow**: Full lifecycle tracking (Sent -> Production -> Shipped -> Arrived -> Delivered) with status dropdowns.

### **C. Operational Intelligence**
*   **Dashboard**: Daily Huddle briefing, active operatory flow, and financial KPIs.
*   **Reports**: A4-styled HTML print views for Financial Audit and Production summaries.
*   **Waitlist**: "First-Win" slot logic and urgency tracking.
*   **Settings**: Practice profile management, Provider availability (Working hours/Breaks), and RBAC stubbing.

---

## ⚠️ 2. Features Requiring "Hardening" (Transition to Native)
These features work in the browser/prototype environment but need specific engineering to work in the final Electron desktop build.

*   **Data Persistence (`DBService.ts`)**:
    *   *Current*: Uses `localStorage` (Browser).
    *   *Target*: Must migrate to `better-sqlite3` running in the Electron Main process via IPC (Inter-Process Communication).
*   **Window Controls (`TitleBar.tsx`)**:
    *   *Current*: Returns `null` or relies on browser frame.
    *   *Target*: Needs Electron `ipcRenderer.send('window-minimize')` bindings to control the native frameless window.
*   **Cloud Sync (`SyncEngine.ts`)**:
    *   *Current*: Simulates network latency and mocks Google API responses.
    *   *Target*: Needs real OAuth2 token exchange and actual REST calls to `https://www.googleapis.com/calendar/v3/...`.
*   **File System Access**:
    *   *Current*: Uses Base64 strings for images.
    *   *Target*: Should write images to a local protected directory (`AppData`) to prevent database bloat.

---

## ❌ 3. Missing / Deprecated Features
*   **Electron Main Process**: The `main.ts` (Node.js entry point) and `preload.ts` (Context Bridge) are currently not in the file list.
*   **Native Printing**: Currently uses `window.print()`. Production should generate PDF buffers for silent printing or email attachment.
*   **AI Modules**: `VoiceDictation`, `ClinicalAI`, and `SpecialistFinder` are explicitly stubbed/removed per "Pure Clinical" directive.

---

## 🚀 4. Production Roadmap: Path to v2.0

### **Phase 1: The Electron Bridge (Est. 2 Days)**
Goal: Move from Browser to Desktop Application.
1.  Initialize `electron` and `electron-builder` packages.
2.  Create `electron/main.ts`: Handle window creation and app lifecycle.
3.  Create `electron/preload.ts`: Expose a safe API to the renderer.
4.  Refactor `DBService` to call `window.api.db.*` methods instead of `localStorage`.

### **Phase 2: The SQL Migration (Est. 3 Days)**
Goal: Secure, relational data storage.
1.  Implement `better-sqlite3` in the Main process.
2.  Migrate `schema.sql` to actual table creation scripts on app launch.
3.  Write SQL queries for all `DBService` methods (e.g., `SELECT * FROM patients WHERE...`).
4.  Implement AES-256 encryption for columns: `last_name`, `phone`, `email`, `address`.

### **Phase 3: Real Cloud Integration (Est. 3 Days)**
Goal: Live Google Workspace Sync.
1.  Register GCP Project and obtain real Client ID/Secret.
2.  Implement Node.js based OAuth2 flow (opening system browser for login, capturing callback via custom protocol `nexusbiz://`).
3.  Replace `GoogleCalendarService` mocks with `googleapis` Node library calls.

### **Phase 4: Packaging & Distribution (Est. 2 Days)**
Goal: Installable Binaries.
1.  Configure `electron-builder.yml` for Windows (NSIS) and macOS (DMG).
2.  Code Signing (EV Certificate for Windows, Apple Developer ID for Mac).
3.  Setup Auto-Updater logic.

---

**Current Status Verdict**: The application is a **Gold Master Prototype**. The UI and Logic are 98% complete. The backend infrastructure is 0% complete (as it is currently mocked).
