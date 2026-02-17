import React, { useState, useRef, useEffect } from 'react';
import { Search, User, X } from 'lucide-react';
import { Patient } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';

interface PatientSearchInputProps {
    patients: Patient[];
    onSelect: (patient: Patient) => void;
    selectedPatient?: Patient | null;
    onClear?: () => void;
    placeholder?: string;
    className?: string;
    autoFocus?: boolean;
}

/**
 * Patient Search Input with Typeahead/Autocomplete
 * Features:
 * - Debounced search for performance
 * - Keyboard navigation (↑↓ Enter Esc)
 * - Displays full name, phone, and patient ID
 * - Handles large datasets efficiently
 */
export const PatientSearchInput: React.FC<PatientSearchInputProps> = ({
    patients,
    onSelect,
    selectedPatient,
    onClear,
    placeholder = 'Search patient by name, phone, or ID...',
    className = '',
    autoFocus = false
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const debouncedSearch = useDebounce(searchTerm, 300);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Filter patients based on search term
    const filteredPatients = React.useMemo(() => {
        if (!debouncedSearch || debouncedSearch.length < 2) return [];

        const term = debouncedSearch.toLowerCase();

        return patients
            .filter(patient => {
                const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase();
                const phone = patient.phone.replace(/\D/g, '');
                const searchPhone = term.replace(/\D/g, '');

                return (
                    fullName.includes(term) ||
                    phone.includes(searchPhone) ||
                    patient.id.toLowerCase().includes(term) ||
                    patient.email.toLowerCase().includes(term)
                );
            })
            .slice(0, 50); // Limit to 50 results for performance
    }, [debouncedSearch, patients]);

    // Reset highlighted index when results change
    useEffect(() => {
        setHighlightedIndex(0);
    }, [filteredPatients]);

    // Handle keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen || filteredPatients.length === 0) {
            if (e.key === 'ArrowDown') {
                setIsOpen(true);
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex(prev =>
                    prev < filteredPatients.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex(prev => (prev > 0 ? prev - 1 : 0));
                break;
            case 'Enter':
                e.preventDefault();
                if (filteredPatients[highlightedIndex]) {
                    handleSelect(filteredPatients[highlightedIndex]);
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsOpen(false);
                inputRef.current?.blur();
                break;
        }
    };

    // Scroll highlighted item into view
    useEffect(() => {
        if (dropdownRef.current) {
            const highlightedElement = dropdownRef.current.children[highlightedIndex] as HTMLElement;
            if (highlightedElement) {
                highlightedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        }
    }, [highlightedIndex]);

    const handleSelect = (patient: Patient) => {
        onSelect(patient);
        setSearchTerm(`${patient.firstName} ${patient.lastName}`);
        setIsOpen(false);
        inputRef.current?.blur();
    };

    const handleClear = () => {
        setSearchTerm('');
        setIsOpen(false);
        if (onClear) onClear();
        inputRef.current?.focus();
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                inputRef.current &&
                !inputRef.current.contains(e.target as Node) &&
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Update search term when selected patient changes externally
    useEffect(() => {
        if (selectedPatient) {
            setSearchTerm(`${selectedPatient.firstName} ${selectedPatient.lastName}`);
        }
    }, [selectedPatient]);

    return (
        <div className={`relative ${className}`}>
            <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Search size={18} />
                </div>

                <input
                    ref={inputRef}
                    type="text"
                    value={searchTerm}
                    onChange={e => {
                        setSearchTerm(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => {
                        if (searchTerm.length >= 2) setIsOpen(true);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    autoFocus={autoFocus}
                    className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />

                {searchTerm && (
                    <button
                        onClick={handleClear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* Dropdown */}
            {isOpen && filteredPatients.length > 0 && (
                <div
                    ref={dropdownRef}
                    className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl max-h-80 overflow-y-auto"
                >
                    {filteredPatients.map((patient, index) => (
                        <div
                            key={patient.id}
                            onClick={() => handleSelect(patient)}
                            onMouseEnter={() => setHighlightedIndex(index)}
                            className={`
                px-4 py-3 cursor-pointer transition-colors border-b border-slate-100 dark:border-slate-800 last:border-b-0
                ${index === highlightedIndex
                                    ? 'bg-blue-50 dark:bg-blue-900/20'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                                }
              `}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                                    {patient.firstName[0]}{patient.lastName[0]}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                            {patient.firstName} {patient.lastName}
                                        </span>
                                        {patient.status === 'inactive' && (
                                            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                                                Inactive
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        <span>{patient.phone}</span>
                                        <span className="text-slate-300 dark:text-slate-600">•</span>
                                        <span className="font-mono">{patient.id.substring(0, 8)}</span>
                                        {patient.email && (
                                            <>
                                                <span className="text-slate-300 dark:text-slate-600">•</span>
                                                <span className="truncate">{patient.email}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* No results */}
            {isOpen && searchTerm.length >= 2 && filteredPatients.length === 0 && (
                <div className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-6 text-center">
                    <User size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        No patients found matching "{searchTerm}"
                    </p>
                </div>
            )}

            {/* Hint */}
            {!isOpen && searchTerm.length > 0 && searchTerm.length < 2 && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Type at least 2 characters to search
                </p>
            )}
        </div>
    );
};

export default PatientSearchInput;
