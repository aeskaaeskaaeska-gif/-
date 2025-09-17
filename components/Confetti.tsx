
import React from 'react';

const ConfettiPiece: React.FC<{ initialX: number; initialY: number; rotation: number; delay: number; color: string }> = ({ initialX, initialY, rotation, delay, color }) => {
    return (
        <div
            className="absolute w-2 h-4"
            style={{
                left: `${initialX}%`,
                top: `${initialY}%`,
                transform: `rotate(${rotation}deg)`,
                animation: `fall 3s ${delay}s linear forwards`,
                backgroundColor: color,
                opacity: 0,
            }}
        />
    );
};

const Confetti: React.FC = () => {
    const pieces = Array.from({ length: 100 }).map((_, i) => ({
        id: i,
        initialX: Math.random() * 100,
        initialY: -10 - Math.random() * 20,
        rotation: Math.random() * 360,
        delay: Math.random() * 2,
        color: ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800'][Math.floor(Math.random() * 15)],
    }));

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <style>
                {`
                @keyframes fall {
                    0% { transform: translateY(0vh) rotate(var(--start-rotation)); opacity: 1; }
                    100% { transform: translateY(110vh) rotate(calc(var(--start-rotation) + 360deg)); opacity: 0; }
                }
                `}
            </style>
            {pieces.map(p => (
                <div
                    key={p.id}
                    className="absolute w-2 h-4"
                    style={{
                        left: `${p.initialX}%`,
                        top: '-10%',
                        backgroundColor: p.color,
                        animation: `fall ${2 + Math.random() * 2}s ${p.delay}s linear infinite`,
                        '--start-rotation': `${p.rotation}deg`
                    } as React.CSSProperties}
                />
            ))}
        </div>
    );
};

export default Confetti;
