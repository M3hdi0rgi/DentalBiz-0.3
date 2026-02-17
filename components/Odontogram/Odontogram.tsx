
import React, { useState, useEffect } from 'react';
import { ToothStatus, ToothState } from '../../types';
import { DBService } from '../../services/db';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Layers, X, PlusCircle, Baby, User, Activity, AlertCircle, 
  Scissors, Zap, Shield, Eye, Hexagon, Crown, Anchor, Divide,
  Globe, Info
} from 'lucide-react';
import { useToast } from '../UI/ToastProvider';
import AddToPlanModal from './AddToPlanModal';
import AnatomicalTooth, { ToothType } from './AnatomicalTooth';

type NumberingSystem = 'universal' | 'fdi';

const Odontogram: React.FC<{ patientId: string }> = ({ patientId }) => {
  const { showToast } = useToast();
  const [selectedTeeth, setSelectedTeeth] = useState<number[]>([]);
  const [activeSurface, setActiveSurface] = useState<string | undefined>(undefined);
  const [odontogramData, setOdontogramData] = useState<ToothState[]>([]);
  const [dentitionType, setDentitionType] = useState<'adult' | 'pediatric'>('adult');
  const [numberingSystem, setNumberingSystem] = useState<NumberingSystem>('universal');
  const [showAddToPlan, setShowAddToPlan] = useState(false);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const refreshData = () => {
    const p = DBService.getPatientById(patientId);
    if (p) setOdontogramData(p.odontogram || []);
  };

  useEffect(() => { refreshData(); }, [patientId]);

  // --- Helper: Numbering Logic ---
  const getDisplayNumber = (universalId: number): string => {
    if (dentitionType === 'pediatric') {
       // Pediatric Universal (A-T) mapping could go here, simplifying to A-T for now
       const alpha = "ABCDEFGHIJKLMNOPQRST";
       // Mapping 1-32 ranges to pediatric is complex, simplifying for UI Demo:
       // Typically Pediatric is A-J (Upper) and K-T (Lower).
       // We'll map mock IDs 41-60 to pediatric for safety in this demo
       if (universalId > 40) return alpha[universalId - 41];
       return "?";
    }

    if (numberingSystem === 'universal') return universalId.toString();

    // FDI Mapping
    // UR (1-8) -> 18-11
    if (universalId >= 1 && universalId <= 8) return (18 - (universalId - 1)).toString();
    // UL (9-16) -> 21-28
    if (universalId >= 9 && universalId <= 16) return (21 + (universalId - 9)).toString();
    // LL (17-24) -> 38-31
    if (universalId >= 17 && universalId <= 24) return (38 - (universalId - 17)).toString();
    // LR (25-32) -> 41-48
    if (universalId >= 25 && universalId <= 32) return (41 + (universalId - 25)).toString();

    return universalId.toString();
  };

  // --- Helper: Tooth Props ---
  const getToothType = (n: number): ToothType => {
    // 1-32 Universal Logic
    if ([1,2,3,14,15,16,17,18,19,30,31,32].includes(n)) return 'molar';
    if ([4,5,12,13,20,21,28,29].includes(n)) return 'premolar';
    if ([6,11,22,27].includes(n)) return 'canine';
    return 'incisor';
  };

  // --- Setup Arches (Universal IDs) ---
  const adultUpper = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
  const adultLower = [32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17];
  
  // Mock Pediatric IDs (41-50 Upper, 60-51 Lower)
  const pedoUpper = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50]; 
  const pedoLower = [60, 59, 58, 57, 56, 55, 54, 53, 52, 51];

  const currentUpper = dentitionType === 'adult' ? adultUpper : pedoUpper;
  const currentLower = dentitionType === 'adult' ? adultLower : pedoLower;

  const handleSelect = (id: number, surface?: string) => {
    if (activeTool) {
        applyTool(activeTool, [id], surface);
        return;
    }

    const newSelection = selectedTeeth.includes(id)
        ? selectedTeeth.filter(t => t !== id)
        : [...selectedTeeth, id];
    
    setSelectedTeeth(newSelection);
    if (surface) setActiveSurface(surface);
  };

  const applyTool = (tool: string, targetIds: number[], surface?: string) => {
    const p = DBService.getPatientById(patientId);
    if (!p) return;
    if (!p.odontogram) p.odontogram = [];

    targetIds.forEach(id => {
       let tooth = p.odontogram.find(t => t.number === id);
       if (!tooth) {
         tooth = { 
            number: id, 
            surfaces: { occlusal: ToothStatus.HEALTHY, buccal: ToothStatus.HEALTHY, lingual: ToothStatus.HEALTHY, mesial: ToothStatus.HEALTHY, distal: ToothStatus.HEALTHY },
            conditions: []
         };
         p.odontogram.push(tooth);
       }
       if (!tooth.conditions) tooth.conditions = [];

       switch (tool) {
           case 'clear':
               tooth.overallStatus = ToothStatus.HEALTHY;
               tooth.surfaces = { occlusal: ToothStatus.HEALTHY, buccal: ToothStatus.HEALTHY, lingual: ToothStatus.HEALTHY, mesial: ToothStatus.HEALTHY, distal: ToothStatus.HEALTHY };
               tooth.conditions = [];
               break;
           case ToothStatus.CARIES:
           case ToothStatus.FILLED:
           case ToothStatus.SEALANT:
           case ToothStatus.VENEER:
               const targetSurf = surface || activeSurface || 'occlusal';
               // If surface clicked on root, ignore surface tools
               if (targetSurf !== 'root') {
                   (tooth.surfaces as any)[targetSurf] = tool;
               }
               break;
           case ToothStatus.ROOT_CANAL:
           case ToothStatus.POST_CORE:
           case ToothStatus.APICOECTOMY:
               if(!tooth.conditions.includes(tool)) tooth.conditions.push(tool);
               break;
           default: // Whole tooth statuses
               tooth.overallStatus = tool as ToothStatus;
       }
    });

    DBService.savePatient(p);
    refreshData();
    if(activeTool) {
        showToast("Chart Updated", "success");
        // Don't clear tool for rapid entry
    }
  };

  const tools = [
      { id: ToothStatus.CARIES, label: 'Decay', color: 'bg-red-500', icon: AlertCircle },
      { id: ToothStatus.FILLED, label: 'Fill', color: 'bg-blue-500', icon: Layers },
      { id: ToothStatus.SEALANT, label: 'Seal', color: 'bg-emerald-400', icon: Hexagon },
      { id: ToothStatus.CROWNED, label: 'Crown', color: 'bg-amber-500', icon: Crown },
      { id: ToothStatus.VENEER, label: 'Veneer', color: 'bg-cyan-400', icon: Shield },
      { id: ToothStatus.ROOT_CANAL, label: 'RCT', color: 'bg-pink-500', icon: Zap },
      { id: ToothStatus.EXTRACTED, label: 'Ext', color: 'bg-slate-500', icon: Scissors },
      { id: ToothStatus.IMPLANT, label: 'Imp', color: 'bg-slate-700', icon: Activity },
      { id: ToothStatus.WATCH, label: 'Watch', color: 'bg-red-200', icon: Eye },
  ];

  return (
    <div className="flex flex-col h-full space-y-4">
        {/* Top Toolbar */}
        <div className="flex flex-col xl:flex-row justify-between p-3 bg-white dark:bg-[#1e1e1e] border border-slate-200 dark:border-slate-800 rounded-sm shadow-sm gap-4 items-center">
            <div className="flex items-center gap-4">
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-sm border dark:border-slate-700">
                    <button onClick={() => setDentitionType('adult')} className={`px-4 py-1.5 text-[10px] font-black uppercase rounded-sm flex items-center gap-2 ${dentitionType === 'adult' ? 'bg-white dark:bg-slate-700 text-[#0078d4] shadow-sm' : 'text-slate-500'}`}>
                        <User size={12}/> Perm
                    </button>
                    <button onClick={() => setDentitionType('pediatric')} className={`px-4 py-1.5 text-[10px] font-black uppercase rounded-sm flex items-center gap-2 ${dentitionType === 'pediatric' ? 'bg-white dark:bg-slate-700 text-[#0078d4] shadow-sm' : 'text-slate-500'}`}>
                        <Baby size={12}/> Pedo
                    </button>
                </div>
                <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />
                <button 
                    onClick={() => setNumberingSystem(prev => prev === 'universal' ? 'fdi' : 'universal')}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-sm hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-black uppercase text-slate-600 dark:text-slate-300"
                >
                    <Globe size={14} className="text-[#0078d4]" />
                    {numberingSystem === 'universal' ? 'Universal (1-32)' : 'FDI (ISO 3950)'}
                </button>
            </div>

            <div className="flex flex-wrap gap-1 justify-center">
                {tools.map(tool => (
                    <button 
                        key={tool.id}
                        onClick={() => {
                            if (selectedTeeth.length > 0) {
                                applyTool(tool.id, selectedTeeth);
                            } else {
                                setActiveTool(activeTool === tool.id ? null : tool.id);
                            }
                        }}
                        className={`px-3 py-2 rounded-sm border flex items-center gap-2 transition-all min-w-[90px] justify-center ${
                            activeTool === tool.id 
                            ? 'bg-slate-800 text-white border-slate-900 ring-2 ring-[#0078d4] ring-offset-1' 
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                        title={tool.label}
                    >
                        <div className={`w-2 h-2 rounded-full ${tool.color}`} />
                        <span className="text-[10px] font-black uppercase">{tool.label}</span>
                    </button>
                ))}
                <button 
                    onClick={() => {
                        if (selectedTeeth.length > 0) applyTool('clear', selectedTeeth);
                        setSelectedTeeth([]);
                        setActiveTool(null);
                    }}
                    className="px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-sm border border-transparent hover:border-red-200 text-[10px] font-black uppercase flex items-center gap-2"
                >
                    <X size={14}/> Clear
                </button>
            </div>
        </div>

        {/* Chart Area */}
        <div className="flex-1 bg-slate-50 dark:bg-[#111] p-8 rounded-sm border border-slate-200 dark:border-slate-800 relative overflow-hidden shadow-inner flex flex-col justify-center gap-12 select-none">
            
            {/* Upper Arch */}
            <div className="flex justify-center gap-1 xl:gap-2">
                {currentUpper.map(id => {
                    const data = odontogramData.find(t => t.number === id);
                    const surfaces = data?.surfaces || {
                        occlusal: ToothStatus.HEALTHY, buccal: ToothStatus.HEALTHY,
                        lingual: ToothStatus.HEALTHY, mesial: ToothStatus.HEALTHY, distal: ToothStatus.HEALTHY
                    };
                    return (
                        <AnatomicalTooth 
                            key={id}
                            id={id}
                            number={getDisplayNumber(id)}
                            type={getToothType(id)}
                            position="upper"
                            surfaces={surfaces}
                            overallStatus={data?.overallStatus}
                            conditions={data?.conditions}
                            isSelected={selectedTeeth.includes(id)}
                            onSelect={(surf) => handleSelect(id, surf)}
                        />
                    );
                })}
            </div>

            {/* Midline Guide */}
            <div className="flex items-center justify-center opacity-10 gap-4 pointer-events-none">
               <div className="h-px w-32 bg-slate-900 dark:bg-white" />
               <div className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">Midline</div>
               <div className="h-px w-32 bg-slate-900 dark:bg-white" />
            </div>

            {/* Lower Arch */}
            <div className="flex justify-center gap-1 xl:gap-2">
                {currentLower.map(id => {
                    const data = odontogramData.find(t => t.number === id);
                    const surfaces = data?.surfaces || {
                        occlusal: ToothStatus.HEALTHY, buccal: ToothStatus.HEALTHY,
                        lingual: ToothStatus.HEALTHY, mesial: ToothStatus.HEALTHY, distal: ToothStatus.HEALTHY
                    };
                    return (
                        <AnatomicalTooth 
                            key={id}
                            id={id}
                            number={getDisplayNumber(id)}
                            type={getToothType(id)}
                            position="lower"
                            surfaces={surfaces}
                            overallStatus={data?.overallStatus}
                            conditions={data?.conditions}
                            isSelected={selectedTeeth.includes(id)}
                            onSelect={(surf) => handleSelect(id, surf)}
                        />
                    );
                })}
            </div>

            {/* Active Tool Indicator */}
            {activeTool && (
                <motion.div 
                    initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-2 rounded-full shadow-xl z-30 flex items-center gap-3 pointer-events-none"
                >
                    <Activity size={16} className="text-[#0078d4] animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                        Click teeth to apply: <span className="text-[#0078d4]">{tools.find(t => t.id === activeTool)?.label}</span>
                    </span>
                </motion.div>
            )}
        </div>

        {/* Context Footer */}
        <AnimatePresence>
            {selectedTeeth.length > 0 && !activeTool && (
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="bg-white dark:bg-[#1e1e1e] p-4 border border-slate-200 dark:border-slate-800 rounded-sm shadow-2xl flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="flex -space-x-2">
                            {selectedTeeth.slice(0,5).map(id => (
                                <div key={id} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300 shadow-sm">
                                    {getDisplayNumber(id)}
                                </div>
                            ))}
                            {selectedTeeth.length > 5 && (
                                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-slate-600 flex items-center justify-center text-[9px] font-black text-slate-500">
                                    +{selectedTeeth.length - 5}
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase text-slate-700 dark:text-white">{selectedTeeth.length} Teeth Selected</p>
                            <p className="text-[10px] text-slate-400 font-medium">Ready for treatment planning</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setSelectedTeeth([])} className="px-4 py-2 text-slate-500 hover:text-red-500 text-[10px] font-black uppercase">Deselect All</button>
                        <button onClick={() => setShowAddToPlan(true)} className="px-6 py-2 bg-emerald-600 text-white rounded-sm text-[10px] font-black uppercase hover:bg-emerald-500 flex items-center gap-2 shadow-lg">
                            <PlusCircle size={14}/> Add to Treatment Plan
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        {showAddToPlan && selectedTeeth.length > 0 && (
            <AddToPlanModal 
              patientId={patientId}
              toothNumber={selectedTeeth[0]} // Defaults to first selected for demo
              surface={activeSurface}
              diagnosis={ToothStatus.PLANNED}
              onClose={() => {
                setShowAddToPlan(false);
                refreshData();
              }}
            />
        )}
    </div>
  );
};

export default Odontogram;
