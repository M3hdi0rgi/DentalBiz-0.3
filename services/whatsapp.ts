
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
      [Language.FR]: `Bonjour ${appointment.patientName}, veuillez confirmer votre rendez-vous dentaire pour demain à ${new Date(appointment.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
      [Language.AR]: `مرحباً ${appointment.patientName}، يرجى تأكيد موعدك لطب الأسنان ليوم غد الساعة ${new Date(appointment.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
    };

    // Simulated API call returning a conversation ID
    return `wa_conf_${appointment.id}`;
  }

  /**
   * Manual Reminder Trigger (Opens WhatsApp)
   */
  static triggerReminder(patientName: string, phone: string, startTime: string, lang: Language = Language.EN) {
    const timeStr = startTime ? new Date(startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    const dateStr = startTime ? new Date(startTime).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }) : '';

    const messages = {
      [Language.EN]: `Hi ${patientName}, this is a reminder for your dental appointment${startTime ? ` on ${dateStr} at ${timeStr}` : ''}. We look forward to seeing you!`,
      [Language.FR]: `Bonjour ${patientName}, ceci est un rappel pour votre rendez-vous dentaire${startTime ? ` le ${dateStr} à ${timeStr}` : ''}. Au plaisir de vous voir!`,
      [Language.AR]: `مرحباً ${patientName}، هذا تذكير بموعدك لطب الأسنان${startTime ? ` في ${dateStr} الساعة ${timeStr}` : ''}. نحن في انتظارك!`
    };

    const message = messages[lang] || messages[Language.EN];
    const encodedMessage = encodeURIComponent(message);
    const cleanPhone = phone.replace(/\D/g, '');

    // Format for Morocco if it starts with 0
    let formattedPhone = cleanPhone;
    if (cleanPhone.startsWith('0') && cleanPhone.length === 10) {
      formattedPhone = '212' + cleanPhone.substring(1);
    } else if (!cleanPhone.startsWith('212') && cleanPhone.length === 9) {
      formattedPhone = '212' + cleanPhone;
    }

    const url = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
    window.open(url, '_blank');
  }
}
