
import { Patient } from "../types";

export class InsuranceService {
  /**
   * Deterministic eligibility verification.
   * Scans patient insurance info and returns data based on clinical rules.
   */
  static async verifyEligibility(patient: Patient, procedures?: string[]): Promise<any> {
    // Simulate API network latency
    await new Promise(resolve => setTimeout(resolve, 800));

    if (!patient.insurance) {
      return {
        eligible: false,
        warnings: ["No insurance information on file for this subject."]
      };
    }

    // Deterministic simulation based on mock patient data
    return {
      eligible: true,
      deductibleRemaining: 0.00,
      annualMaxRemaining: 5000.00,
      coveragePercentages: [
        { category: 'Diagnostic', percentage: 100 },
        { category: 'Preventative', percentage: 100 },
        { category: 'Basic Restorative', percentage: 80 },
        { category: 'Major Restorative', percentage: 50 },
        { category: 'Endodontics', percentage: 80 }
      ],
      warnings: procedures?.includes('D3330') ? ["Prior authorization suggested for molar endodontics."] : []
    };
  }
}
