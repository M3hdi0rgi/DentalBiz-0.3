
import { Appointment, OpenSlot } from '../types';
import { DBService } from './db';
import { WhatsAppService } from './whatsapp';

interface OrchestrationResult {
  success: boolean;
  message: string;
}

export class SchedulingOrchestrator {
  /**
   * High-level business logic to handle a cancellation and attempt to fill the slot
   * from the prioritized waiting list.
   */
  static async handleCancellationAndNotify(cancelledAppointment: Appointment): Promise<OrchestrationResult> {
    // 1. Mark the appointment as cancelled in the database
    DBService.updateAppointmentStatus(cancelledAppointment.id, 'CANCELLED');

    // 2. Find a suitable replacement from the waiting list
    const waitingList = DBService.getWaitingList();
    const candidate = waitingList.find(entry => entry.doctorId === cancelledAppointment.doctorId);

    if (!candidate) {
      // Create an open slot record
      const openSlot: OpenSlot = {
        id: `OS-${Math.random().toString(36).substr(2, 9)}`,
        doctorId: cancelledAppointment.doctorId,
        startTime: cancelledAppointment.startTime,
        endTime: cancelledAppointment.endTime,
        createdAt: new Date().toISOString()
      };
      DBService.addOpenSlot(openSlot);

      return { 
        success: false, 
        message: 'Slot opened & logged. No waiting list matches found.' 
      };
    }

    // 3. Trigger a (simulated) notification to the high-priority patient
    try {
      await WhatsAppService.sendWaitingListOffer(
        candidate.phone,
        candidate.patientName,
        new Date(cancelledAppointment.startTime).toLocaleString()
      );
      
      // 4. Update waiting list entry status
      DBService.updateWaitingListEntryStatus(candidate.id, 'offered');

      return {
        success: true,
        message: `Slot offered to ${candidate.patientName}. Their status is now 'Offered'.`
      };

    } catch (error) {
      console.error("[Orchestrator] Failed to send WhatsApp offer:", error);
      return {
        success: false,
        message: 'Failed to notify waiting list patient due to an error.'
      };
    }
  }
}
