
import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Maximize2, Video, Sun, Contrast, RotateCcw, Download, ShieldCheck, Zap, FileSignature, Save, Columns, Layout, Trash2, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DBService, ClinicalImage } from '../../services/db';

const ImagingVault: React.FC<{ patientId: string }> = ({ patientId }) => {
  const [images, setImages] = useState<ClinicalImage[]>([]);
  const [selectedImg, setSelectedImg] = useState<ClinicalImage | null>(null);
  const [compareImg, setCompareImg] = useState<ClinicalImage | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedBlob, setCapturedBlob] = useState<string | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinNote, setPinNote] = useState('');
  const [isCompareMode, setIsCompareMode] = useState(false);
  
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [isInverted, setIsInverted] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const compareCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshImages = () => {
    setImages(DBService.getImages(patientId));
  };

  useEffect(() => {
    refreshImages();
  }, [patientId]);

  const renderCanvas = (imgData: ClinicalImage, canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imgData.url;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) ${isInverted ? 'invert(100%)' : ''}`;
      ctx.drawImage(img, 0, 0);
    };
  };

  useEffect(() => {
    if (selectedImg) renderCanvas(selectedImg, previewCanvasRef.current);
    if (compareImg) renderCanvas(compareImg, compareCanvasRef.current);
  }, [selectedImg, compareImg, brightness, contrast, isInverted, isCompareMode]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const newImage: ClinicalImage = {
          id: `IMG-${Math.random().toString(36).substr(2, 9)}`,
          url: base64,
          type: 'Intraoral', // Default, could be selectable
          date: new Date().toLocaleDateString(),
          notes: file.name
        };
        const current = DBService.getImages(patientId);
        DBService.saveImages(patientId, [newImage, ...current]);
        refreshImages();
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setIsCapturing(true);
    setCapturedBlob(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Camera Access Error:", err);
      setIsCapturing(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      setCapturedBlob(canvas.toDataURL('image/jpeg'));
      const stream = video.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const saveCapture = () => {
    if (capturedBlob) {
        const newImage: ClinicalImage = {
            id: `IMG-${Math.random().toString(36).substr(2, 9)}`,
            url: capturedBlob,
            type: 'Intraoral',
            date: new Date().toLocaleDateString(),
            notes: 'Camera Capture'
        };
        const current = DBService.getImages(patientId);
        DBService.saveImages(patientId, [newImage, ...current]);
        refreshImages();
        setIsCapturing(false);
    }
  };

  const handlePinInsight = () => {
    if (!selectedImg || !pinNote) return;
    DBService.addClinicalNote(patientId, {
      date: new Date().toLocaleDateString(),
      provider: 'Dr. Sarah Miller',
      note: `Radiographic Finding on ${selectedImg.notes}: ${pinNote}`
    });
    setPinNote('');
    setShowPinModal(false);
  };

  const toggleCompare = (img: ClinicalImage) => {
    if (isCompareMode) {
      if (selectedImg?.id === img.id) return;
      setCompareImg(img);
    } else {
      setSelectedImg(img);
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm("Permanently delete this image?")) {
      const current = DBService.getImages(patientId);
      const updated = current.filter(img => img.id !== id);
      DBService.saveImages(patientId, updated);
      refreshImages();
      if (selectedImg?.id === id) setSelectedImg(null);
      if (compareImg?.id === id) setCompareImg(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-slate-500">
            <Camera size={18} className="text-[#0078d4]" /> Clinical Radiology & Imaging
          </h3>
          <button 
            onClick={() => { setIsCompareMode(!isCompareMode); setCompareImg(null); }}
            className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest border transition-all ${isCompareMode ? 'bg-amber-500 text-white border-amber-600' : 'bg-white dark:bg-slate-800 text-slate-500'}`}
          >
            {isCompareMode ? 'Exit Compare' : 'Compare Mode'}
          </button>
        </div>
        <div className="flex gap-3">
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-sm text-[10px] font-black uppercase tracking-widest shadow-sm flex items-center gap-2 transition-all hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Upload size={16} /> Import File
            </button>
            <button 
              onClick={startCamera}
              className="px-5 py-2.5 bg-[#0078d4] text-white rounded-sm text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 transition-all hover:bg-[#005a9e]"
            >
              <Camera size={16} /> Capture
            </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {images.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 font-bold uppercase text-xs border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-sm">
                No images in vault.
            </div>
        )}
        {images.map(img => (
          <motion.div 
            key={img.id}
            whileHover={{ scale: 1.02 }}
            className={`group relative win-card aspect-square overflow-hidden cursor-pointer rounded-sm border-2 ${selectedImg?.id === img.id ? 'border-[#0078d4]' : compareImg?.id === img.id ? 'border-amber-500' : 'border-transparent'}`}
            onClick={() => toggleCompare(img)}
          >
            <img src={img.url} alt={img.notes} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity grayscale" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent p-3 flex flex-col justify-end">
              <span className="text-[8px] font-black uppercase text-blue-400 tracking-widest">{img.type}</span>
              <p className="text-[9px] font-bold text-white truncate uppercase">{img.notes}</p>
              <p className="text-[8px] text-slate-400 font-mono">{img.date}</p>
            </div>
            <button onClick={(e) => handleDelete(e, img.id)} className="absolute top-2 right-2 p-1.5 bg-black/40 text-white/70 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 hover:text-white transition-all">
              <Trash2 size={12} />
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedImg && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => { setSelectedImg(null); setCompareImg(null); }} />
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.98, opacity: 0 }}
              className="w-full max-w-[95vw] h-[90vh] bg-[#1a1a1a] border border-white/10 rounded-sm shadow-2xl relative flex flex-col overflow-hidden"
            >
              <div className="p-4 bg-black/60 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-3 border-r border-white/10 pr-6">
                      <Sun size={14} className="text-amber-400" />
                      <input type="range" min="50" max="200" value={brightness} onChange={(e) => setBrightness(parseInt(e.target.value))} className="w-20 h-1 bg-slate-700 rounded-full appearance-none accent-blue-500" />
                   </div>
                   <div className="flex items-center gap-3 border-r border-white/10 pr-6">
                      <Contrast size={14} className="text-blue-400" />
                      <input type="range" min="50" max="200" value={contrast} onChange={(e) => setContrast(parseInt(e.target.value))} className="w-20 h-1 bg-slate-700 rounded-full appearance-none accent-blue-500" />
                   </div>
                   <button onClick={() => setIsInverted(!isInverted)} className={`px-3 py-1 rounded text-[10px] font-black uppercase border ${isInverted ? 'bg-blue-600 text-white' : 'text-slate-400 border-white/10 hover:bg-white/5'}`}>Invert</button>
                   <button onClick={() => { setBrightness(100); setContrast(100); setIsInverted(false); }} className="text-[10px] font-black uppercase text-slate-500 hover:text-white flex items-center gap-1"><RotateCcw size={12}/> Reset</button>
                </div>
                
                <div className="flex items-center gap-4">
                   <button onClick={() => setShowPinModal(true)} className="px-4 py-1.5 bg-emerald-600 text-white rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-emerald-500">
                      <Zap size={14}/> Add Diagnostic Pin
                   </button>
                   <button onClick={() => { setSelectedImg(null); setCompareImg(null); }} className="p-1 text-slate-500 hover:text-white transition-colors"><X size={24}/></button>
                </div>
              </div>

              <div className="flex-1 bg-black flex overflow-hidden">
                <div className={`flex-1 flex flex-col items-center justify-center p-8 border-r border-white/5 relative ${compareImg ? 'bg-slate-900/20' : ''}`}>
                   <p className="absolute top-4 left-6 text-[10px] font-black uppercase text-blue-500 tracking-[0.2em]">{selectedImg.notes} • {selectedImg.date}</p>
                   <canvas ref={previewCanvasRef} className="max-w-full max-h-full object-contain shadow-[0_0_80px_rgba(0,0,0,0.8)]" />
                </div>
                
                {compareImg && (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 relative bg-amber-900/5 animate-in slide-in-from-right-10 duration-500">
                    <p className="absolute top-4 left-6 text-[10px] font-black uppercase text-amber-500 tracking-[0.2em]">{compareImg.notes} • {compareImg.date}</p>
                    <canvas ref={compareCanvasRef} className="max-w-full max-h-full object-contain shadow-[0_0_80px_rgba(0,0,0,0.8)]" />
                    <button onClick={() => setCompareImg(null)} className="absolute top-4 right-6 p-1 text-slate-500 hover:text-white"><X size={16}/></button>
                  </div>
                )}

                {isCompareMode && !compareImg && (
                  <div className="flex-1 flex items-center justify-center border-l border-dashed border-white/10 bg-white/[0.02]">
                     <div className="text-center space-y-4">
                        <Columns size={40} className="mx-auto text-slate-700" />
                        <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-12 leading-relaxed">Select a second image from the vault background to initiate side-by-side comparison</p>
                     </div>
                  </div>
                )}
              </div>
              
              <div className="h-10 bg-black/80 px-6 flex items-center justify-between border-t border-white/5">
                 <div className="flex items-center gap-4 text-[9px] font-black uppercase text-slate-500">
                    <span>Patient Identifier: #{patientId.slice(0,8)}</span>
                    <span className="w-1 h-1 bg-slate-700 rounded-full" />
                    <span>Radiology Node: Operatory 01</span>
                 </div>
                 <div className="flex items-center gap-2 text-emerald-500">
                    <ShieldCheck size={12} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Medical Record Integrity Confirmed</span>
                 </div>
              </div>
            </motion.div>

            <AnimatePresence>
               {showPinModal && (
                 <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="absolute z-[2010] w-full max-w-md bg-white dark:bg-[#2b2b2b] p-8 rounded-sm shadow-2xl border border-slate-200 dark:border-slate-800">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-3 uppercase"><FileSignature size={20} className="text-[#0078d4]"/> Clinical Finding</h3>
                    <textarea 
                      value={pinNote}
                      onChange={(e) => setPinNote(e.target.value)}
                      placeholder="Enter radiographic findings or clinical notes..."
                      className="w-full h-32 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-sm text-sm outline-none focus:ring-1 focus:ring-blue-500 mb-6"
                    />
                    <div className="flex gap-3">
                       <button onClick={() => setShowPinModal(false)} className="flex-1 py-3 text-[10px] font-black uppercase text-slate-500">Cancel</button>
                       <button onClick={handlePinInsight} className="flex-1 py-3 bg-[#0078d4] text-white rounded-sm text-[10px] font-black uppercase tracking-widest">Save Finding</button>
                    </div>
                 </motion.div>
               )}
            </AnimatePresence>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCapturing && (
          <div className="fixed inset-0 z-[3000] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setIsCapturing(false)} />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-2xl bg-white dark:bg-[#1e1e1e] border border-white/10 rounded-sm shadow-2xl relative p-8 flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                 <h3 className="text-xl font-black uppercase flex items-center gap-3"><Video className="text-blue-500" /> Digital Sensor Exposure</h3>
                 <button onClick={() => setIsCapturing(false)} className="text-slate-500 hover:text-white transition-colors"><X size={24}/></button>
              </div>

              <div className="aspect-video bg-black rounded-sm overflow-hidden relative border border-white/5 shadow-2xl">
                {!capturedBlob ? (
                  <>
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                       <div className="w-1/2 h-2/3 border border-white/20 rounded-lg flex items-center justify-center">
                          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                       </div>
                    </div>
                  </>
                ) : (
                  <img src={capturedBlob} className="w-full h-full object-cover grayscale" />
                )}
                <canvas ref={canvasRef} className="hidden" />
              </div>

              <div className="mt-8 flex gap-4">
                {!capturedBlob ? (
                  <button 
                    onClick={capturePhoto}
                    className="flex-1 py-4 bg-red-600 text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl shadow-red-600/20 hover:bg-red-500"
                  >
                    Trigger Sensor
                  </button>
                ) : (
                  <>
                    <button onClick={() => setCapturedBlob(null)} className="flex-1 py-4 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white rounded-sm font-black text-xs uppercase tracking-widest">Discard</button>
                    <button 
                      onClick={saveCapture}
                      className="flex-1 py-4 bg-[#0078d4] text-white rounded-sm font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:bg-[#005a9e]"
                    >
                      Save to Vault
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ImagingVault;
