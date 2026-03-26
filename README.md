# NexusBiz Dental Edition

## Project Overview
NexusBiz Dental Edition is a modern, offline-first Practice Management System (PMS) designed for dental clinics. It emphasizes visual workflow, "chairside" usability, and integrated patient communication. The initial version comes pre-seeded with a Moroccan dental practice context (currency in MAD, local phone formats).

**Key Features:**
-   **3D/2D Odontogram**: Interactive tooth charting.
-   **Visual Scheduler**: Drag-and-drop calendar with provider columns.
-   **Smart Waiting List**: Algorithms to fill cancelled slots.
-   **Lab Tracking**: Digital requisition and status monitoring for prosthetics.
-   **Financials**: Automated ledgering and production analysis.

---

## Installation & Setup

### Prerequisites
-   Node.js (v16 or higher)
-   npm or yarn

### Development (Running Locally)
1.  **Clone/Open the Repository** in your terminal.
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Start the Development Server**:
    ```bash
    npm run dev
    ```
4.  **Access the App**: Open your browser to `http://localhost:5173` (or the port shown in terminal).

### Production Build
To create a static build for deployment (or embedding in Electron):
```bash
npm run build
```
The output will be in the `/dist` directory.

---

## Configuration

### Environment Variables
Currently, the app relies heavily on client-side logic. 
-   Create a `.env` file if you plan to integrate real Google Cloud API keys:
    ```
    VITE_GOOGLE_API_KEY=your_key_here
    VITE_GOOGLE_CLIENT_ID=your_client_id
    ```
*(Note: Current mock implementation runs without these keys)*

### Initial Setup (First Run)
Upon first load, the `DBService` checks for data. If empty, it **automatically seeds** the local storage with:
-   3 Mock Doctors
-   5 Mock Patients
-   Standard Procedure Codes (Services)
-   Sample Appointments for "Today" and "Tomorrow"

To **reset** the database: Open the browser console (F12) -> Application -> Local Storage -> Clear All -> Refresh Page.

---

## Deployment
This is a **Static Web Application**. It can be deployed to:
-   Vercel / Netlify
-   AWS S3 + CloudFront
-   Electron (wrapped as a desktop app)

**Note on Persistence**: Since data is stored in `localStorage`, deploying this to a public URL means **data is local to the user's specific browser and device**. It does not sync between different users on different computers in its current state.

---

## Known Issues & Limitations
1.  **Data Scalability**: Performance degrades after ~2,000 active records due to `localStorage` synchronization limits.
2.  **Security**: Patient data is obfuscated but not cryptographically secure in the browser. Do not use for real PHI (Protected Health Information) on shared public computers.
3.  **Concurrency**: Multiple tabs open or multiple users accessing the "same" deployed URL will **not** see each other's changes (no backend websocket).

---


