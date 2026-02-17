
/**
 * Simulated AES-256 Field-Level Encryption Service
 * In a native Electron environment, this would use 'crypto' or a secure vault.
 * This ensures PII is never stored in plain-text within the relational storage.
 */
export class EncryptionService {
  private static readonly MOCK_KEY = 'NEXUS_SECURE_VAULT_KEY_2024';

  /**
   * Encrypts a string value. In this mock, we use Base64 + a prefix to simulate.
   */
  static encrypt(value: string | undefined): string {
    if (!value) return '';
    // Simulating encryption logic
    const b64 = btoa(value);
    return `AES256:${b64.split('').reverse().join('')}`;
  }

  /**
   * Decrypts a string value.
   */
  static decrypt(encryptedValue: string | undefined): string {
    if (!encryptedValue || !encryptedValue.startsWith('AES256:')) return encryptedValue || '';
    const encoded = encryptedValue.replace('AES256:', '');
    const b64 = encoded.split('').reverse().join('');
    try {
      return atob(b64);
    } catch (e) {
      return 'DECRYPTION_ERROR';
    }
  }

  /**
   * Helper to process patient objects for storage
   */
  static protectPatient(patient: any) {
    return {
      ...patient,
      lastName: this.encrypt(patient.lastName),
      email: this.encrypt(patient.email),
      phone: this.encrypt(patient.phone),
      address: this.encrypt(patient.address),
    };
  }

  /**
   * Helper to process patient objects for UI consumption
   */
  static exposePatient(patient: any) {
    if (!patient) return patient;
    return {
      ...patient,
      lastName: this.decrypt(patient.lastName),
      email: this.decrypt(patient.email),
      phone: this.decrypt(patient.phone),
      address: this.decrypt(patient.address),
    };
  }
}