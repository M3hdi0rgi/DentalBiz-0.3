
import { Doctor, Appointment } from '../types';
import { DBService } from './db';

export class AvailabilityManager {
  /**
   * Checks if a specific time slot is valid for a doctor.
   * Reinforced with mandatory buffer time logic.
   */
  static isAvailable(doctorId: string, start: Date, end: Date, excludeId?: string): { available: boolean; reason?: string } {
    const doctors = DBService.getDoctors();
    const doc = doctors.find(d => d.id === doctorId);
    if (!doc) return { available: false, reason: "Doctor not found" };

    const timeString = (date: Date) => date.toTimeString().substring(0, 5);
    const dateString = (date: Date) => date.toISOString().split('T')[0];
    const sTime = timeString(start);
    const eTime = timeString(end);
    const dStr = dateString(start);

    // 1. Check Holidays
    if (doc.holidays.includes(dStr)) return { available: false, reason: "Public Holiday/Leave" };

    // 2. Check Working Hours
    if (sTime < doc.workingHours.start || eTime > doc.workingHours.end) {
      return { available: false, reason: "Outside working hours" };
    }

    // 3. Check Lunch Break
    if ((sTime < doc.workingHours.lunch.end && eTime > doc.workingHours.lunch.start)) {
      return { available: false, reason: "Lunch Break" };
    }

    // 4. Check Internal Conflicts & Buffer Time
    // A gap of `doc.bufferTime` is strictly required before and after any existing appointment
    const bufferMs = (doc.bufferTime || 0) * 60000;
    const apps = DBService.getAppointments();
    const conflict = apps.find(a => {
      if (a.id === excludeId || a.doctorId !== doctorId || a.status === 'CANCELLED') return false;
      const aStart = new Date(a.startTime).getTime();
      const aEnd = new Date(a.endTime).getTime();
      
      const requestedStart = start.getTime();
      const requestedEnd = end.getTime();

      // Check for overlap including buffer
      const overlaps = (requestedStart < (aEnd + bufferMs) && requestedEnd > (aStart - bufferMs));
      return overlaps;
    });

    if (conflict) return { available: false, reason: `Conflict with ${conflict.patientName} (includes ${doc.bufferTime}m buffer)` };

    return { available: true };
  }

  /**
   * Finds the next N available slots for a doctor starting from a specific date.
   */
  static findNextSlots(doctorId: string, startDate: Date, durationMinutes: number = 60, limit: number = 3): Date[] {
    const slots: Date[] = [];
    let current = new Date(startDate);
    current.setMinutes(0, 0, 0);

    const doc = DBService.getDoctors().find(d => d.id === doctorId);
    if (!doc) return [];

    while (slots.length < limit) {
      const end = new Date(current.getTime() + durationMinutes * 60000);
      const res = this.isAvailable(doctorId, current, end);
      
      if (res.available) {
        slots.push(new Date(current));
      }

      // Advance by 15 mins (increased granularity for dense scheduling)
      current.setMinutes(current.getMinutes() + 15);
      
      // If we go past working hours, move to next day
      if (current.toTimeString().substring(0, 5) > doc.workingHours.end) {
        current.setDate(current.getDate() + 1);
        current.setHours(parseInt(doc.workingHours.start.split(':')[0]), 0, 0, 0);
      }

      // Safety break: Don't look further than 60 days
      if (current.getTime() > startDate.getTime() + 60 * 24 * 60 * 60 * 1000) break;
    }

    return slots;
  }
}
