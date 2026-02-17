
import { Appointment, Language } from '../types';
import { DBService } from './db';

export class WhatsAppService {
  /**
   * Automated 24h Confirmation Trigger
   */
  static async sendConfirmationRequest(appointment: Appointment, lang: Language) {
    console.log(`[WhatsApp] Sending 24h Confirmation to ${appointment.patientName}`);
    
    const messages = {
      [Language.EN]: `Hi ${appointment.patientName}, please confirm your dental appointment for tomorrow at ${new Date(appointment.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
      [Language.FR]: `Bonjour ${appointment.patientName}, veuillez confirmer votre rendez-vous dentaire pour demain à ${new Date(appointment.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
    };

    // Simulated API call returning a conversation ID
    return `wa_conf_${appointment.id}`;
  }

  /**
   * Offer slot to waiting list
   */
  static async sendWaitingListOffer(phone: string, patientName: string, slotTime: string) {
    console.log(`[WhatsApp] Offering open slot to ${patientName} for ${slotTime}`);
    // Simulate successful outreach
    return true;
  }
}
