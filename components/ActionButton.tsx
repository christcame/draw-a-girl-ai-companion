
import React from 'react';

interface ActionButtonProps {
    onClick: () => void;
    disabled?: boolean;
    children: React.ReactNode;
    className?: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({ onClick, disabled, children, className }) => (
    <button 
        onClick={onClick} 
        disabled={disabled} 
        className={`w-full bg-[#E05A32] hover:bg-[#C24F2A] text-white font-extrabold py-3 px-6 rounded-xl transition-all transform hover:-translate-y-1 shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none ${className}`}>
        {children}
    </button>
);

export default ActionButton;
