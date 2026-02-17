import { Patient } from '../types';

/**
 * Service to handle Google Docs template generation for referrals and reports.
 * In a real environment, this would use the Google Docs API with OAuth2.
 */
export class GoogleDocsService {
  private static isGenerating = false;

  static async generateReferral(patient: Patient, specialistType: string, reason: string): Promise<string> {
    this.isGenerating = true;
    console.log(`Generating Google Doc Referral for ${patient.firstName} to ${specialistType}...`);
    
    // Simulate API latency for doc creation from template
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    this.isGenerating = false;
    // Mock URL of the generated document
    return `https://docs.google.com/document/d/nexusbiz-referral-${patient.id}-${Date.now()}`;
  }

  static getIsGenerating() {
    return this.isGenerating;
  }
}
