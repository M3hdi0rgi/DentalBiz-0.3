import React from 'react';

interface IridescenceProps {
    color: number[];
    speed: number;
    style?: React.CSSProperties;
}

const Iridescence: React.FC<IridescenceProps> = ({ color, speed, style }) => {
    // Placeholder for missing Iridescence component logic.
    // Restoring basic functionality to prevent build errors.
    return (
        <div
            className="iridescence-placeholder"
            style={{
                ...style,
                background: `linear-gradient(135deg, 
                    rgba(${color[0] * 255}, ${color[1] * 255}, ${color[2] * 255}, 0.1) 0%, 
                    rgba(${color[0] * 255}, ${color[1] * 255}, ${color[2] * 255}, 0.05) 50%, 
                    transparent 100%)`,
                position: 'fixed',
                top: 0,
                left: 0,
                zIndex: -1,
                pointerEvents: 'none',
                width: '100%',
                height: '100%'
            }}
        />
    );
};

export default Iridescence;
