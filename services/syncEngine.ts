
import { DBService } from './db';
import { GoogleCalendarService } from './googleCalendar';
import { Appointment, Doctor } from '../types';

export class SyncEngine {
  private static isProcessing = false;

  /**
   * FLUSH QUEUE (Local -> Cloud)
   * Process pending sync tasks from the local queue.
   */
  static async flushQueue() {
    if (this.isProcessing || !navigator.onLine) return;
    
    this.isProcessing = true;
    const queue = DBService.getSyncQueue();
    
    for (const action of queue) {
      try {
        if (action.type === 'CALENDAR_PUSH') {
          const appointment: Appointment = action.payload;
          const doctors = DBService.getDoctors();
          const doc = doctors.find(d => d.id === appointment.doctorId);
          
          if (doc && doc.googleCalendarId) {
            // Scenario 1: Local Deletion/Cancellation
            if (appointment.status === 'CANCELLED') {
              if (appointment.googleEventId) {
                await GoogleCalendarService.deleteEvent(appointment.googleEventId, doc);
              }
            } 
            // Scenario 2: Existing Event Update
            else if (appointment.googleEventId) {
              await GoogleCalendarService.updateEvent(appointment, doc);
            } 
            // Scenario 3: Initial Creation
            else {
              const eventId = await GoogleCalendarService.createEvent(appointment, doc);
              // CRITICAL: Update local record with the Google Event ID for future correlation
              const updatedApt = { ...appointment, googleEventId: eventId };
              DBService.saveAppointment(updatedApt);
            }
          } else {
             // Doctor not connected to Google Workspace
             console.warn(`[Sync Engine] Skipped push for doctor ${doc?.name}: No Calendar Connection.`);
          }
        }
        
        // Remove from queue upon successful handshake or skip
        DBService.clearSyncAction(action.id);
      } catch (err) {
        console.error("[Sync Engine] Push Failed:", err);
        // Task remains in queue for next interval attempt
      }
    }
    
    this.isProcessing = false;
  }

  /**
   * PULL UPDATES (Cloud -> Local)
   * Fetches external changes (reschedules/cancellations) and merges them into the local DB.
   */
  static async pullExternalChanges() {
    if (!navigator.onLine) return;

    const doctors = DBService.getDoctors();
    const allAppointments = DBService.getAppointments();

    for (const doc of doctors) {
      if (!doc.googleCalendarId) continue; // Skip disconnected doctors

      try {
        const externalUpdates = await GoogleCalendarService.fetchExternalUpdates(doc);
        
        for (const update of externalUpdates) {
          if (update.isNew) {
             // Handle Import: Create new local appointment
             const newApt: Appointment = {
                id: `APT-IMP-${Math.random().toString(36).substr(2,6).toUpperCase()}`,
                patientId: 'EXT-GUEST', // Placeholder patient ID for external events
                patientName: update.patientName,
                doctorId: doc.id,
                startTime: update.startTime,
                endTime: update.endTime,
                type: update.type,
                serviceId: 'SVC-GEN',
                status: update.status,
                googleEventId: update.googleEventId,
                notes: '[Google Sync] Imported from external calendar.'
             };
             DBService.saveAppointment(newApt);
             console.log(`[Sync Engine] IMPORTED: New event from Google for ${doc.name}.`);
          } else {
             // Handle Update: Merge changes to existing appointment
             const localApt = allAppointments.find(a => a.googleEventId === update.googleEventId);
             
             if (localApt) {
                const mergedApt = { ...localApt, ...update };
                // Remove internal flags if they leaked into the object
                delete (mergedApt as any).isNew;

                if (update.status === 'CANCELLED') {
                  mergedApt.status = 'CANCELLED';
                }

                DBService.saveAppointment(mergedApt);
                console.log(`[Sync Engine] MERGED: External changes for ${localApt.patientName} committed to local DB.`);
             }
          }
        }
      } catch (err) {
        console.error(`[Sync Engine] Pull Failed for ${doc.name}:`, err);
      }
    }
  }

  /**
   * Initializer for the persistent background worker.
   */
  static startAutoSync() {
    // High-Frequency: Local changes pushed every 15 seconds
    setInterval(() => this.flushQueue(), 15000); 

    // Low-Frequency: External changes polled every 2 minutes
    setInterval(() => this.pullExternalChanges(), 120000);

    // Immediate reaction to connectivity restoration
    window.addEventListener('online', () => {
      console.log("[Sync Engine] Connectivity restored. Triggering immediate reconciliation.");
      this.flushQueue();
      this.pullExternalChanges();
    });
  }
}
