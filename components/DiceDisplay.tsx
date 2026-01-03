
import React from 'react';
import { DiceRolls } from '../types';

interface DiceDisplayProps {
  rolls: DiceRolls | null;
}

const DiceDisplay: React.FC<DiceDisplayProps> = ({ rolls }) => {
  if (!rolls) return null;

  const items = [
    { label: 'Appearance', value: `${rolls.selectedHeight}, ${rolls.selectedBuild}` },
    { label: 'Hair', value: `${rolls.selectedHair} ${rolls.selectedHairStyle}` },
    { label: 'Outfit', value: rolls.selectedOutfit },
    { label: 'Details', value: `${rolls.selectedAccessories}${rolls.selectedTattoos !== 'no tattoos' ? `, ${rolls.selectedTattoos}` : ''}` },
    { label: 'Vibe', value: `${rolls.selectedPhotoType} (${rolls.selectedDimensions})` },
    { label: 'Action', value: rolls.selectedActivity },
    { label: 'Variations', value: rolls.selectedVariations },
  ];

  return (
    <div className="mt-6 p-6 bg-[#5C3A3A] rounded-3xl border-4 border-[#E1AF6A]/30 shadow-inner group">
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
        {items.map((item, index) => (
          <div key={index} className="flex flex-col items-center sm:items-start group/item max-w-[150px]">
            <span className="text-[10px] uppercase font-black text-[#E1AF6A]/70 tracking-widest">{item.label}</span>
            <span className="text-sm text-white font-bold capitalize leading-tight group-hover/item:text-[#E1AF6A] transition-colors line-clamp-2">
              {item.value || 'N/A'}
            </span>
          </div>
        ))}
      </div>
      
      {/* Decorative unified description */}
      <div className="mt-6 pt-4 border-t border-[#E1AF6A]/10 text-xs text-[#E1AF6A]/80 italic font-medium leading-relaxed">
        Rolling for a {rolls.selectedHeight} character with {rolls.selectedHair} {rolls.selectedHairStyle} hair, 
        wearing {rolls.selectedOutfit}...
      </div>
    </div>
  );
};

export default DiceDisplay;
