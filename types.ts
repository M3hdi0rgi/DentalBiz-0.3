
export interface Laboratory {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  services: string[]; // e.g., ["Crowns", "Bridges", "Orthodontics"]
  status: 'active' | 'inactive';
}

export interface LabCase {
  id: string;
  patientName: string;
  patientId: string;
  item: string;
  itemType: 'crown' | 'bridge' | 'denture' | 'implant' | 'ortho' | 'other';
  labId: string;
  labName: string;
  sentDate: string;
  dueDate: string;
  status: 'sent' | 'production' | 'shipped' | 'ready' | 'delivered' | 'returned';
  shade?: string;
  instructions?: string;
  cost?: number;
}

export enum Language {
  EN = 'en',
  FR = 'fr',
  AR = 'ar'
}

export enum ToothStatus {
  HEALTHY = 'healthy',
  CARIES = 'caries',
  FILLED = 'filled',
  CROWNED = 'crowned',
  EXTRACTED = 'extracted',
  IMPLANT = 'implant',
  PLANNED = 'planned',
  VENEER = 'veneer',
  PONTIC = 'pontic',
  WATCH = 'watch',
  SEALANT = 'sealant',
  BRIDGE = 'bridge',
  ROOT_CANAL = 'rct',
  POST_CORE = 'post_core',
  IMPACTED = 'impacted',
  FRACTURED = 'fractured',
  APICOECTOMY = 'apico'
}

export interface ToothState {
  number: number;
  surfaces: {
    occlusal: ToothStatus;
    buccal: ToothStatus;
    lingual: ToothStatus;
    mesial: ToothStatus;
    distal: ToothStatus;
  };
  overallStatus?: ToothStatus;
  conditions?: string[]; // Array for multi-state (e.g. RCT + Crown)
  notes?: string;
}

export interface PerioSite {
  probingDepth: number;
  recession: number;
  bleeding: boolean;
}

export interface PerioTooth {
  number: number;
  buccal: {
    disto: PerioSite;
    mid: PerioSite;
    mesio: PerioSite;
  };
  lingual: {
    disto: PerioSite;
    mid: PerioSite;
    mesio: PerioSite;
  };
  mobility: number; // 0-3
  furcation?: number; // 0-3
}

export interface PerioRecord {
  id: string;
  patientId: string;
  date: string;
  provider: string;
  teeth: PerioTooth[];
}

export interface InsuranceInfo {
  provider: string;
  memberId: string;
  groupNumber: string;
  planName?: string;
  coverageDetails?: string;
  lastVerified?: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
  address?: string;
  medicalAlerts: string[];
  odontogram: ToothState[];
  lastVisit: string;
  treatmentPlans?: TreatmentPlan[];
  balance?: number;
  insurance?: InsuranceInfo;
  cnic?: string;
  credentials?: string;
  status: 'active' | 'inactive';
}

export interface PlannedProcedure {
  id: string;
  code: string;
  description: string;
  tooth?: number;
  surface?: string;
  cost: number;
  status: 'planned' | 'accepted' | 'completed' | 'declined';
  datePlanned: string;
}

export interface PlanPhase {
  id: string;
  name: string;
  order: number;
  procedures: PlannedProcedure[];
}

export interface TreatmentPlan {
  id: string;
  name: string;
  dateCreated: string;
  status: 'draft' | 'active' | 'completed' | 'archived';
  phases: PlanPhase[];
  totalCost: number;
}

export interface BillingRecord {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  procedureName: string;
  date: string;
  totalAmount: number;
  insurancePortion: number;
  patientPortion: number;
  paidAmount: number;
  status: 'paid' | 'partial' | 'pending' | 'voided';
  dueDate: string;
  claimStatus?: 'unsubmitted' | 'sent' | 'adjudicated' | 'denied';
  voidReason?: string;
}

export interface Transaction {
  id: string;
  date: string;
  patientId: string;
  amount: number;
  method: 'card' | 'cash' | 'check' | 'transfer';
  reference?: string;
  invoiceId?: string; // Optional linkage to an invoice
  notes?: string;
}

export type AppointmentStatus = 'PENDING' | 'UNCONFIRMED' | 'CONFIRMED' | 'ARRIVED' | 'IN_CHAIR' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';

export interface Doctor {
  id: string;
  name: string;
  email: string;
  workingHours: {
    start: string;
    end: string;
    lunch: { start: string; end: string; };
  };
  bufferTime: number;
  holidays: string[];
  unavailableSlots: { start: string; end: string; reason: string }[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  startTime: string;
  endTime: string;
  type: string; // This will now store the service name
  serviceId: string;
  status: AppointmentStatus;
  notes?: string;
}

export interface WaitingListEntry {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  priority: number;
  preferredDays: string[];
  joinedAt: string;
  phone: string;
  status?: 'waiting' | 'offered';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  oldValue?: any;
  newValue?: any;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  email: string;
  status: 'active' | 'inactive';
  photo: string;
}

export interface BusinessHours {
  day: string; // Monday, Tuesday...
  isOpen: boolean;
  open: string; // 09:00
  close: string; // 17:00
}

export interface PracticeProfile {
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  taxId?: string;
  currency?: string;
  bankDetails?: {
    iban: string;
    bic: string;
    bankName: string;
  };
  logo?: string; // base64
  businessHours?: BusinessHours[];
  socials?: {
    facebook?: string;
    instagram?: string;
  };
}

export interface ContextualAction {
  label: string;
  icon: any;
  action: () => void;
  color?: string;
}

export interface ContextualTab {
  label: string;
  actions: ContextualAction[];
}

export interface OpenSlot {
  id: string;
  doctorId: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export interface SyncAction {
  id: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE';
  resource: string;
  payload: any;
  timestamp: string;
  status: 'pending' | 'success' | 'failed';
}

export interface Service {
  id: string;
  name: string;
  image?: string; // base64 string
  type: 'Consultation' | 'Diagnostic' | 'Restorative' | 'Surgical' | 'Preventive' | 'Orthodontic';
  productCode: string;
  clinicId: string;
  duration: number; // in minutes
  price: number;
  description: string;
  status: 'active' | 'inactive';
  assignedDoctorIds: string[];
}

export interface ClinicalEncounter {
  id: string;
  patientId: string;
  date: string;
  providerId: string;
  status: 'draft' | 'completed';

  // 9-Step Data
  medicalHistory: string;
  dentalHistory: string;
  chiefComplaint: string;
  clinicalExamination: string;
  diagnosis: string;
  treatmentPlan: string;

  // Signatures
  patientSignature: string; // base64
  doctorSignature: string; // base64
}

// WhatsApp Communication Tracking
export type WhatsAppMessageStatus = 'queued' | 'sent' | 'delivered' | 'read' | 'failed';
export type WhatsAppMessageType = 'reminder' | 'confirmation' | 'reschedule_offer' | 'follow_up' | 'custom';

export interface WhatsAppMessage {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  appointmentId?: string;
  type: WhatsAppMessageType;
  content: string;
  status: WhatsAppMessageStatus;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  scheduledFor?: string;
  error?: string;
  templateId?: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  type: WhatsAppMessageType;
  content: string;
  variables: string[]; // e.g., ['patientName', 'appointmentDate', 'doctorName']
  isActive: boolean;
}

// Smart Rescheduling System
export interface RescheduleSuggestion {
  id: string;
  originalAppointmentId: string;
  patientId: string;
  patientName: string;
  originalSlot: { start: string; end: string; doctorId: string };
  suggestedSlots: { start: string; end: string; doctorId: string; score: number }[];
  reason: 'cancellation' | 'conflict' | 'optimization' | 'patient_request';
  status: 'pending' | 'offered' | 'accepted' | 'declined' | 'expired';
  createdAt: string;
  expiresAt: string;
  notificationSent: boolean;
}

export interface CommunicationStats {
  totalSent: number;
  delivered: number;
  read: number;
  failed: number;
  confirmationRate: number;
  avgResponseTime: number; // in minutes
}
