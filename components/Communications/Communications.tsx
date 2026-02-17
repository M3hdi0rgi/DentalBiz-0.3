import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CommsIcon3D, SendIcon3D, CheckIcon3D, WaitListIcon3D, WarningIcon3D,
    CalendarIcon3D, RefreshIcon3D, SearchIcon3D, AnalyticsIcon3D, EyeIcon3D, PlusIcon3D
} from '../UI/Icons3D';
import {
    Phone, ChevronRight, ArrowRightLeft, UserCheck, Bell, Zap, Filter, Search, MessageSquare, Send, CheckCheck, Clock, AlertCircle, Eye, TrendingUp, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../../hooks/useLanguage';
import { DBService } from '../../services/db';
import { WhatsAppMessage, WhatsAppMessageStatus, RescheduleSuggestion, Appointment } from '../../types';
import { generateWhatsAppLink } from '../../utils/phone';
import { useToast } from '../UI/ToastProvider';

// Mock data generator for demo
// Initial Seeding for Demo
const seedInitialMessages = () => {
    const existing = DBService.getMessages();
    if (existing.length > 0) return;

    const statuses: WhatsAppMessageStatus[] = ['queued', 'sent', 'delivered', 'read', 'failed'];
    const types: WhatsAppMessage['type'][] = ['reminder', 'confirmation', 'reschedule_offer', 'follow_up'];
    const patients = DBService.getPatients().slice(0, 10);

    patients.forEach((p, i) => {
        const msg: WhatsAppMessage = {
            id: `msg-${i}-${Date.now()}`,
            patientId: p.id,
            patientName: `${p.firstName} ${p.lastName}`,
            patientPhone: p.phone,
            type: types[i % types.length],
            content: `Hello ${p.firstName}, this is a reminder for your appointment tomorrow at 10:00 AM.`,
            status: statuses[i % statuses.length],
            sentAt: new Date(Date.now() - Math.random() * 86400000 * 3).toISOString(),
            deliveredAt: statuses[i % statuses.length] !== 'queued' ? new Date(Date.now() - Math.random() * 86400000 * 2).toISOString() : undefined,
            readAt: statuses[i % statuses.length] === 'read' ? new Date(Date.now() - Math.random() * 86400000).toISOString() : undefined,
        };
        DBService.saveMessage(msg);
    });
};

const generateMockSuggestions = (): RescheduleSuggestion[] => {
    const appointments = DBService.getAppointments().filter(a => a.status === 'PENDING' || a.status === 'CONFIRMED');
    const doctors = DBService.getDoctors();

    return appointments.slice(0, 5).map((apt, i) => ({
        id: `sugg-${i}`,
        originalAppointmentId: apt.id,
        patientId: apt.patientId,
        patientName: apt.patientName,
        originalSlot: { start: apt.startTime, end: apt.endTime, doctorId: apt.doctorId },
        suggestedSlots: [
            { start: new Date(Date.now() + 86400000 * (i + 1)).toISOString(), end: new Date(Date.now() + 86400000 * (i + 1) + 3600000).toISOString(), doctorId: doctors[0]?.id || '', score: 95 },
            { start: new Date(Date.now() + 86400000 * (i + 2)).toISOString(), end: new Date(Date.now() + 86400000 * (i + 2) + 3600000).toISOString(), doctorId: doctors[0]?.id || '', score: 88 },
        ],
        reason: (['cancellation', 'conflict', 'optimization', 'patient_request'] as const)[i % 4],
        status: 'pending',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000 * 2).toISOString(),
        notificationSent: i % 2 === 0,
    }));
};

const StatusBadge: React.FC<{ status: WhatsAppMessageStatus }> = ({ status }) => {
    const config: Record<WhatsAppMessageStatus, { bg: string; text: string; icon: React.ReactNode }> = {
        queued: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-500', icon: <WaitListIcon3D size={12} /> },
        sent: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600', icon: <SendIcon3D size={12} /> },
        delivered: { bg: 'bg-cyan-50 dark:bg-cyan-900/20', text: 'text-cyan-600', icon: <CheckIcon3D size={12} /> },
        read: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600', icon: <EyeIcon3D size={12} /> },
        failed: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600', icon: <WarningIcon3D size={12} /> },
    };
    const { bg, text, icon } = config[status];
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${bg} ${text}`}>
            {icon} {status}
        </span>
    );
};

const Communications: React.FC = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [activeTab, setActiveTab] = useState<'messages' | 'reschedule'>('messages');
    const [filterStatus, setFilterStatus] = useState<WhatsAppMessageStatus | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [messages, setMessages] = useState<WhatsAppMessage[]>([]);

    useEffect(() => {
        seedInitialMessages();
        setMessages(DBService.getMessages());
    }, []);

    const refreshMessages = useCallback(() => {
        setMessages(DBService.getMessages());
    }, []);

    // const messages = useMemo(() => generateMockMessages(), []); // Replaced by persistent state
    const suggestions = useMemo(() => generateMockSuggestions(), []);
    const doctors = useMemo(() => DBService.getDoctors(), []);

    const filteredMessages = useMemo(() => {
        return messages.filter(m => {
            if (filterStatus !== 'all' && m.status !== filterStatus) return false;
            if (searchQuery && !m.patientName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        });
    }, [messages, filterStatus, searchQuery]);

    const stats = useMemo(() => ({
        totalSent: messages.length,
        delivered: messages.filter(m => m.status === 'delivered' || m.status === 'read').length,
        read: messages.filter(m => m.status === 'read').length,
        failed: messages.filter(m => m.status === 'failed').length,
        confirmationRate: Math.round((messages.filter(m => m.status === 'read').length / messages.length) * 100) || 0,
    }), [messages]);

    const handleSendReminder = (patientId: string, patientName: string) => {
        const patient = DBService.getPatientById(patientId);
        if (!patient) {
            showToast("Patient not found", "error");
            return;
        }

        const message = `Hello ${patient.firstName || patientName}, this is a gentle reminder regarding your upcoming appointment with Nexus Dental.`;
        const link = generateWhatsAppLink(patient.phone, message);
        window.open(link, '_blank');

        const newMessage: WhatsAppMessage = {
            id: `msg-${Date.now()}`,
            patientId,
            patientName,
            patientPhone: patient.phone,
            type: 'reminder',
            content: message,
            status: 'sent',
            sentAt: new Date().toISOString()
        };
        DBService.saveMessage(newMessage);
        refreshMessages();
        showToast(`Reminder sent to ${patientName}`, 'success');
    };

    const handleSyncStatus = () => {
        // Mock sync logic: randomly update some "sent" messages to "delivered" or "read"
        const sentMessages = messages.filter(m => m.status === 'sent' || m.status === 'delivered');
        let updatedCount = 0;

        sentMessages.forEach(msg => {
            if (Math.random() > 0.5) {
                const newStatus = msg.status === 'sent' ? 'delivered' : 'read';
                DBService.updateMessageStatus(msg.id, newStatus);
                updatedCount++;
            }
        });

        if (updatedCount > 0) {
            refreshMessages();
            showToast(`Synced ${updatedCount} message statuses`, 'info');
        } else {
            showToast("No status updates available", 'info');
        }
    };

    const handleOfferToPatient = (suggestionId: string) => {
        const suggestion = suggestions.find(s => s.id === suggestionId);
        if (!suggestion) return;

        const options = suggestion.suggestedSlots.map(slot =>
            new Date(slot.start).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        ).join(' or ');

        const message = `Hello ${suggestion.patientName}, we have an earlier opening available on ${options}. Would you like to reschedule?`;

        // Open WhatsApp
        const patient = DBService.getPatientById(suggestion.patientId);
        if (patient) {
            window.open(generateWhatsAppLink(patient.phone, message), '_blank');
        }

        // Log the offer
        const msg: WhatsAppMessage = {
            id: `offer-${Date.now()}`,
            patientId: suggestion.patientId,
            patientName: suggestion.patientName,
            patientPhone: patient?.phone || '',
            type: 'reschedule_offer',
            content: message,
            status: 'sent',
            sentAt: new Date().toISOString()
        };
        DBService.saveMessage(msg);
        refreshMessages();

        showToast(`Reschedule offer sent via WhatsApp`, 'info');
    };

    const handleAcceptSuggestion = (suggestionId: string, slotIndex: number) => {
        const suggestion = suggestions.find(s => s.id === suggestionId);
        if (!suggestion) return;

        const selectedSlot = suggestion.suggestedSlots[slotIndex];

        // 1. Cancel original appointment
        DBService.updateAppointmentStatus(suggestion.originalAppointmentId, 'RESCHEDULED');

        // 2. Create new appointment
        const newAppointment: Appointment = {
            id: `APT-${Date.now()}`,
            patientId: suggestion.patientId,
            patientName: suggestion.patientName,
            doctorId: selectedSlot.doctorId,
            startTime: selectedSlot.start,
            endTime: selectedSlot.end,
            type: 'Rescheduled Visit',
            serviceId: 'SVC-001', // Default or fetch original
            status: 'CONFIRMED'
        };
        DBService.saveAppointment(newAppointment);

        // 3. Send confirmation
        const message = `Your appointment has been rescheduled to ${new Date(selectedSlot.start).toLocaleString()}.`;
        const msg: WhatsAppMessage = {
            id: `conf-${Date.now()}`,
            patientId: suggestion.patientId,
            patientName: suggestion.patientName,
            patientPhone: '', // Fetch if needed
            type: 'confirmation',
            content: message,
            status: 'queued',
            sentAt: new Date().toISOString()
        };
        DBService.saveMessage(msg);
        refreshMessages();

        showToast(`Rescheduling confirmed! New appointment created.`, 'success');
    };

    return (
        <div className="space-y-8 panel-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black uppercase tracking-tight">Communications Hub</h1>
                    <p className="text-sm text-slate-500 font-bold mt-1">WhatsApp notifications & Smart Rescheduling</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={handleSyncStatus} className="neumorphic-btn px-4 py-2 text-xs font-bold flex items-center gap-2">
                        <RefreshCw size={14} /> Sync Status
                    </button>
                    <button className="btn-medical-primary px-4 py-2 text-xs font-bold flex items-center gap-2 rounded-md">
                        <Bell size={14} /> Send Bulk Reminder
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    { label: 'Total Sent', value: stats.totalSent, icon: <SendIcon3D size={24} /> },
                    { label: 'Delivered', value: stats.delivered, icon: <CheckIcon3D size={24} /> },
                    { label: 'Read', value: stats.read, icon: <EyeIcon3D size={24} /> },
                    { label: 'Failed', value: stats.failed, icon: <WarningIcon3D size={24} /> },
                    { label: 'Confirm Rate', value: `${stats.confirmationRate}%`, icon: <AnalyticsIcon3D size={24} /> },
                ].map((stat, i) => (
                    <div key={i} className="medical-instrument-panel p-5 flex items-center gap-4">
                        <div className="group-hover:scale-110 transition-transform">
                            {stat.icon}
                        </div>
                        <div>
                            <p className="text-2xl font-black">{stat.value}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tab Selector */}
            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
                {(['messages', 'reschedule'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 text-xs font-black uppercase tracking-widest border-b-2 transition-colors ${activeTab === tab
                            ? 'border-primary text-primary'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        {tab === 'messages' ? (
                            <span className="flex items-center gap-2"><CommsIcon3D size={18} /> WhatsApp Log</span>
                        ) : (
                            <span className="flex items-center gap-2"><RefreshIcon3D size={18} /> Smart Reschedule</span>
                        )}
                    </button>
                ))}
            </div>

            {/* Messages Tab */}
            <AnimatePresence mode="wait">
                {activeTab === 'messages' && (
                    <motion.div
                        key="messages"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                    >
                        {/* Filters */}
                        <div className="flex items-center gap-4">
                            <div className="relative flex-1 max-w-md">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search by patient name..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="molded-input w-full pl-10 text-sm"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Filter size={14} className="text-slate-400" />
                                {(['all', 'queued', 'sent', 'delivered', 'read', 'failed'] as const).map(status => (
                                    <button
                                        key={status}
                                        onClick={() => setFilterStatus(status)}
                                        className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase transition-colors ${filterStatus === status
                                            ? 'bg-primary text-white'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Messages Table */}
                        <div className="medical-instrument-panel overflow-hidden">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                                        <th className="px-6 py-4 text-left">Patient</th>
                                        <th className="px-6 py-4 text-left">Type</th>
                                        <th className="px-6 py-4 text-left">Message</th>
                                        <th className="px-6 py-4 text-left">Sent</th>
                                        <th className="px-6 py-4 text-left">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {filteredMessages.map(msg => (
                                        <tr key={msg.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => navigate(`/patients/${msg.patientId}`)}
                                                    className="flex items-center gap-3 group"
                                                >
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xs font-black">
                                                        {msg.patientName.split(' ').map(n => n[0]).join('')}
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="text-sm font-bold group-hover:text-primary transition-colors">{msg.patientName}</p>
                                                        <p className="text-[10px] text-slate-400 flex items-center gap-1"><Phone size={10} /> {msg.patientPhone}</p>
                                                    </div>
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 rounded-sm bg-slate-100 dark:bg-slate-800 text-[10px] font-bold uppercase text-slate-500">
                                                    {msg.type.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 max-w-xs">
                                                <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{msg.content}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-xs font-bold text-slate-500">
                                                    {msg.sentAt ? new Date(msg.sentAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={msg.status} />
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleSendReminder(msg.patientId, msg.patientName)}
                                                    className="p-2 rounded-md hover:bg-primary/10 text-primary transition-colors"
                                                    title="Resend"
                                                >
                                                    <RefreshCw size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {/* Reschedule Tab */}
                {activeTab === 'reschedule' && (
                    <motion.div
                        key="reschedule"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500 font-bold">
                                <AnalyticsIcon3D size={18} className="inline mr-2" />
                                AI-powered suggestions to optimize your schedule
                            </p>
                            <button className="neumorphic-btn px-4 py-2 text-xs font-bold flex items-center gap-2">
                                <CalendarIcon3D size={18} /> View Calendar
                            </button>
                        </div>

                        <div className="space-y-4">
                            {suggestions.map((sugg, i) => {
                                const doctor = doctors.find(d => d.id === sugg.originalSlot.doctorId);
                                return (
                                    <div key={sugg.id} className="medical-instrument-panel p-6 space-y-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-4">
                                                <div className={`p-3 rounded-full ${sugg.reason === 'cancellation' ? 'bg-red-50 text-red-500' :
                                                    sugg.reason === 'conflict' ? 'bg-amber-50 text-amber-500' :
                                                        sugg.reason === 'optimization' ? 'bg-blue-50 text-blue-500' :
                                                            'bg-purple-50 text-purple-500'
                                                    }`}>
                                                    <ArrowRightLeft size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black uppercase">{sugg.patientName}</p>
                                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                                                        Reason: <span className="text-slate-600 dark:text-slate-300">{sugg.reason.replace('_', ' ')}</span>
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                                                        <Clock size={12} />
                                                        Original: {new Date(sugg.originalSlot.start).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                                        {doctor && <span className="text-slate-400">w/ {doctor.name}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {sugg.notificationSent ? (
                                                    <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1"><CheckCheck size={12} /> Notified</span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleOfferToPatient(sugg.id)}
                                                        className="neumorphic-btn px-3 py-1.5 text-[10px] font-bold flex items-center gap-1"
                                                    >
                                                        <Send size={12} /> Offer via WhatsApp
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Suggested Slots */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                                            {sugg.suggestedSlots.map((slot, si) => {
                                                const slotDoctor = doctors.find(d => d.id === slot.doctorId);
                                                return (
                                                    <button
                                                        key={si}
                                                        onClick={() => handleAcceptSuggestion(sugg.id, si)}
                                                        className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary dark:hover:border-primary bg-white/50 dark:bg-slate-800/50 transition-all group text-left flex items-center justify-between"
                                                    >
                                                        <div>
                                                            <p className="text-sm font-bold group-hover:text-primary transition-colors">
                                                                {new Date(slot.start).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                            </p>
                                                            {slotDoctor && <p className="text-[10px] text-slate-400 mt-1">w/ {slotDoctor.name}</p>}
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-[10px] font-black px-2 py-1 rounded-full ${slot.score >= 90 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                                                }`}>
                                                                {slot.score}% match
                                                            </span>
                                                            <ChevronRight size={16} className="text-slate-400 group-hover:text-primary transition-colors" />
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}

                            {suggestions.length === 0 && (
                                <div className="text-center py-16">
                                    <UserCheck size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                                    <p className="text-sm font-bold text-slate-400">No rescheduling suggestions at this time.</p>
                                    <p className="text-xs text-slate-400 mt-1">The system will suggest optimizations when conflicts or cancellations occur.</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Communications;
