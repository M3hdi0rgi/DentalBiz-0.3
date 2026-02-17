
import React from 'react';
import { ToothStatus } from '../../types';

export type ToothType = 'molar' | 'premolar' | 'canine' | 'incisor';

interface AnatomicalToothProps {
  number: number | string; // The display number (e.g. "18" or "3")
  id: number; // The internal universal ID (1-32)
  type: ToothType;
  position: 'upper' | 'lower';
  surfaces: {
    occlusal: ToothStatus;
    buccal: ToothStatus;
    lingual: ToothStatus;
    mesial: ToothStatus;
    distal: ToothStatus;
  };
  overallStatus?: ToothStatus;
  isSelected: boolean;
  onSelect: (surface: string) => void;
  conditions?: string[];
}

const AnatomicalTooth: React.FC<AnatomicalToothProps> = ({ 
  number, id, type, position, surfaces, overallStatus, isSelected, onSelect, conditions = []
}) => {
  
  // --- Visual Config ---
  const isExtracted = overallStatus === ToothStatus.EXTRACTED;
  const isImpacted = overallStatus === ToothStatus.IMPACTED;
  const isImplant = overallStatus === ToothStatus.IMPLANT;
  const isMissing = overallStatus === ToothStatus.PONTIC; // Bridge Pontic

  const getFill = (status: ToothStatus) => {
    switch (status) {
      case ToothStatus.CARIES: return '#ef4444'; // Red
      case ToothStatus.FILLED: return '#3b82f6'; // Blue (Amalgam/Composite distinction can be added later)
      case ToothStatus.CROWNED: return '#eab308'; // Gold/Yellow
      case ToothStatus.VENEER: return '#a5f3fc'; // Light Cyan
      case ToothStatus.SEALANT: return '#6ee7b7'; // Mint Green
      case ToothStatus.PLANNED: return '#a855f7'; // Purple
      case ToothStatus.WATCH: return '#fca5a5'; // Light Red/Pink
      default: return 'transparent'; // Show tooth body color
    }
  };

  const getBodyColor = () => {
    if (isMissing) return 'none'; // Pontic might be ghosted
    return '#fafafa'; // Clean Enamel White
  };

  // --- Path Generators (0-100 Coordinate System) ---
  // Centered at X=50. Crown Y range approx 50-100.
  
  const getPaths = () => {
    // Standard Molar Geometry
    if (type === 'molar') {
        return {
            body: "M20,60 Q20,50 35,45 Q50,40 65,45 Q80,50 80,60 L85,90 Q85,105 50,105 Q15,105 15,90 Z",
            occlusal: "M30,65 Q50,55 70,65 Q75,75 70,85 Q50,95 30,85 Q25,75 30,65 Z",
            buccal: position === 'upper' 
                ? "M20,60 Q50,40 80,60 L70,65 Q50,55 30,65 Z" // Top trapezoid
                : "M15,90 Q50,115 85,90 L70,85 Q50,95 30,85 Z", // Bottom trapezoid
            lingual: position === 'upper'
                ? "M15,90 Q50,115 85,90 L70,85 Q50,95 30,85 Z"
                : "M20,60 Q50,40 80,60 L70,65 Q50,55 30,65 Z",
            mesial: "M20,60 Q10,75 15,90 L30,85 Q25,75 30,65 Z",
            distal: "M80,60 Q90,75 85,90 L70,85 Q75,75 70,65 Z"
        };
    } 
    // Standard Premolar/Anterior Geometry (Generic rounded shape)
    else {
        return {
            body: "M25,60 Q25,50 50,45 Q75,50 75,60 L80,90 Q80,105 50,105 Q20,105 20,90 Z",
            occlusal: "M35,68 Q50,60 65,68 Q70,78 65,88 Q50,96 35,88 Q30,78 35,68 Z",
            buccal: position === 'upper'
                ? "M25,60 Q50,45 75,60 L65,68 Q50,60 35,68 Z"
                : "M20,90 Q50,110 80,90 L65,88 Q50,96 35,88 Z",
            lingual: position === 'upper'
                ? "M20,90 Q50,110 80,90 L65,88 Q50,96 35,88 Z"
                : "M25,60 Q50,45 75,60 L65,68 Q50,60 35,68 Z",
            mesial: "M25,60 Q15,75 20,90 L35,88 Q30,78 35,68 Z",
            distal: "M75,60 Q85,75 80,90 L65,88 Q70,78 65,68 Z"
        };
    }
  };

  const paths = getPaths();

  // Root Logic
  // Roots connect to the body at Y=60 (Upper) or Y=90 (Lower) conceptually in local space, 
  // but we render them behind the crown.
  // We use a predefined path and flip it for upper/lower.
  
  const renderRoot = () => {
    if (isImplant) {
        // Screw Graphic
        return (
            <g transform={position === 'upper' ? "translate(35, 5)" : "translate(35, 100) scale(1, -1)"}>
               <path d="M5,0 L25,0 L25,50 L5,50 Z" fill="url(#implantGradient)" stroke="#64748b" strokeWidth="1" />
               {[5,15,25,35,45].map(y => <line key={y} x1="2" y1={y} x2="28" y2={y} stroke="#475569" strokeWidth="1" />)}
            </g>
        );
    }

    const rootPath = type === 'molar'
        ? "M25,65 C25,40 15,10 20,5 C30,10 35,30 40,45 C45,30 50,10 60,5 C65,10 75,40 75,65" // Double root
        : "M30,65 C30,30 45,5 50,5 C55,5 70,30 70,65"; // Single root

    const transform = position === 'upper' 
        ? "translate(0, -10)" // Shift up to tuck under crown
        : "translate(0, 160) scale(1, -1)"; // Flip vertical and shift down

    return (
        <g transform={transform}>
            <path 
                d={rootPath} 
                fill="#f1f5f9" 
                stroke="#cbd5e1" 
                strokeWidth="1" 
                className="cursor-pointer hover:fill-blue-100 transition-colors"
                onClick={(e) => { e.stopPropagation(); onSelect('root'); }}
            />
            {/* RCT Line */}
            {(conditions.includes('rct') || overallStatus === ToothStatus.ROOT_CANAL) && (
                <path d={type === 'molar' ? "M30,60 L25,20 M70,60 L65,20" : "M50,60 L50,15"} stroke="#ec4899" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
            )}
            {/* Post & Core */}
            {(conditions.includes('post_core') || overallStatus === ToothStatus.POST_CORE) && (
                <line x1="50" y1="50" x2="50" y2="25" stroke="#eab308" strokeWidth="4" />
            )}
        </g>
    );
  };

  return (
    <div className={`relative flex flex-col items-center group select-none ${isSelected ? 'z-20' : 'z-0'}`}>
        
        {/* Number Label Upper */}
        {position === 'upper' && (
            <span className={`text-[9px] font-black mb-1 font-mono tracking-tighter ${isImpacted ? 'text-red-500' : 'text-slate-400'}`}>
                {number}
            </span>
        )}

        <div className={`w-12 h-20 relative transition-transform duration-300 ${isSelected ? 'scale-110 drop-shadow-xl' : 'scale-100 drop-shadow-sm'} ${isExtracted ? 'opacity-40 grayscale' : ''} ${isImpacted ? 'rotate-[15deg] translate-y-1' : ''}`}>
            <svg viewBox="0 0 100 150" className="w-full h-full overflow-visible">
                <defs>
                    <linearGradient id="implantGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#cbd5e1" />
                        <stop offset="50%" stopColor="#f1f5f9" />
                        <stop offset="100%" stopColor="#cbd5e1" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="2" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {/* Render Root Behind Crown */}
                {renderRoot()}

                {/* Crown Group */}
                <g className="transition-opacity hover:opacity-90">
                    {/* Base Body */}
                    <path d={paths.body} fill={getBodyColor()} stroke="#94a3b8" strokeWidth="1" className="dark:stroke-slate-600" />
                    
                    {/* Interactive Surfaces */}
                    {/* Occlusal */}
                    <path 
                        d={paths.occlusal} 
                        fill={getFill(surfaces.occlusal)} 
                        fillOpacity={surfaces.occlusal === ToothStatus.HEALTHY ? 0 : 0.8}
                        className="cursor-pointer hover:fill-blue-200/50 transition-colors"
                        onClick={(e) => { e.stopPropagation(); onSelect('occlusal'); }}
                    />
                    {/* Buccal */}
                    <path 
                        d={paths.buccal} 
                        fill={getFill(surfaces.buccal)} 
                        fillOpacity={surfaces.buccal === ToothStatus.HEALTHY ? 0 : 0.8}
                        className="cursor-pointer hover:fill-blue-200/50 transition-colors"
                        onClick={(e) => { e.stopPropagation(); onSelect('buccal'); }}
                    />
                    {/* Lingual */}
                    <path 
                        d={paths.lingual} 
                        fill={getFill(surfaces.lingual)} 
                        fillOpacity={surfaces.lingual === ToothStatus.HEALTHY ? 0 : 0.8}
                        className="cursor-pointer hover:fill-blue-200/50 transition-colors"
                        onClick={(e) => { e.stopPropagation(); onSelect('lingual'); }}
                    />
                    {/* Mesial */}
                    <path 
                        d={paths.mesial} 
                        fill={getFill(surfaces.mesial)} 
                        fillOpacity={surfaces.mesial === ToothStatus.HEALTHY ? 0 : 0.8}
                        className="cursor-pointer hover:fill-blue-200/50 transition-colors"
                        onClick={(e) => { e.stopPropagation(); onSelect('mesial'); }}
                    />
                    {/* Distal */}
                    <path 
                        d={paths.distal} 
                        fill={getFill(surfaces.distal)} 
                        fillOpacity={surfaces.distal === ToothStatus.HEALTHY ? 0 : 0.8}
                        className="cursor-pointer hover:fill-blue-200/50 transition-colors"
                        onClick={(e) => { e.stopPropagation(); onSelect('distal'); }}
                    />
                </g>

                {/* Overlays */}
                {overallStatus === ToothStatus.CROWNED && (
                    <path d={paths.body} fill="none" stroke="#eab308" strokeWidth="3" strokeDasharray="4 2" />
                )}
                {overallStatus === ToothStatus.EXTRACTED && (
                    <g stroke="#ef4444" strokeWidth="4" opacity="0.8">
                        <line x1="20" y1="40" x2="80" y2="110" />
                        <line x1="80" y1="40" x2="20" y2="110" />
                    </g>
                )}
                {overallStatus === ToothStatus.BRIDGE && (
                    <rect x="0" y="70" width="100" height="10" fill="#eab308" opacity="0.5" rx="5" />
                )}
            </svg>

            {/* Selection Halo */}
            {isSelected && (
                <div className="absolute inset-0 border-2 border-blue-500 rounded-lg pointer-events-none animate-pulse" style={{ margin: '-4px' }} />
            )}
        </div>

        {/* Number Label Lower */}
        {position === 'lower' && (
            <span className={`text-[9px] font-black mt-1 font-mono tracking-tighter ${isImpacted ? 'text-red-500' : 'text-slate-400'}`}>
                {number}
            </span>
        )}
    </div>
  );
};

export default AnatomicalTooth;
