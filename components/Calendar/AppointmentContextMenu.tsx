import React, { useState } from 'react';
import { X, Clock, Edit3, Trash2, MessageCircle, Calendar as CalendarIcon, AlertTriangle } from 'lucide-react';
import { Appointment, Patient, AppointmentStatus } from '../../types';
import { formatDateTimeDisplay, formatDuration, getDurationMinutes } from '../../utils/date';
import { WhatsAppButton } from '../UI/WhatsAppButton';

interface AppointmentContextMenuProps {
    appointment: Appointment;
    patient: Patient;
    onClose: () => void;
    onReschedule: (appointment: Appointment) => void;
    onEdit: (appointment: Appointment) => void;
    onCancel: (appointment: Appointment) => void;
}

/**
 * Appointment Context Menu Modal
 * Displays when clicking on an existing appointment
 * Provides actions: Reschedule, Edit, Cancel, WhatsApp Contact
 */
export const AppointmentContextMenu: React.FC<AppointmentContextMenuProps> = ({
    appointment,
    patient,
    onClose,
    onReschedule,
    onEdit,
    onCancel
}) => {
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);

    const duration = getDurationMinutes(appointment.startTime, appointment.endTime);

    const handleCancelClick = () => {
        setShowCancelConfirm(true);
    };

    const confirmCancel = () => {
        onCancel(appointment);
        onClose();
    };

    const getStatusColor = (status: AppointmentStatus): string => {
        const colors: Record<AppointmentStatus, string> = {
            PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            UNCONFIRMED: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
            CONFIRMED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
            ARRIVED: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
            IN_CHAIR: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
            COMPLETED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
            RESCHEDULED: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
        };
        return colors[status] || colors.PENDING;
    };

    const canModify = !['COMPLETED', 'CANCELLED'].includes(appointment.status);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-lg mx-auto max-h-full overflow-y-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 text-white">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-xl font-bold mb-1">Appointment Details</h2>
                            <p className="text-blue-100 text-sm">
                                {formatDateTimeDisplay(appointment.startTime)}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white/80 hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Patient Info */}
                    <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                            {patient.firstName[0]}{patient.lastName[0]}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                                {patient.firstName} {patient.lastName}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {patient.phone}
                            </p>
                        </div>
                    </div>

                    {/* Appointment Info */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-sm">
                            <CalendarIcon size={18} className="text-slate-400" />
                            <span className="text-slate-600 dark:text-slate-400">Service:</span>
                            <span className="font-medium text-slate-900 dark:text-slate-100">{appointment.type}</span>
                        </div>

                        <div className="flex items-center gap-3 text-sm">
                            <Clock size={18} className="text-slate-400" />
                            <span className="text-slate-600 dark:text-slate-400">Duration:</span>
                            <span className="font-medium text-slate-900 dark:text-slate-100">{formatDuration(duration)}</span>
                        </div>

                        <div className="flex items-center gap-3 text-sm">
                            <div className="w-[18px]"></div> {/* Spacer */}
                            <span className="text-slate-600 dark:text-slate-400">Status:</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                                {appointment.status.replace('_', ' ')}
                            </span>
                        </div>

                        {appointment.notes && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-sm text-slate-600 dark:text-slate-400 italic">
                                    "{appointment.notes}"
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Warning for completed/cancelled */}
                    {!canModify && (
                        <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                            <AlertTriangle size={16} className="text-yellow-600 dark:text-yellow-500 mt-0.5" />
                            <p className="text-sm text-yellow-800 dark:text-yellow-400">
                                This appointment is {appointment.status.toLowerCase()} and cannot be modified.
                            </p>
                        </div>
                    )}

                    {/* Cancel Confirmation */}
                    {showCancelConfirm && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg space-y-3">
                            <div className="flex items-start gap-2">
                                <AlertTriangle size={18} className="text-red-600 dark:text-red-500 mt-0.5" />
                                <div>
                                    <p className="font-medium text-red-900 dark:text-red-300">Cancel Appointment?</p>
                                    <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                                        This action will cancel the appointment. You can reschedule later if needed.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={confirmCancel}
                                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                                >
                                    Confirm Cancel
                                </button>
                                <button
                                    onClick={() => setShowCancelConfirm(false)}
                                    className="flex-1 px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg font-medium transition-colors"
                                >
                                    Keep Appointment
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    {!showCancelConfirm && (
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => {
                                    onReschedule(appointment);
                                    onClose();
                                }}
                                disabled={!canModify}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
                            >
                                <Clock size={18} />
                                Reschedule
                            </button>

                            <button
                                onClick={() => {
                                    onEdit(appointment);
                                    onClose();
                                }}
                                disabled={!canModify}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
                            >
                                <Edit3 size={18} />
                                Edit Details
                            </button>

                            <WhatsAppButton
                                phone={patient.phone}
                                patientName={`${patient.firstName} ${patient.lastName}`}
                                size="md"
                                variant="primary"
                                className="col-span-2"
                            >
                                <MessageCircle size={18} />
                                Contact via WhatsApp
                            </WhatsAppButton>

                            {canModify && (
                                <button
                                    onClick={handleCancelClick}
                                    className="col-span-2 flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800 rounded-lg font-medium transition-colors"
                                >
                                    <Trash2 size={18} />
                                    Cancel Appointment
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AppointmentContextMenu;
