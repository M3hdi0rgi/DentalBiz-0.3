
export interface ProcedureMacro {
  id: string;
  code: string;
  category: 'Diagnostic' | 'Preventive' | 'Restorative' | 'Endodontic' | 'Periodontal' | 'Oral Surgery' | 'Prosthodontic';
  labelEn: string;
  labelFr: string;
  price: number;
  duration: number; // minutes
  defaultNoteEn: string;
  defaultNoteFr: string;
}

export const PROCEDURE_MACROS: ProcedureMacro[] = [
  {
    id: 'p1',
    code: 'D0120',
    category: 'Diagnostic',
    labelEn: 'Periodic Oral Evaluation',
    labelFr: 'Examen Buccal Périodique',
    price: 65,
    duration: 30,
    defaultNoteEn: 'Comprehensive oral examination performed. No significant changes noted.',
    defaultNoteFr: 'Examen buccal complet effectué. Aucun changement significatif.'
  },
  {
    id: 'p2',
    code: 'D1110',
    category: 'Preventive',
    labelEn: 'Prophylaxis - Adult',
    labelFr: 'Prophylaxie - Adulte',
    price: 95,
    duration: 60,
    defaultNoteEn: 'Scaling and polishing completed. Gingival health stable.',
    defaultNoteFr: 'Détartrage et polissage terminés. Santé gingivale stable.'
  },
  {
    id: 'p3',
    code: 'D2140',
    category: 'Restorative',
    labelEn: 'Amalgam - One Surface',
    labelFr: 'Amalgame - Une Surface',
    price: 180,
    duration: 45,
    defaultNoteEn: 'Caries removed. Cavity prepared and filled with amalgam.',
    defaultNoteFr: 'Carie éliminée. Cavité préparée et remplie d\'amalgame.'
  },
  {
    id: 'p4',
    code: 'D3330',
    category: 'Endodontic',
    labelEn: 'Molar Root Canal',
    labelFr: 'Traitement Endodontique Molaire',
    price: 1200,
    duration: 90,
    defaultNoteEn: 'Root canal therapy performed on molar. Canals debrided and obturated.',
    defaultNoteFr: 'Traitement de canal effectué sur molaire. Canaux débridés et obturés.'
  },
  {
    id: 'p5',
    code: 'D7140',
    category: 'Oral Surgery',
    labelEn: 'Simple Extraction',
    labelFr: 'Extraction Simple',
    price: 210,
    duration: 45,
    defaultNoteEn: 'Tooth extracted under local anesthesia. Hemostasis achieved.',
    defaultNoteFr: 'Dent extraite sous anesthésie locale. Hémostase obtenue.'
  },
  {
    id: 'p6',
    code: 'D6010',
    category: 'Prosthodontic',
    labelEn: 'Surgical Implant Placement',
    labelFr: 'Pose d\'Implant Chirurgical',
    price: 2500,
    duration: 120,
    defaultNoteEn: 'Osteotomy prepared and implant fixture placed with primary stability.',
    defaultNoteFr: 'Ostéotomie préparée et implant posé avec stabilité primaire.'
  }
];
