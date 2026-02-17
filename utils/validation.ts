/**
 * Validation Utilities
 * Centralized validation functions for the application
 */

// Email validation
export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Phone validation - supports international formats
export const isValidPhone = (phone: string): boolean => {
    // Remove all non-digit characters
    const digitsOnly = phone.replace(/\D/g, '');
    // Should have between 10-15 digits
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

// Moroccan phone validation (for WhatsApp)
export const isValidMoroccanPhone = (phone: string): boolean => {
    const digitsOnly = phone.replace(/\D/g, '');
    // Moroccan numbers: +212 followed by 9 digits, or 0 followed by 9 digits
    return (
        (digitsOnly.startsWith('212') && digitsOnly.length === 12) ||
        (digitsOnly.startsWith('0') && digitsOnly.length === 10) ||
        digitsOnly.length === 9
    );
};

// Date validation
export const isValidDate = (dateString: string): boolean => {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
};

export const isPastDate = (dateString: string): boolean => {
    const date = new Date(dateString);
    const now = new Date();
    // Set hours to 0 for date-only comparison
    date.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    return date < now;
};

export const isFutureDate = (dateString: string): boolean => {
    const date = new Date(dateString);
    const now = new Date();
    return date > now;
};

// Time range validation
export const isValidTimeRange = (startTime: string, endTime: string): boolean => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return end > start;
};

// Appointment time validation
export const isValidAppointmentTime = (startTime: string, endTime: string): { valid: boolean; error?: string } => {
    if (!isValidDate(startTime) || !isValidDate(endTime)) {
        return { valid: false, error: 'Invalid date format' };
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    if (start < now) {
        return { valid: false, error: 'Appointment cannot be in the past' };
    }

    if (end <= start) {
        return { valid: false, error: 'End time must be after start time' };
    }

    const durationMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
    if (durationMinutes < 15) {
        return { valid: false, error: 'Appointment must be at least 15 minutes' };
    }

    if (durationMinutes > 480) {
        return { valid: false, error: 'Appointment cannot exceed 8 hours' };
    }

    return { valid: true };
};

// Tooth number validation (1-32 for permanent teeth)
export const isValidToothNumber = (toothNumber: number): boolean => {
    return Number.isInteger(toothNumber) && toothNumber >= 1 && toothNumber <= 32;
};

// Name validation
export const isValidName = (name: string): boolean => {
    return name.trim().length >= 2 && name.trim().length <= 100;
};

// Required field validation
export const isRequired = (value: any): boolean => {
    if (typeof value === 'string') {
        return value.trim().length > 0;
    }
    return value !== null && value !== undefined && value !== '';
};

// Number validation
export const isPositiveNumber = (value: number): boolean => {
    return !isNaN(value) && value > 0;
};

export const isNonNegativeNumber = (value: number): boolean => {
    return !isNaN(value) && value >= 0;
};

// Birthday validation (reasonable age range)
export const isValidBirthDate = (dateString: string): { valid: boolean; error?: string } => {
    if (!isValidDate(dateString)) {
        return { valid: false, error: 'Invalid date format' };
    }

    const birthDate = new Date(dateString);
    const now = new Date();

    if (birthDate > now) {
        return { valid: false, error: 'Birth date cannot be in the future' };
    }

    const age = (now.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);

    if (age > 150) {
        return { valid: false, error: 'Birth date appears to be too far in the past' };
    }

    return { valid: true };
};

// Price/amount validation
export const isValidPrice = (price: number): boolean => {
    return !isNaN(price) && price >= 0 && Number.isFinite(price);
};

// Duration validation (in minutes)
export const isValidDuration = (minutes: number): boolean => {
    return Number.isInteger(minutes) && minutes > 0 && minutes <= 480; // Max 8 hours
};
