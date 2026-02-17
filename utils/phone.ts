/**
 * Phone Formatting Utilities
 * Functions for formatting and handling phone numbers
 */

/**
 * Formats a phone number for display
 * @param phone - Raw phone number
 * @param countryCode - Optional country code (default: '212' for Morocco)
 * @returns Formatted phone number
 */
export const formatPhoneDisplay = (phone: string, countryCode: string = '212'): string => {
    if (!phone) return '';

    const digitsOnly = phone.replace(/\D/g, '');

    // If it's a Moroccan number
    if (digitsOnly.startsWith('212') || digitsOnly.startsWith('0') || digitsOnly.length === 9) {
        let cleaned = digitsOnly;

        // Remove country code if present
        if (cleaned.startsWith('212')) {
            cleaned = cleaned.substring(3);
        }

        // Remove leading 0 if present
        if (cleaned.startsWith('0')) {
            cleaned = cleaned.substring(1);
        }

        // Format: XXX XX XX XX
        if (cleaned.length === 9) {
            return `${cleaned.substring(0, 3)} ${cleaned.substring(3, 5)} ${cleaned.substring(5, 7)} ${cleaned.substring(7, 9)}`;
        }
    }

    // Default: just return with spaces every 3 digits
    return digitsOnly.replace(/(\d{3})(?=\d)/g, '$1 ');
};

/**
 * Formats a phone number for WhatsApp (international format without +)
 * @param phone - Raw phone number
 * @param countryCode - Country code (default: '212' for Morocco)
 * @returns Phone number formatted for WhatsApp API
 */
export const formatPhoneForWhatsApp = (phone: string, countryCode: string = '212'): string => {
    if (!phone) return '';

    const digitsOnly = phone.replace(/\D/g, '');

    // Already has country code
    if (digitsOnly.startsWith(countryCode)) {
        return digitsOnly;
    }

    // Starts with 0 (local format)
    if (digitsOnly.startsWith('0')) {
        return countryCode + digitsOnly.substring(1);
    }

    // No prefix, assume local
    if (digitsOnly.length === 9) {
        return countryCode + digitsOnly;
    }

    // Default: return as is
    return digitsOnly;
};

/**
 * Generates WhatsApp deep link
 * @param phone - Phone number
 * @param message - Optional pre-filled message
 * @returns WhatsApp URL
 */
export const generateWhatsAppLink = (phone: string, message?: string): string => {
    const formattedPhone = formatPhoneForWhatsApp(phone);
    const baseUrl = 'https://wa.me/';

    if (message) {
        const encodedMessage = encodeURIComponent(message);
        return `${baseUrl}${formattedPhone}?text=${encodedMessage}`;
    }

    return `${baseUrl}${formattedPhone}`;
};

/**
 * Validates and formats phone input in real-time
 * (useful for controlled input components)
 */
export const formatPhoneInput = (value: string): string => {
    // Remove all non-digits
    const digitsOnly = value.replace(/\D/g, '');

    // Limit to 15 digits (max international phone length)
    const limited = digitsOnly.substring(0, 15);

    // Format with spaces
    if (limited.length <= 3) return limited;
    if (limited.length <= 5) return `${limited.substring(0, 3)} ${limited.substring(3)}`;
    if (limited.length <= 7) return `${limited.substring(0, 3)} ${limited.substring(3, 5)} ${limited.substring(5)}`;
    if (limited.length <= 9) return `${limited.substring(0, 3)} ${limited.substring(3, 5)} ${limited.substring(5, 7)} ${limited.substring(7)}`;

    return `${limited.substring(0, 3)} ${limited.substring(3, 5)} ${limited.substring(5, 7)} ${limited.substring(7, 9)} ${limited.substring(9)}`;
};

/**
 * Extracts digits only from phone number
 */
export const getPhoneDigits = (phone: string): string => {
    return phone.replace(/\D/g, '');
};

/**
 * Checks if phone number is valid for WhatsApp
 */
export const canContactViaWhatsApp = (phone: string): boolean => {
    const digitsOnly = getPhoneDigits(phone);
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
};
