
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Image as ImageIcon, Save, UserCheck, AlertCircle } from 'lucide-react';
import { Service, Doctor } from '../../types';
import { DBService } from '../../services/db';

interface ServiceModalProps {
  service: Service | null;
  onClose: () => void;
  onSave: () => void;
}

const ServiceModal: React.FC<ServiceModalProps> = ({ service, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<Service>>({
    name: '',
    type: 'Consultation',
    productCode: '',
    duration: 30,
    price: 0,
    description: '',
    status: 'active',
    assignedDoctorIds: []
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setDoctors(DBService.getDoctors());
    if (service) {
      setFormData(service);
      setImagePreview(service.image || null);
    }
  }, [service]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData({ ...formData, image: base64String });
        setImagePreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDoctorToggle = (docId: string) => {
    const currentIds = formData.assignedDoctorIds || [];
    const newIds = currentIds.includes(docId)
      ? currentIds.filter(id => id !== docId)
      : [...currentIds, docId];
    setFormData({ ...formData, assignedDoctorIds: newIds });
  };
  
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = "Service name is required.";
    if (!formData.productCode?.trim()) newErrors.productCode = "Product code is required.";
    if (!formData.duration || formData.duration <= 0) newErrors.duration = "Duration must be positive.";
    if (formData.price == null || formData.price < 0) newErrors.price = "Price cannot be negative.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    
    const serviceToSave: Service = {
      id: service?.id || `SVC-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      ...formData,
      name: formData.name!,
      type: formData.type!,
      productCode: formData.productCode!,
      clinicId: 'MAIN',
      duration: formData.duration!,
      price: formData.price!,
      description: formData.description!,
      status: formData.status!,
      assignedDoctorIds: formData.assignedDoctorIds!
    };
    
    DBService.saveService(serviceToSave);
    onSave();
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="w-full max-w-3xl bg-white dark:bg-[#202020] border border-slate-300 dark:border-slate-800 rounded-sm shadow-2xl relative flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-[#2b2b2b] shrink-0">
          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Plus className="text-[#0078d4]"/> {service ? 'Edit Service' : 'Create New Service'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500"><X size={24}/></button>
        </div>
        
        <div className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-4 space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Service Image</label>
              <div className="aspect-square rounded-sm border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center relative bg-slate-50 dark:bg-slate-900">
                {imagePreview ? (
                  <img src={imagePreview} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon size={48} className="text-slate-300 dark:text-slate-700" />
                )}
                <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
            </div>
            <div className="col-span-8 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Service Name</label>
                  <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold"/>
                  {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Product Code</label>
                  <input value={formData.productCode} onChange={e => setFormData({...formData, productCode: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-mono"/>
                  {errors.productCode && <p className="text-red-500 text-xs">{errors.productCode}</p>}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Service Type</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm font-bold">
                  {['Consultation', 'Diagnostic', 'Preventive', 'Restorative', 'Surgical', 'Orthodontic'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Duration (minutes)</label>
              <input type="number" value={formData.duration} onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm"/>
              {errors.duration && <p className="text-red-500 text-xs">{errors.duration}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Standard Price</label>
              <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm px-4 py-2.5 text-sm"/>
              {errors.price && <p className="text-red-500 text-xs">{errors.price}</p>}
            </div>
          </div>
          
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Description</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full h-24 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 text-sm" />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Assigned Providers</label>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm grid grid-cols-2 gap-2">
              {doctors.map(doc => (
                <label key={doc.id} className="flex items-center gap-3 p-2 rounded-sm hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.assignedDoctorIds?.includes(doc.id)}
                    onChange={() => handleDoctorToggle(doc.id)}
                    className="h-4 w-4 rounded text-[#0078d4] focus:ring-[#0078d4]"
                  />
                  <span className="text-xs font-bold">{doc.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm">
             <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Service Status</label>
             <div className="flex items-center gap-3">
               <span className={`text-xs font-bold ${formData.status === 'inactive' ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>Inactive</span>
               <button type="button" onClick={() => setFormData({...formData, status: formData.status === 'active' ? 'inactive' : 'active'})} className={`w-10 h-5 rounded-full p-0.5 transition-colors ${formData.status === 'active' ? 'bg-[#0078d4]' : 'bg-slate-300 dark:bg-slate-700'}`}>
                 <motion.div layout className="w-4 h-4 bg-white rounded-full shadow-md" />
               </button>
               <span className={`text-xs font-bold ${formData.status === 'active' ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>Active</span>
             </div>
          </div>

        </div>

        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#2b2b2b] shrink-0 flex justify-end">
          <button onClick={handleSubmit} className="px-8 py-3 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-2">
            <Save size={16}/> Save Service
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ServiceModal;
