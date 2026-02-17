import React from 'react';
import { MessageCircle } from 'lucide-react';
import { generateWhatsAppLink, canContactViaWhatsApp, formatPhoneDisplay } from '../../utils/phone';

interface WhatsAppButtonProps {
    phone: string;
    patientName?: string;
    message?: string;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'primary' | 'secondary' | 'ghost';
    className?: string;
    showIcon?: boolean;
    children?: React.ReactNode;
}

/**
 * WhatsApp Contact Button Component
 * Generates deep link to WhatsApp with optional pre-filled message
 */
export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
    phone,
    patientName,
    message,
    size = 'md',
    variant = 'primary',
    className = '',
    showIcon = true,
    children
}) => {
    const isValid = canContactViaWhatsApp(phone);

    const handleClick = () => {
        if (!isValid) return;

        // Build message if not provided
        let finalMessage = message;
        if (!finalMessage && patientName) {
            finalMessage = `Hello ${patientName}, this is a message from your dental clinic.`;
        }

        const whatsappUrl = generateWhatsAppLink(phone, finalMessage);
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };

    // Size classes
    const sizeClasses = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base'
    };

    // Variant classes
    const variantClasses = {
        primary: 'bg-green-600 hover:bg-green-700 text-white shadow-sm',
        secondary: 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 shadow-sm',
        ghost: 'bg-transparent hover:bg-green-50 text-green-600 border border-green-200'
    };

    // Icon size
    const iconSize = size === 'sm' ? 14 : size === 'md' ? 16 : 18;

    return (
        <button
            onClick={handleClick}
            disabled={!isValid}
            className={`
        inline-flex items-center gap-2 rounded-lg font-medium transition-all
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${!isValid ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
            title={
                isValid
                    ? `Contact ${patientName || 'patient'} via WhatsApp (${formatPhoneDisplay(phone)})`
                    : 'Invalid phone number for WhatsApp'
            }
        >
            {showIcon && <MessageCircle size={iconSize} />}
            {children || 'WhatsApp'}
        </button>
    );
};

export default WhatsAppButton;
