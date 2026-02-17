import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertCircle, Check } from 'lucide-react';
import { Appointment, Doctor } from '../../types';
import { formatDateForInput, formatTimeForInput, formatDateTimeDisplay, getDurationMinutes, addMinutes } from '../../utils/date';
import { isValidAppointmentTime } from '../../utils/validation';

interface RescheduleModalProps {
    appointment: Appointment;
    patientName: string;
    doctor: Doctor;
    onConfirm: (newStartTime: string, newEndTime: string) => void;
    onCancel: () => void;
    checkConflicts: (startTime: string, endTime: string, excludeAppointmentId?: string) => boolean;
}

/**
 * Reschedule Appointment Modal
 * Allows changing appointment date/time with conflict detection
 */
export const RescheduleModal: React.FC<RescheduleModalProps> = ({
    appointment,
    patientName,
    doctor,
    onConfirm,
    onCancel,
    checkConflicts
}) => {
    const originalDuration = getDurationMinutes(appointment.startTime, appointment.endTime);

    const [newDate, setNewDate] = useState(formatDateForInput(appointment.startTime));
    const [newTime, setNewTime] = useState(formatTimeForInput(appointment.startTime));
    const [error, setError] = useState<string>('');
    const [hasConflict, setHasConflict] = useState(false);

    // Calculate new end time based on original duration
    const calculateNewTimes = (date: string, time: string): { start: string; end: string } => {
        const newStartTime = new Date(`${date}T${time}`).toISOString();
        const newEndTime = addMinutes(newStartTime, originalDuration);
        return { start: newStartTime, end: newEndTime };
    };

    // Check for conflicts and validation whenever date/time changes
    useEffect(() => {
        const { start, end } = calculateNewTimes(newDate, newTime);

        // Validate times
        const validation = isValidAppointmentTime(start, end);
        if (!validation.valid) {
            setError(validation.error || 'Invalid appointment time');
            setHasConflict(false);
            return;
        }

        // Check for conflicts
        const conflict = checkConflicts(start, end, appointment.id);
        if (conflict) {
            setError('This time slot conflicts with another appointment');
            setHasConflict(true);
            return;
        }

        // Check working hours
        const startTime = new Date(start);
        const hour = startTime.getHours();
        const minute = startTime.getMinutes();
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

        const workStart = doctor.workingHours.start;
        const workEnd = doctor.workingHours.end;

        if (timeString < workStart || timeString >= workEnd) {
            setError(`Appointment must be within working hours (${workStart} - ${workEnd})`);
            setHasConflict(false);
            return;
        }

        // All checks passed
        setError('');
        setHasConflict(false);
    }, [newDate, newTime]);

    const handleConfirm = () => {
        if (error || hasConflict) return;

        const { start, end } = calculateNewTimes(newDate, newTime);
        onConfirm(start, end);
    };

    const { start: previewStart, end: previewEnd } = calculateNewTimes(newDate, newTime);
    const canConfirm = !error && !hasConflict && (newDate !== formatDateForInput(appointment.startTime) || newTime !== formatTimeForInput(appointment.startTime));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black /50 backdrop - blur - sm">
            < div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden" >
                {/* Header */}
                < div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 text-white" >
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-xl font-bold mb-1">Reschedule Appointment</h2>
                            <p className="text-blue-100 text-sm">{patientName}</p>
                        </div>
                        <button
                            onClick={onCancel}
                            className="text-white/80 hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div >

                {/* Content */}
                < div className="p-6 space-y-6" >
                    {/* Original Time */}
                    < div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg" >
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-medium mb-1">
                            Current Appointment
                        </p>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {formatDateTimeDisplay(appointment.startTime)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {appointment.type} • {originalDuration} minutes
                        </p>
                    </div >

                    {/* New Date */}
                    < div >
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            <Calendar size={16} className="inline mr-2" />
                            New Date
                        </label>
                        <input
                            type="date"
                            value={newDate}
                            onChange={e => setNewDate(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                    </div >

                    {/* New Time */}
                    < div >
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            <Clock size={16} className="inline mr-2" />
                            New Time
                        </label>
                        <input
                            type="time"
                            value={newTime}
                            onChange={e => setNewTime(e.target.value)}
                            step="900" // 15 minutes
                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        />
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                            Working hours: {doctor.workingHours.start} - {doctor.workingHours.end}
                        </p>
                    </div >

                    {/* Preview */}
                    {
                        !error && !hasConflict && (
                            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                <div className="flex items-start gap-2">
                                    <Check size={18} className="text-green-600 dark:text-green-500 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-green-900 dark:text-green-300">
                                            New Appointment Time
                                        </p>
                                        <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                                            {formatDateTimeDisplay(previewStart)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    }

                    {/* Error Display */}
                    {
                        error && (
                            <div className={`p-4 rounded-lg border ${hasConflict
                                ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                                : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                }`}>
                                <div className="flex items-start gap-2">
                                    <AlertCircle size={18} className={hasConflict ? 'text-orange-600 dark:text-orange-500' : 'text-red-600 dark:text-red-500'} />
                                    <div>
                                        <p className={`text-sm font-medium ${hasConflict ? 'text-orange-900 dark:text-orange-300' : 'text-red-900 dark:text-red-300'}`}>
                                            {hasConflict ? 'Time Conflict' : 'Invalid Time'}
                                        </p>
                                        <p className={`text-sm mt-1 ${hasConflict ? 'text-orange-700 dark:text-orange-400' : 'text-red-700 dark:text-red-400'}`}>
                                            {error}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    }

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={onCancel}
                            className="flex-1 px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={!canConfirm}
                            className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
                        >
                            Confirm Reschedule
                        </button>
                    </div>
                </div >
            </div >
        </div >
    );
};

export default RescheduleModal;
