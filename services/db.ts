
import { Patient, Appointment, Doctor, WaitingListEntry, ToothStatus, TreatmentPlan, AuditLog, BillingRecord, PerioRecord, PracticeProfile, AppointmentStatus, Staff, OpenSlot, Service, ClinicalEncounter, Transaction, Laboratory, LabCase as LabCaseType, WhatsAppMessage, WhatsAppMessageStatus } from '../types';
import { EncryptionService } from './encryption';

export interface ClinicalImage {
  id: string;
  url: string;
  type: 'X-Ray' | 'Intraoral' | 'Portrait';
  date: string;
  notes: string;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  date: string;
  provider: string;
  note: string;
}

// LabCase moved to types.ts

export interface HistoryEvent {
  id: string;
  date: string;
  type: 'appointment' | 'billing' | 'note' | 'encounter';
  title: string;
  description: string;
  meta?: any;
}

const STORAGE_KEYS = {
  PATIENTS: 'nexus_patients',
  DOCTORS: 'nexus_doctors',
  APPOINTMENTS: 'nexus_appointments',
  WAITING_LIST: 'nexus_waiting_list',
  CLINICAL_NOTES: 'nexus_clinical_notes',
  AUDIT_LOGS: 'nexus_audit_logs',
  BILLING: 'nexus_billing',
  PERIO: 'nexus_perio_records',
  PRACTICE_PROFILE: 'nexus_practice_profile',
  STAFF: 'nexus_staff',
  OPEN_SLOTS: 'nexus_open_slots',
  SERVICES: 'nexus_services',
  ENCOUNTERS: 'nexus_encounters',
  IMAGING: 'nexus_imaging',
  LAB_CASES: 'nexus_lab_cases',
  LABS: 'nexus_laboratories',
  TRANSACTIONS: 'nexus_transactions',
  MESSAGES: 'nexus_messages',
};

export class DBService {
  private static cache: Record<string, any> = {};
  private static listeners: Array<(event: string) => void> = [];
  private static seeded = false;

  private static getCached<T>(key: string, fallback: string = '[]'): T {
    if (this.cache[key]) return this.cache[key];
    const raw = localStorage.getItem(key);
    const parsed = JSON.parse(raw || fallback);
    this.cache[key] = parsed;
    return parsed;
  }

  private static setCached(key: string, data: any) {
    this.cache[key] = data;
    localStorage.setItem(key, JSON.stringify(data));
  }

  private static clearCache() {
    this.cache = {};
  }

  static onChange(callback: (event: string) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private static notify(event: string) {
    this.listeners.forEach(l => l(event));
  }

  private static init() {
    if (this.seeded) return;
    const isSeeded = localStorage.getItem('nexus_db_mock_seeded_ma_v1');
    if (isSeeded) {
      this.seeded = true;
      return;
    }

    // --- SEED DATA (MOROCCO CONTEXT) ---

    // 1. Doctors
    const doctors: Doctor[] = [
      {
        id: 'DOC1', name: 'Dr. Karim Tazi', email: 'karim.tazi@nexus.ma',
        workingHours: { start: '09:00', end: '18:00', lunch: { start: '13:00', end: '14:30' } },
        bufferTime: 15, holidays: [], unavailableSlots: []
      },
      {
        id: 'DOC2', name: 'Dr. Leila Berrada', email: 'leila.berrada@nexus.ma',
        workingHours: { start: '09:00', end: '17:00', lunch: { start: '12:30', end: '13:30' } },
        bufferTime: 15, holidays: [], unavailableSlots: []
      },
      {
        id: 'DOC3', name: 'Dr. Omar Idrissi (Ortho)', email: 'omar.idrissi@nexus.ma',
        workingHours: { start: '10:00', end: '19:00', lunch: { start: '14:00', end: '15:00' } },
        bufferTime: 20, holidays: [], unavailableSlots: []
      }
    ];

    // 2. Services (Prices in MAD)
    const services: Service[] = [
      { id: 'SVC-001', name: 'Consultation', type: 'Diagnostic', productCode: 'D0150', duration: 30, price: 300, description: 'Consultation complète et diagnostic', status: 'active', assignedDoctorIds: ['DOC1', 'DOC2'], clinicId: 'MAIN' },
      { id: 'SVC-002', name: 'Détartrage', type: 'Preventive', productCode: 'D1110', duration: 45, price: 500, description: 'Nettoyage et polissage', status: 'active', assignedDoctorIds: ['DOC1', 'DOC2'], clinicId: 'MAIN' },
      { id: 'SVC-003', name: 'Composite 1 Face', type: 'Restorative', productCode: 'D2391', duration: 45, price: 700, description: 'Restauration composite - une face', status: 'active', assignedDoctorIds: ['DOC1', 'DOC2'], clinicId: 'MAIN' },
      { id: 'SVC-004', name: 'Couronne Zircone', type: 'Restorative', productCode: 'D2740', duration: 90, price: 3500, description: 'Couronne en zircone', status: 'active', assignedDoctorIds: ['DOC1'], clinicId: 'MAIN' },
      { id: 'SVC-005', name: 'Traitement Canalaire (Molaire)', type: 'Surgical', productCode: 'D3330', duration: 90, price: 2500, description: 'Dévitalisation molaire', status: 'active', assignedDoctorIds: ['DOC1'], clinicId: 'MAIN' },
      { id: 'SVC-006', name: 'Invisalign Consult', type: 'Orthodontic', productCode: 'D9310', duration: 30, price: 0, description: 'Consultation aligneurs transparents', status: 'active', assignedDoctorIds: ['DOC3'], clinicId: 'MAIN' },
    ];

    // 3. Patients
    const patients: Patient[] = [
      { id: 'P1', firstName: 'Amine', lastName: 'Harraki', email: 'amine.h@gmail.com', phone: '+212 661-123456', birthDate: '1985-04-12', gender: 'Male', address: '12 Bd d\'Anfa, Casablanca', medicalAlerts: ['Allergie Pénicilline'], lastVisit: '2023-11-10', odontogram: [], balance: 1200, status: 'active', cnic: 'BH123456', insurance: { provider: 'CNOPS', memberId: '998-877', groupNumber: 'GRP-001' } },
      { id: 'P2', firstName: 'Kenza', lastName: 'Bennani', email: 'kenza.b@yahoo.fr', phone: '+212 662-987654', birthDate: '1990-08-22', gender: 'Female', address: '45 Rue des Far, Rabat', medicalAlerts: [], lastVisit: '2024-01-15', odontogram: [], balance: 0, status: 'active', insurance: { provider: 'CNSS', memberId: '112233445', groupNumber: 'GRP-002' } },
      { id: 'P3', firstName: 'Yassine', lastName: 'El Alami', email: 'y.alami@company.ma', phone: '+212 663-112233', birthDate: '1978-12-05', gender: 'Male', address: 'Av. Mohammed VI, Marrakech', medicalAlerts: ['Hypertension'], lastVisit: '2023-10-01', odontogram: [], balance: 4500, status: 'active', insurance: { provider: 'AXA Assurance', memberId: 'AX-9988', groupNumber: 'AX-GRP' } },
      { id: 'P4', firstName: 'Meryem', lastName: 'Chraibi', email: 'm.chraibi@post.ma', phone: '+212 664-445566', birthDate: '1982-05-18', gender: 'Female', address: 'Res. Al Andalous, Tangier', medicalAlerts: [], lastVisit: '2024-02-20', odontogram: [], balance: 0, status: 'active', insurance: { provider: 'Wafa Assurance', memberId: 'WF-7766', groupNumber: 'WF-GRP' } },
      { id: 'P5', firstName: 'Hicham', lastName: 'Fassi', email: 'hicham.f@start.ma', phone: '+212 665-778899', birthDate: '1995-03-30', gender: 'Male', address: '22 Rue Fes, Fes', medicalAlerts: ['Allergie Latex'], lastVisit: '2024-03-10', odontogram: [], balance: 750, status: 'active', insurance: { provider: 'Sanlam', memberId: 'SA-1122', groupNumber: 'SA-GRP' } },
    ];

    // 4. Appointments (Recent & Future)
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(new Date().getTime() + 86400000).toISOString().split('T')[0];
    const yesterday = new Date(new Date().getTime() - 86400000).toISOString().split('T')[0];

    const appointments: Appointment[] = [
      // Today
      { id: 'APT-101', patientId: 'P1', patientName: 'Amine Harraki', doctorId: 'DOC1', startTime: `${today}T09:00:00`, endTime: `${today}T10:00:00`, type: 'Détartrage', serviceId: 'SVC-002', status: 'COMPLETED' },
      { id: 'APT-102', patientId: 'P2', patientName: 'Kenza Bennani', doctorId: 'DOC1', startTime: `${today}T10:30:00`, endTime: `${today}T11:30:00`, type: 'Consultation', serviceId: 'SVC-001', status: 'IN_CHAIR' },
      { id: 'APT-103', patientId: 'P3', patientName: 'Yassine El Alami', doctorId: 'DOC2', startTime: `${today}T14:00:00`, endTime: `${today}T15:30:00`, type: 'Couronne Zircone', serviceId: 'SVC-004', status: 'ARRIVED' },
      { id: 'APT-104', patientId: 'P4', patientName: 'Meryem Chraibi', doctorId: 'DOC3', startTime: `${today}T11:00:00`, endTime: `${today}T11:30:00`, type: 'Invisalign Consult', serviceId: 'SVC-006', status: 'CONFIRMED' },
      // Tomorrow
      { id: 'APT-105', patientId: 'P5', patientName: 'Hicham Fassi', doctorId: 'DOC1', startTime: `${tomorrow}T09:00:00`, endTime: `${tomorrow}T10:00:00`, type: 'Détartrage', serviceId: 'SVC-002', status: 'CONFIRMED' },
      // Yesterday (History)
      { id: 'APT-100', patientId: 'P1', patientName: 'Amine Harraki', doctorId: 'DOC1', startTime: `${yesterday}T14:00:00`, endTime: `${yesterday}T15:00:00`, type: 'Composite 1 Face', serviceId: 'SVC-003', status: 'COMPLETED' },
    ];

    // 5. Clinical Notes
    const notes: ClinicalNote[] = [
      { id: 'NOTE-001', patientId: 'P1', date: yesterday, provider: 'Dr. Karim Tazi', note: 'Patient présente une sensibilité sur #30. Composite OD placé. Instructions d\'hygiène données.' },
      { id: 'NOTE-002', patientId: 'P3', date: '2023-10-01', provider: 'Dr. Leila Berrada', note: 'Urgence. Dent #14 fracturée. Obturation temporaire. Couronne recommandée.' }
    ];

    // 6. Lab Cases (Mocked with old structure for now, will be updated by init)
    const labs: Laboratory[] = [
      { id: 'LAB-001', name: 'Apex Dental Lab', phone: '+212 522-112233', email: 'orders@apexdental.ma', address: 'Casablanca, Technopark', services: ['Crowns', 'Bridges'], status: 'active' },
      { id: 'LAB-002', name: 'Crystal Digital Labs', phone: '+212 537-445566', email: 'lab@crystal.ma', address: 'Rabat, Agdal', services: ['Implants', 'Orthodontics'], status: 'active' }
    ];

    const labCases: any[] = [
      { id: 'LAB-201', patientName: 'Yassine El Alami', patientId: 'P3', item: 'Couronne Zircone #14', itemType: 'crown', labId: 'LAB-001', labName: 'Apex Dental Lab', sentDate: '2024-05-15', dueDate: '2024-05-25', status: 'production', shade: 'A2' },
      { id: 'LAB-202', patientName: 'Kenza Bennani', patientId: 'P2', item: 'Gouttière', itemType: 'ortho', labId: 'LAB-002', labName: 'Crystal Digital Labs', sentDate: '2024-05-20', dueDate: '2024-05-30', status: 'sent', shade: 'Clear' }
    ];

    // 7. Staff
    const staff: Staff[] = [
      { id: 'STF-1', name: 'Houda El Gabsi', role: 'Aboulkacem', email: 'houda@nexus.ma', status: 'active', photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Houda' },
      { id: 'STF-2', name: 'Rachid Benkirane', role: 'Office Manager', email: 'rachid@nexus.ma', status: 'active', photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rachid' },
      { id: 'STF-3', name: 'Samia Tazi', role: 'Assistant', email: 'samia@nexus.ma', status: 'active', photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Samia' },
    ];

    // 8. Billing
    const billing: BillingRecord[] = [
      { id: 'INV-501', appointmentId: 'APT-100', patientId: 'P1', patientName: 'Amine Harraki', procedureName: 'Composite 1 Face', date: yesterday, totalAmount: 700, insurancePortion: 490, patientPortion: 210, paidAmount: 0, status: 'pending', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], claimStatus: 'unsubmitted' },
      { id: 'INV-500', appointmentId: 'OLD-1', patientId: 'P3', patientName: 'Yassine El Alami', procedureName: 'Urgence', date: '2023-10-01', totalAmount: 500, insurancePortion: 0, patientPortion: 500, paidAmount: 200, status: 'partial', dueDate: '2023-11-01', claimStatus: 'denied' }
    ];

    // Save all to localStorage via cache
    this.setCached(STORAGE_KEYS.DOCTORS, doctors);
    this.setCached(STORAGE_KEYS.SERVICES, services);
    this.setCached(STORAGE_KEYS.PATIENTS, patients.map(p => EncryptionService.protectPatient(p)));
    this.setCached(STORAGE_KEYS.APPOINTMENTS, appointments);
    this.setCached(STORAGE_KEYS.CLINICAL_NOTES, notes);
    this.setCached(STORAGE_KEYS.LAB_CASES, labCases);
    this.setCached(STORAGE_KEYS.LABS, labs);
    this.setCached(STORAGE_KEYS.STAFF, staff);
    this.setCached(STORAGE_KEYS.BILLING, billing);

    // Practice Profile
    this.setCached(STORAGE_KEYS.PRACTICE_PROFILE, {
      name: 'Nexus Dental Maroc',
      address: '150 Boulevard d\'Anfa, Casablanca',
      phone: '+212 522-998877',
      email: 'contact@nexus-maroc.ma',
      taxId: 'ICE: 001122334455',
      currency: 'MAD',
      businessHours: [
        { day: 'Monday', isOpen: true, open: '09:00', close: '19:00' },
        { day: 'Tuesday', isOpen: true, open: '09:00', close: '19:00' },
        { day: 'Wednesday', isOpen: true, open: '09:00', close: '19:00' },
        { day: 'Thursday', isOpen: true, open: '09:00', close: '19:00' },
        { day: 'Friday', isOpen: true, open: '09:00', close: '12:30' },
        { day: 'Saturday', isOpen: true, open: '09:00', close: '14:00' },
        { day: 'Sunday', isOpen: false, open: '00:00', close: '00:00' },
      ],
      socials: { facebook: 'nexusdental', instagram: 'nexusdental' }
    });

    localStorage.setItem('nexus_db_mock_seeded_ma_v1', 'true');
    this.seeded = true;
    console.log("NexusBiz: Mock Database MA V1 Seeded Successfully.");
  }

  private static logAction(action: 'CREATE' | 'UPDATE' | 'DELETE', resource: string, resourceId: string, newValue?: any, oldValue?: any) {
    const all = this.getAuditLogs();
    const log: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      userId: 'SYSTEM_ADMIN',
      action, resource, resourceId,
      newValue: newValue ? JSON.parse(JSON.stringify(newValue)) : undefined,
      oldValue: oldValue ? JSON.parse(JSON.stringify(oldValue)) : undefined,
    };
    all.push(log);
    this.setCached(STORAGE_KEYS.AUDIT_LOGS, all);
  }

  static getPatients(): Patient[] {
    this.init();
    // Special handling for patients because of decryption
    const cacheKey = `${STORAGE_KEYS.PATIENTS}_exposed`;
    if (this.cache[cacheKey]) return this.cache[cacheKey];

    const raw = this.getCached<any[]>(STORAGE_KEYS.PATIENTS);
    const exposed = raw.map((p: any) => EncryptionService.exposePatient(p));
    this.cache[cacheKey] = exposed;
    return exposed;
  }

  static getPatientById(id: string): Patient | undefined {
    return this.getPatients().find(p => p.id === id);
  }

  static savePatient(patient: Patient) {
    if (patient.phone && !/^[+0-9\s().-]+$/.test(patient.phone)) {
      throw new Error("Invalid phone number format.");
    }
    if (patient.email && !/^\S+@\S+\.\S+$/.test(patient.email)) {
      throw new Error("Invalid email format.");
    }

    const patients = this.getPatients();
    const index = patients.findIndex(p => p.id === patient.id);
    if (index >= 0) {
      const oldValue = patients[index];
      patients[index] = patient;
      this.logAction('UPDATE', 'Patient', patient.id, patient, oldValue);
    } else {
      patients.push(patient);
      this.logAction('CREATE', 'Patient', patient.id, patient);
    }
    // Update both raw and exposed cache
    const protectedPatients = patients.map(p => EncryptionService.protectPatient(p));
    this.setCached(STORAGE_KEYS.PATIENTS, protectedPatients);
    this.cache[`${STORAGE_KEYS.PATIENTS}_exposed`] = patients;
    this.notify('PATIENTS_UPDATED');
  }

  static deletePatient(id: string) {
    // Integrity check
    const apps = this.getAppointments();
    const hasFutureApps = apps.some(a => a.patientId === id && a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && new Date(a.startTime) > new Date());

    if (hasFutureApps) {
      throw new Error("Cannot archive patient with active future appointments. Please reschedule or cancel them first.");
    }

    const patients = this.getPatients();
    const patientToDelete = patients.find(p => p.id === id);
    if (patientToDelete) {
      const remainingPatients = patients.filter(p => p.id !== id);
      const protectedRemaining = remainingPatients.map(p => EncryptionService.protectPatient(p));
      this.setCached(STORAGE_KEYS.PATIENTS, protectedRemaining);
      this.cache[`${STORAGE_KEYS.PATIENTS}_exposed`] = remainingPatients;
      this.logAction('DELETE', 'Patient', id, undefined, patientToDelete);
      this.notify('PATIENTS_UPDATED');
    }
  }

  static getAppointments(): Appointment[] {
    this.init();
    return this.getCached<Appointment[]>(STORAGE_KEYS.APPOINTMENTS);
  }

  static saveAppointment(app: Appointment) {
    // Business Logic Validation
    const start = new Date(app.startTime);
    const end = new Date(app.endTime);
    const now = new Date();

    if (start < now && ['PENDING', 'CONFIRMED'].includes(app.status)) {
      throw new Error("Cannot schedule an appointment in the past.");
    }

    if (end <= start) {
      throw new Error("End time must be after start time.");
    }

    // Check for double-booking (excluding self if updating)
    if (this.checkConflict(app.doctorId, start, end, app.id)) {
      throw new Error("Double-booking alert! There is already an appointment at this time for this provider.");
    }

    const apps = this.getAppointments();
    const index = apps.findIndex(a => a.id === app.id);
    if (index >= 0) {
      const oldValue = apps[index];
      apps[index] = app;
      this.logAction('UPDATE', 'Appointment', app.id, app, oldValue);
    } else {
      apps.push(app);
      this.logAction('CREATE', 'Appointment', app.id, app);
    }
    this.setCached(STORAGE_KEYS.APPOINTMENTS, apps);
    this.notify('APPOINTMENTS_UPDATED');
  }

  static updateAppointmentStatus(id: string, status: AppointmentStatus) {
    const apps = this.getAppointments();
    const apt = apps.find(a => a.id === id);
    if (apt) {
      apt.status = status;
      this.saveAppointment(apt);
    }
  }

  static checkConflict(doctorId: string, start: Date, end: Date, excludeId?: string): boolean {
    const apps = this.getAppointments();
    return apps.some(a => {
      if (a.id === excludeId || a.doctorId !== doctorId || a.status === 'CANCELLED') return false;
      const aStart = new Date(a.startTime);
      const aEnd = new Date(a.endTime);
      return (start < aEnd && end > aStart);
    });
  }

  static getOpenSlots(): OpenSlot[] {
    return this.getCached<OpenSlot[]>(STORAGE_KEYS.OPEN_SLOTS);
  }

  static addOpenSlot(slot: OpenSlot) {
    const slots = this.getOpenSlots();
    slots.push(slot);
    this.setCached(STORAGE_KEYS.OPEN_SLOTS, slots);
  }

  static deleteOpenSlot(id: string) {
    const slots = this.getOpenSlots().filter(s => s.id !== id);
    this.setCached(STORAGE_KEYS.OPEN_SLOTS, slots);
  }

  static saveEncounter(encounter: ClinicalEncounter) {
    const encounters = this.getEncounters();
    encounters.push(encounter);
    this.setCached(STORAGE_KEYS.ENCOUNTERS, encounters);
    this.logAction('CREATE', 'ClinicalEncounter', encounter.id, encounter);
    this.notify('ENCOUNTERS_UPDATED');

    // Auto-generate invoice if completed
    if (encounter.status === 'completed') {
      const billing: BillingRecord = {
        id: `B-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        appointmentId: 'DIRECT',
        patientId: encounter.patientId,
        patientName: 'Encounter Billing',
        procedureName: encounter.diagnosis || 'Clinical Services',
        date: encounter.date,
        totalAmount: 150, // Default fee
        insurancePortion: 120,
        patientPortion: 30,
        paidAmount: 0,
        status: 'pending',
        dueDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
      this.saveBillingRecord(billing);
    }
  }

  static getEncounters(): ClinicalEncounter[] {
    return this.getCached<ClinicalEncounter[]>(STORAGE_KEYS.ENCOUNTERS);
  }

  static getClinicalNotes(): ClinicalNote[] {
    return this.getCached<ClinicalNote[]>(STORAGE_KEYS.CLINICAL_NOTES);
  }

  static getBillingRecords(): BillingRecord[] {
    return this.getCached<BillingRecord[]>(STORAGE_KEYS.BILLING);
  }

  static saveBillingRecord(record: BillingRecord) {
    const records = this.getBillingRecords();
    const idx = records.findIndex(r => r.id === record.id);
    if (idx >= 0) records[idx] = record;
    else records.push(record);
    this.setCached(STORAGE_KEYS.BILLING, records);
    this.notify('BILLING_UPDATED');
  }

  static updateClaimStatus(recordId: string, status: BillingRecord['claimStatus']) {
    const records = this.getBillingRecords();
    const record = records.find(r => r.id === recordId);
    if (record) {
      record.claimStatus = status;
      this.setCached(STORAGE_KEYS.BILLING, records);
      this.notify('BILLING_UPDATED');
    }
  }

  static getTransactions(): Transaction[] {
    return this.getCached<Transaction[]>(STORAGE_KEYS.TRANSACTIONS);
  }

  static saveTransaction(transaction: Transaction) {
    const transactions = this.getTransactions();
    transactions.push(transaction);
    this.setCached(STORAGE_KEYS.TRANSACTIONS, transactions);
    this.logAction('CREATE', 'Transaction', transaction.id, transaction);
    this.notify('TRANSACTIONS_UPDATED');
  }

  static updateOdontogram(patientId: string, toothNumber: number, surface: string, status: ToothStatus) {
    const patient = this.getPatientById(patientId);
    if (!patient) return;
    if (!patient.odontogram) patient.odontogram = [];
    let tooth = patient.odontogram.find(t => t.number === toothNumber);
    if (!tooth) {
      tooth = { number: toothNumber, surfaces: { occlusal: ToothStatus.HEALTHY, buccal: ToothStatus.HEALTHY, lingual: ToothStatus.HEALTHY, mesial: ToothStatus.HEALTHY, distal: ToothStatus.HEALTHY } };
      patient.odontogram.push(tooth);
    }
    if (surface === 'overall') tooth.overallStatus = status;
    else (tooth.surfaces as any)[surface] = status;
    this.savePatient(patient);
    this.notify('PATIENTS_UPDATED');
  }

  static getAuditLogs(): AuditLog[] {
    return this.getCached<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS);
  }

  static getPracticeProfile(): PracticeProfile {
    this.init();
    return this.getCached<PracticeProfile>(STORAGE_KEYS.PRACTICE_PROFILE, '{}');
  }

  static savePracticeProfile(profile: PracticeProfile) {
    this.setCached(STORAGE_KEYS.PRACTICE_PROFILE, profile);
    this.logAction('UPDATE', 'PracticeProfile', 'MAIN', profile);
    this.notify('PRACTICE_PROFILE_UPDATED');
  }

  static getDoctors(): Doctor[] {
    this.init();
    return this.getCached<Doctor[]>(STORAGE_KEYS.DOCTORS);
  }

  static saveDoctors(doctors: Doctor[]) {
    const currentDoctors = this.getDoctors();
    const apps = this.getAppointments();

    // Check if any doctor is being removed
    const removedDoctors = currentDoctors.filter(cd => !doctors.find(d => d.id === cd.id));

    for (const doc of removedDoctors) {
      const hasFutureApps = apps.some(a => a.doctorId === doc.id && a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && new Date(a.startTime) > new Date());
      if (hasFutureApps) {
        throw new Error(`Cannot remove doctor ${doc.name} with active future appointments. Please reschedule or cancel them first.`);
      }
    }

    this.setCached(STORAGE_KEYS.DOCTORS, doctors);
    this.notify('DOCTORS_UPDATED');
  }

  static getStaff(): Staff[] {
    return this.getCached<Staff[]>(STORAGE_KEYS.STAFF);
  }

  static saveStaff(staff: Staff) {
    const list = this.getStaff();
    const idx = list.findIndex(s => s.id === staff.id);
    if (idx >= 0) list[idx] = staff;
    else list.push(staff);
    this.setCached(STORAGE_KEYS.STAFF, list);
    this.notify('STAFF_UPDATED');
  }

  static deleteStaff(id: string) {
    const list = this.getStaff().filter(s => s.id !== id);
    this.setCached(STORAGE_KEYS.STAFF, list);
    this.notify('STAFF_UPDATED');
  }

  static getServices(): Service[] {
    return this.getCached<Service[]>(STORAGE_KEYS.SERVICES);
  }

  static saveService(service: Service) {
    const services = this.getServices();
    const idx = services.findIndex(s => s.id === service.id);
    if (idx >= 0) services[idx] = service;
    else services.push(service);
    this.setCached(STORAGE_KEYS.SERVICES, services);
    this.notify('SERVICES_UPDATED');
  }

  static deleteService(id: string) {
    const apps = this.getAppointments();
    const hasLinkedApps = apps.some(a => a.serviceId === id && a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && new Date(a.startTime) > new Date());

    if (hasLinkedApps) {
      throw new Error("Cannot delete service linked to active future appointments.");
    }

    const services = this.getServices().filter(s => s.id !== id);
    this.setCached(STORAGE_KEYS.SERVICES, services);
    this.notify('SERVICES_UPDATED');
  }

  static getTreatmentPlans(patientId: string): TreatmentPlan[] {
    const patient = this.getPatientById(patientId);
    return patient?.treatmentPlans || [];
  }

  static saveTreatmentPlan(patientId: string, plan: TreatmentPlan) {
    const patient = this.getPatientById(patientId);
    if (patient) {
      if (!patient.treatmentPlans) patient.treatmentPlans = [];
      const idx = patient.treatmentPlans.findIndex(p => p.id === plan.id);
      if (idx >= 0) patient.treatmentPlans[idx] = plan;
      else patient.treatmentPlans.push(plan);
      this.savePatient(patient);
    }
  }

  static updateMedicalAlerts(patientId: string, alerts: string[]) {
    const patient = this.getPatientById(patientId);
    if (patient) {
      patient.medicalAlerts = alerts;
      this.savePatient(patient);
    }
  }

  static addClinicalNote(patientId: string, noteData: { date: string, provider: string, note: string }) {
    const notes = this.getClinicalNotes();
    const newNote: ClinicalNote = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      ...noteData
    };
    notes.push(newNote);
    this.setCached(STORAGE_KEYS.CLINICAL_NOTES, notes);
    this.logAction('CREATE', 'ClinicalNote', newNote.id, newNote);
    this.notify('ENCOUNTERS_UPDATED');
  }

  static getClinicalHistory(patientId: string): HistoryEvent[] {
    const encounters = this.getEncounters().filter(e => e.patientId === patientId);
    const notes = this.getClinicalNotes().filter(n => n.patientId === patientId);
    const appointments = this.getAppointments().filter(a => a.patientId === patientId);
    const billing = this.getBillingRecords().filter(b => b.patientId === patientId);

    const history: HistoryEvent[] = [
      ...encounters.map(e => ({
        id: e.id,
        date: e.date,
        type: 'encounter' as const,
        title: `Clinical Encounter`,
        description: `${e.diagnosis || 'Checkup'}\n${e.treatmentPlan || ''}`,
        meta: e
      })),
      ...notes.map(n => ({
        id: n.id,
        date: n.date,
        type: 'note' as const,
        title: `Note by ${n.provider}`,
        description: n.note,
        meta: n
      })),
      ...appointments.map(a => ({
        id: a.id,
        date: a.startTime.split('T')[0],
        type: 'appointment' as const,
        title: `Appointment: ${a.type}`,
        description: `Provider: ${this.getDoctors().find(d => d.id === a.doctorId)?.name || 'Unknown'}\nStatus: ${a.status}`,
        meta: a
      })),
      ...billing.map(b => ({
        id: b.id,
        date: b.date,
        type: 'billing' as const,
        title: `Invoice #${b.id}`,
        description: `${b.procedureName} - Total: $${b.totalAmount} (Paid: $${b.paidAmount})`,
        meta: b
      }))
    ];

    return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static getImages(patientId: string): ClinicalImage[] {
    const all = this.getCached<Record<string, ClinicalImage[]>>(STORAGE_KEYS.IMAGING, '{}');
    return all[patientId] || [];
  }

  static saveImages(patientId: string, images: ClinicalImage[]) {
    const all = this.getCached<Record<string, ClinicalImage[]>>(STORAGE_KEYS.IMAGING, '{}');
    all[patientId] = images;
    this.setCached(STORAGE_KEYS.IMAGING, all);
    this.notify('PATIENTS_UPDATED');
  }

  static getPerioRecords(patientId: string): PerioRecord[] {
    const all = this.getCached<PerioRecord[]>(STORAGE_KEYS.PERIO);
    return all.filter((r: PerioRecord) => r.patientId === patientId);
  }

  static savePerioRecord(patientId: string, record: PerioRecord) {
    const globalAll = this.getCached<PerioRecord[]>(STORAGE_KEYS.PERIO);
    globalAll.push(record);
    this.setCached(STORAGE_KEYS.PERIO, globalAll);
    this.notify('PATIENTS_UPDATED');
  }

  static getRecallList(): Patient[] {
    const patients = this.getPatients();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    return patients.filter(p => {
      if (!p.lastVisit) return true;
      return new Date(p.lastVisit) < sixMonthsAgo;
    });
  }

  static getWaitingList(): WaitingListEntry[] {
    return this.getCached<WaitingListEntry[]>(STORAGE_KEYS.WAITING_LIST);
  }

  static updateWaitingListEntryStatus(entryId: string, status: 'waiting' | 'offered') {
    const list = this.getWaitingList();
    const entry = list.find(e => e.id === entryId);
    if (entry) {
      entry.status = status;
      this.setCached(STORAGE_KEYS.WAITING_LIST, list);
      this.notify('WAITING_LIST_UPDATED');
    }
  }

  static getLabs(): Laboratory[] {
    this.init();
    return this.getCached<Laboratory[]>(STORAGE_KEYS.LABS);
  }

  static saveLab(lab: Laboratory) {
    const labs = this.getLabs();
    const index = labs.findIndex(l => l.id === lab.id);
    if (index >= 0) labs[index] = lab;
    else labs.push(lab);
    this.setCached(STORAGE_KEYS.LABS, labs);
    this.notify('LABS_UPDATED');
  }

  static getLabCases(): LabCaseType[] {
    return this.getCached<LabCaseType[]>(STORAGE_KEYS.LAB_CASES);
  }

  static saveLabCase(labCase: LabCaseType) {
    const cases = this.getLabCases();
    const index = cases.findIndex(c => c.id === labCase.id);
    if (index !== -1) {
      cases[index] = labCase;
      this.logAction('UPDATE', 'LabCase', labCase.id, labCase);
    } else {
      cases.push(labCase);
      this.logAction('CREATE', 'LabCase', labCase.id, labCase);
    }
    this.setCached(STORAGE_KEYS.LAB_CASES, cases);
    this.notify('LAB_CASES_UPDATED');
  }

  static updateLabCase(updatedCase: LabCaseType) {
    this.saveLabCase(updatedCase);
  }

  static getARAgingReport() {
    const billing = this.getBillingRecords().filter(r => r.status !== 'paid' && r.status !== 'voided');
    const now = new Date();
    const report = { current: 0, thirty: 0, sixty: 0, ninetyPlus: 0 };

    billing.forEach(r => {
      const invoiceDate = new Date(r.date);
      const diffTime = Math.abs(now.getTime() - invoiceDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const outstanding = (r.totalAmount - r.paidAmount);

      if (diffDays <= 30) report.current += outstanding;
      else if (diffDays <= 60) report.thirty += outstanding;
      else if (diffDays <= 90) report.sixty += outstanding;
      else report.ninetyPlus += outstanding;
    });
    return report;
  }

  // Communications / WhatsApp
  static getMessages(): WhatsAppMessage[] {
    return this.getCached<WhatsAppMessage[]>(STORAGE_KEYS.MESSAGES);
  }

  static saveMessage(message: WhatsAppMessage) {
    const messages = this.getMessages();
    const idx = messages.findIndex(m => m.id === message.id);
    if (idx >= 0) {
      messages[idx] = message;
    } else {
      messages.push(message);
    }
    this.setCached(STORAGE_KEYS.MESSAGES, messages);
    this.logAction('CREATE', 'Message', message.id, message);
    this.notify('MESSAGES_UPDATED');
  }

  static updateMessageStatus(id: string, status: WhatsAppMessageStatus) {
    const messages = this.getMessages();
    const message = messages.find(m => m.id === id);
    if (message) {
      message.status = status;
      if (status === 'sent') message.sentAt = new Date().toISOString();
      if (status === 'delivered') message.deliveredAt = new Date().toISOString();
      if (status === 'read') message.readAt = new Date().toISOString();
      this.setCached(STORAGE_KEYS.MESSAGES, messages);
      this.notify('MESSAGES_UPDATED');
    }
  }
}
