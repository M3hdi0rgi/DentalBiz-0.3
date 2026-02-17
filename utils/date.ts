/**
 * Date and Time Utilities
 * Centralized date/time formatting and manipulation functions
 */

/**
 * Format date for display (e.g., "Jan 15, 2026")
 */
export const formatDateDisplay = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};

/**
 * Format date for display (long format, e.g., "January 15, 2026")
 */
export const formatDateLong = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
};

/**
 * Format time for display (e.g., "2:30 PM")
 */
export const formatTimeDisplay = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
};

/**
 * Format datetime for display (e.g., "Jan 15, 2026 at 2:30 PM")
 */
export const formatDateTimeDisplay = (dateString: string): string => {
    return `${formatDateDisplay(dateString)} at ${formatTimeDisplay(dateString)}`;
};

/**
 * Format date for input fields (YYYY-MM-DD)
 */
export const formatDateForInput = (dateString: string): string => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Format time for input fields (HH:MM)
 */
export const formatTimeForInput = (dateString: string): string => {
    const date = new Date(dateString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
};

/**
 * Get relative time (e.g., "2 hours ago", "in 3 days")
 */
export const getRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1 && diffMins > -1) return 'now';
    if (diffMins >= 1 && diffMins < 60) return `in ${diffMins} min${diffMins > 1 ? 's' : ''}`;
    if (diffMins <= -1 && diffMins > -60) return `${Math.abs(diffMins)} min${Math.abs(diffMins) > 1 ? 's' : ''} ago`;
    if (diffHours >= 1 && diffHours < 24) return `in ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    if (diffHours <= -1 && diffHours > -24) return `${Math.abs(diffHours)} hour${Math.abs(diffHours) > 1 ? 's' : ''} ago`;
    if (diffDays >= 1 && diffDays < 7) return `in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
    if (diffDays <= -1 && diffDays > -7) return `${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? 's' : ''} ago`;

    return formatDateDisplay(dateString);
};

/**
 * Calculate duration between two times in minutes
 */
export const getDurationMinutes = (startTime: string, endTime: string): number => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
};

/**
 * Format duration in minutes to readable format (e.g., "1h 30m")
 */
export const formatDuration = (minutes: number): string => {
    if (minutes < 60) {
        return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

/**
 * Add minutes to a date
 */
export const addMinutes = (dateString: string, minutes: number): string => {
    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() + minutes);
    return date.toISOString();
};

/**
 * Add days to a date
 */
export const addDays = (dateString: string, days: number): string => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + days);
    return date.toISOString();
};

/**
 * Check if two dates are on the same day
 */
export const isSameDay = (date1: string, date2: string): boolean => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate()
    );
};

/**
 * Get start of day
 */
export const getStartOfDay = (dateString: string): string => {
    const date = new Date(dateString);
    date.setHours(0, 0, 0, 0);
    return date.toISOString();
};

/**
 * Get end of day
 */
export const getEndOfDay = (dateString: string): string => {
    const date = new Date(dateString);
    date.setHours(23, 59, 59, 999);
    return date.toISOString();
};

/**
 * Round time to nearest interval (default: 15 minutes)
 */
export const roundToNearestInterval = (dateString: string, intervalMinutes: number = 15): string => {
    const date = new Date(dateString);
    const minutes = date.getMinutes();
    const roundedMinutes = Math.round(minutes / intervalMinutes) * intervalMinutes;
    date.setMinutes(roundedMinutes);
    date.setSeconds(0);
    date.setMilliseconds(0);
    return date.toISOString();
};

/**
 * Get day name from date
 */
export const getDayName = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
};

/**
 * Check if date is today
 */
export const isToday = (dateString: string): boolean => {
    return isSameDay(dateString, new Date().toISOString());
};

/**
 * Check if date is in the past
 */
export const isPast = (dateString: string): boolean => {
    return new Date(dateString) < new Date();
};

/**
 * Check if date is in the future
 */
export const isFuture = (dateString: string): boolean => {
    return new Date(dateString) > new Date();
};

/**
 * Convert 24h time string to 12h format
 */
export const convertTo12Hour = (time24: string): string => {
    const [hours, minutes] = time24.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
};

/**
 * Convert 12h time string to 24h format
 */
export const convertTo24Hour = (time12: string): string => {
    const match = time12.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return time12;

    let [, hours, minutes, period] = match;
    let hours24 = parseInt(hours);

    if (period.toUpperCase() === 'PM' && hours24 !== 12) {
        hours24 += 12;
    } else if (period.toUpperCase() === 'AM' && hours24 === 12) {
        hours24 = 0;
    }

    return `${String(hours24).padStart(2, '0')}:${minutes}`;
};
