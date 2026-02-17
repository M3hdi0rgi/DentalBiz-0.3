
import React, { useState, useEffect } from 'react';
import { Package, X, Save, Clock, Microscope, Palette, FileText, Info } from 'lucide-react';
import { Laboratory, LabCase } from '../../types';
import { DBService } from '../../services/db';

interface LabRequisitionFormProps {
    patient: { id: string; firstName: string; lastName: string };
    onSave: (labCase: LabCase) => void;
    onCancel: () => void;
}

const LabRequisitionForm: React.FC<LabRequisitionFormProps> = ({ patient, onSave, onCancel }) => {
    const [labs, setLabs] = useState<Laboratory[]>([]);
    const [selectedLab, setSelectedLab] = useState<Laboratory | null>(null);
    const [formData, setFormData] = useState({
        item: '',
        itemType: 'crown' as LabCase['itemType'],
        labId: '',
        shade: '',
        instructions: '',
        dueDate: '',
        cost: 0
    });

    useEffect(() => {
        const availableLabs = DBService.getLabs();
        setLabs(availableLabs);
        if (availableLabs.length > 0) {
            setSelectedLab(availableLabs[0]);
            setFormData(prev => ({ ...prev, labId: availableLabs[0].id }));
        }
    }, []);

    const handleLabChange = (labId: string) => {
        const lab = labs.find(l => l.id === labId) || null;
        setSelectedLab(lab);
        setFormData(prev => ({ ...prev, labId }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedLab) return;

        const newCase: LabCase = {
            id: `LAB-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
            patientId: patient.id,
            patientName: `${patient.firstName} ${patient.lastName}`,
            item: formData.item,
            itemType: formData.itemType,
            labId: selectedLab.id,
            labName: selectedLab.name,
            sentDate: new Date().toISOString().split('T')[0],
            dueDate: formData.dueDate,
            status: 'sent',
            shade: formData.shade,
            instructions: formData.instructions,
            cost: formData.cost
        };

        onSave(newCase);
    };

    return (
        <div className="bg-white dark:bg-[#1e1e1e] border border-slate-200 dark:border-slate-800 rounded-sm shadow-2xl overflow-hidden">
            <div className="p-4 bg-slate-50 dark:bg-[#252525] border-b dark:border-slate-800 flex justify-between items-center">
                <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-primary">
                    <Microscope size={16} /> Technical Lab Requisition
                </h3>
                <button onClick={onCancel} className="text-slate-400 hover:text-red-500 transition-colors">
                    <X size={18} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Lab Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-1.5">
                            <Microscope size={12} /> Target Laboratory
                        </label>
                        <select
                            value={formData.labId}
                            onChange={(e) => handleLabChange(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold outline-none focus:ring-1 focus:ring-primary"
                            required
                        >
                            {labs.map(lab => (
                                <option key={lab.id} value={lab.id}>{lab.name}</option>
                            ))}
                        </select>
                        {selectedLab && (
                            <p className="text-[9px] text-slate-400 font-medium px-1 flex items-center gap-1">
                                <Info size={10} /> Specialized in: {selectedLab.services.join(', ')}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-1.5">
                            <Clock size={12} /> Expected Delivery Date
                        </label>
                        <input
                            type="date"
                            value={formData.dueDate}
                            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold outline-none focus:ring-1 focus:ring-primary"
                            required
                        />
                    </div>
                </div>

                {/* Item Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-1.5">
                            <Package size={12} /> Prosthetic Description
                        </label>
                        <input
                            value={formData.item}
                            onChange={(e) => setFormData({ ...formData, item: e.target.value })}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold"
                            placeholder="e.g. Zirconia Crown #46"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-1.5">
                            <Package size={12} /> Category
                        </label>
                        <select
                            value={formData.itemType}
                            onChange={(e) => setFormData({ ...formData, itemType: e.target.value as any })}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold outline-none"
                        >
                            <option value="crown">Crown / Inlay</option>
                            <option value="bridge">Fixed Bridge</option>
                            <option value="denture">Removable Prosth</option>
                            <option value="implant">Implant Part</option>
                            <option value="ortho">Orthodontic</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>

                {/* Shade & Instructions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-1.5">
                            <Palette size={12} /> VITA Shade Guide
                        </label>
                        <input
                            value={formData.shade}
                            onChange={(e) => setFormData({ ...formData, shade: e.target.value })}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm font-bold"
                            placeholder="e.g. A2 / BL3"
                        />
                    </div>
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-1.5">
                            <FileText size={12} /> Clinical Instructions
                        </label>
                        <textarea
                            value={formData.instructions}
                            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-3 text-sm h-11"
                            placeholder="Special prep or margin instructions..."
                        />
                    </div>
                </div>

                <div className="pt-4 border-t dark:border-slate-800 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-2.5 text-[11px] font-black uppercase text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-sm transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-10 py-2.5 bg-primary text-white rounded-sm font-black text-[11px] uppercase tracking-widest shadow-xl hover:brightness-110 transition-all flex items-center gap-2"
                    >
                        <Save size={14} /> Dispatch Requisition
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LabRequisitionForm;
