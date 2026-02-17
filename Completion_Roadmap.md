# Project Refinement & Completion Roadmap

## 1. Critical Architecture Fixes (Priority: High)
The current application is a solid **prototype** but requires fundamental changes for a production environment.

-   [ ] **Migrate Database**: Move from `localStorage` to a robust local database like **SQLite (via sql.js or absurd-sql)** or a backend service (Supabase/Firebase).
    -   *Why*: `localStorage` has a 5MB-10MB limit and blocks the UI thread.
-   [ ] **Implement True Authentication**:
    -   Create a Login Screen.
    -   Implement JWT/Session handling.
    -   Secure routes (Redirect to login if unauthorized).
-   [ ] **Validation Layer**:
    -   Add Zod or Yup schemas for all forms (Patient Intake, Appointment Creation).
    -   Prevent "impossible" states (e.g., End Time before Start Time).

## 2. Feature Gaps (Priority: Medium)
-   [ ] **Odontogram Interactivity**: Currently visual-heavy. Needs logic to:
    -   Differentiate "Existing" vs "Planned" vs "Completed" treatments visually (Color coding).
    -   Support "Multi-select" teeth for bridge work.
-   [ ] **Billing & Insurance**:
    -   Implement partial payments (Deposits).
    -   Generate printable PDF Invoices (Currently just a data view).
-   [ ] **Document Management**:
    -   Enable actual file uploads for X-Rays (Store as Blob or Base64 in proper DB).
    -   Drag-and-drop into Patient Gallery.

## 3. UI/UX Refinements (Priority: Low)
-   [ ] **Mobile Responsiveness**:
    -   The `MainLayout` sidebar and tables need a "Mobile View" or hamburger menu for phone usage (Doctors check schedules on phones).
-   [ ] **Skeleton Loading**: Replace blank screens with Skeleton loaders while `DBService` fetches data.
-   [ ] **Toast Notifications**: Ensure every "Save" or "Delete" action creates a user feedback toast (Success/Error).

## 4. Performance Optimizations
-   [ ] **Virtualization**: Implement `react-window` for the Patient List and Daily Schedule to handle 1000+ rows smoothly.
-   [ ] **Code Splitting**: Use `React.lazy()` for heavy modules (Charts, 3D Odontogram) to improve initial load time.

## step-by-Step Action Plan

### Week 1: Foundation
1.  Set up **React Router Guards** (Auth capability).
2.  Replace `localStorage` calls in `db.ts` with an async Interface (preparing for SQLite/API swap).
3.  Implement **Form Validation** on the "New Patient" modal.

### Week 2: Reliability
4.  Refine the **Drag-and-Drop** logic in Calendar to handle conflicts gracefully (Reject overlapping drops).
5.  Build the **PDF Generation** service for Invoices and Prescriptions.

### Week 3: Polish
6.  Enhance **Odontogram** graphics (Add separate layers for Roots vs Crowns).
7.  Audit and fix all `eslint` warnings and `any` types in TypeScript.
8.  Add **Unit Tests** for `availabilityManager.ts` (Critical business logic).

### Week 4: Deployment Prep
9.  Configure **Electron Builder** scripts to package the app as a .exe/.dmg.
10. Write a migration script to export `localStorage` data to JSON (Backup).
