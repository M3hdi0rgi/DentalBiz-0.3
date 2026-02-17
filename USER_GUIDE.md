# NexusBiz Dental Edition: Clinical & Administrative UX Workflow

This guide outlines the end-to-end workflow for dental professionals using the NexusBiz system, from patient intake to clinical execution and financial closure.

---

## 1. Patient Intake & Scheduling
**Goal:** Establish a patient record and secure a slot in the clinical calendar.

1.  **Patient Registration**: Navigate to the **Patients** module. Click **"Add Patient"** to create a master record with demographics and insurance details.
2.  **Scheduling**: Switch to the **Calendar**. Click any open slot to open the **New Appointment** modal. 
    *   Search for the patient.
    *   Select the service type (Consultation, Surgical, etc.).
    *   The system will automatically allocate time based on service duration.

## 2. The Waiting Room (Check-In)
**Goal:** Transition the patient from "Scheduled" to "Clinical Ready."

1.  **Arrival**: In the **Dashboard** or **Calendar**, update the appointment status to **"ARRIVED"**.
2.  **Queue**: The patient now appears in the **Chairside Module** under the "Ready to Pull" section.
3.  **Medical Alerts**: Clinical staff can review flashing pulse red warnings if the patient has critical medical conditions before pulling them into the operatory.

## 3. Treatment Planning (The Architect View)
**Goal:** Map out complex multi-session dental work.

1.  **Planning**: Open the **Patient Detail** and go to the **Plans** tab.
2.  **Phase Breakdown**: Create a new plan (e.g., "Full Mouth Rehabilitation").
    *   Add **Phase 1** (e.g., "Stabilization/Hygiene").
    *   Add **Phase 2** (e.g., "Prosthetics/Implants").
3.  **Pricing**: The system calculates Estimated Insurance vs. Patient Portion in real-time based on the 80/20 mock rules.

## 4. The Operatory (Chairside Encounter)
**Goal:** Execute clinical work and document the session.

1.  **Pull to Chair**: In the **Chairside** module, click **"Pull to Chair"**. This opens the **Encounter Workflow**.
2.  **The 5-Step Session**:
    *   **Step 1: History**: Review chief complaints and medical history.
    *   **Step 2: Map**: Interact with the **Odontogram** to log caries, fillings, or extractions via the 3D-styled chart.
    *   **Step 3: Treatment**: 
        *   Enter a **Clinical Diagnosis**.
        *   Use **Quick Macros** for standard procedures (e.g., Composite).
        *   Open the **Side Tab** to "Execute" work directly from the patient’s pre-approved **Treatment Plan**.
    *   **Step 4: Review**: Verification step for the doctor to review all charted items and notes.
    *   **Step 5: Checkout**: Finalize the clinical session.

## 5. Lab Management (Prosthetics)
**Goal:** Coordinate with technical laboratories for crowns, bridges, and ortho.

1.  **Requisition**: During Step 5 of the Encounter (or via the Lab module), use the **Technical Requisition Form**.
    *   Select a **Lab Partner** (e.g., Apex Dental Lab).
    *   Specify **VITA Shades** and clinical instructions.
2.  **Tracking**: The **Lab Tracker** module provides a global queue. 
    *   Mark items as "In Production," "Shipped," or "Arrived."
    *   When an item is "Ready," the system notifies the patient history for insertion.

## 6. Financial Closure (Ledger & Billing)
**Goal:** Post charges and manage the practice's accounts receivable.

1.  **Automatic Billing**: Completing an encounter automatically posts detailed line items to the **Financial Ledger**.
2.  **Invoicing**: Each procedure is logged as an individual entry with insurance/patient splits.
3.  **Payment Collection**: In the **Billing** module or Patient Ledger, mark invoices as "Paid" as the patient checks out at the front desk.

## 7. WhatsApp Confirmation & Communication
**Goal:** Reduce no-shows through automated and manual patient messaging.

1.  **Appointment Reminders**: The system generates automatic WhatsApp templates for upcoming appointments. Navigate to the **Communications** module to view the **Message Queue**.
2.  **Instant Messaging**:
    *   In the **Patient Detail** header, click the **"WhatsApp"** button to send instant clinical reminders or follow-ups.
    *   In the **Calendar**, you can trigger confirmation requests directly from the appointment card.
3.  **Message Tracking**: Monitor the "Sent," "Delivered," and "Read" status in real-time within the **Communications Dashboard**.

## 8. Google Calendar Sync
**Goal:** Ensure provider availability is synchronized across all personal and professional devices.

1.  **Provider Integration**: Providers can link their Google accounts in the **Settings** module.
2.  **Real-Time Push**: 
    *   New bookings made in NexusBiz are automatically pushed to the provider's **Google Calendar**.
    *   Updates (rescheduling/cancellations) reflect instantly on all synced mobile devices.
3.  **Conflict Prevention**: The system reads "Busy" slots from Google Calendar to prevent clerical staff from double-booking surgery or personal time.

## 9. Smart Scheduling & Gap Optimization
**Goal:** Maximize clinic throughput by intelligently filling cancellations.

1.  **AI-Driven Suggestions**: If an appointment is cancelled, the system identifies the empty slot and suggests the **best-match patients** from the **Waiting List** based on priority and clinical urgency.
2.  **Waitlist Management**: 
    *   Patients can be placed on a **"Short-Call List"** with preferred days/times.
    *   When a "Smart Suggestion" appears, click **"Offer Slot"** to send an instant notification to the patient.
3.  **Production Targets**: Use the **Analytics Dashboard** to see how Smart Scheduling has reduced your "Dead Time" and increased your projected monthly production.

---
*Generated by Antigravity for NexusBiz Dental Edition • Professional Practice Management System.*
