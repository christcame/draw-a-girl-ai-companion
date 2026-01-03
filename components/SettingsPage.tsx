
import React, { useState } from 'react';
import { DiceConfig } from '../types';

interface SettingsPageProps {
  initialConfig: DiceConfig;
  onSave: (config: DiceConfig) => Promise<void>;
  onBack: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ initialConfig, onSave, onBack }) => {
  const [config, setConfig] = useState<DiceConfig>(initialConfig);
  const [newValues, setNewValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleAdd = (key: string) => {
    const val = newValues[key]?.trim();
    if (!val) return;
    
    setConfig(prev => ({
      ...prev,
      [key]: [...prev[key], val]
    }));
    setNewValues(prev => ({ ...prev, [key]: '' }));
  };

  const handleRemove = (key: string, index: number) => {
    setConfig(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(config);
      onBack();
    } catch (e) {
      console.error("Save failed", e);
      alert("Failed to save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const configKeys = [
    { key: 'hairColors', label: 'Hair Colors', placeholder: 'Add new hair color' },
    { key: 'hairStyles', label: 'Hair Styles', placeholder: 'Add new hair style' },
    { key: 'builds', label: 'Builds', placeholder: 'Add new build' },
    { key: 'outfits', label: 'Outfits', placeholder: 'Add new outfit' },
    { key: 'accessories', label: 'Accessories', placeholder: 'Add new accessory' },
    { key: 'tattoos', label: 'Tattoos', placeholder: 'Add new tattoo' },
    { key: 'heights', label: 'Heights', placeholder: 'Add new height' },
    { key: 'activities', label: 'Activities', placeholder: 'Add new activity' },
    { key: 'imageDimensions', label: 'Image Dimensions', placeholder: 'Add new dimension' },
    { key: 'photoTypes', label: 'Photo Types', placeholder: 'Add new photo type' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-2xl border-t-8 border-[#E05A32]">
      <div className="flex flex-col items-center mb-10 border-b border-[#FDF5F2] pb-6">
        <h2 className="text-3xl font-black text-[#A06A3A] uppercase tracking-tighter">Customize Dice Values</h2>
        <p className="text-[#7D5A5A] text-xs font-bold mt-2 uppercase tracking-widest opacity-60">Fine-tune your generator probabilities</p>
      </div>

      <div className="space-y-12 max-h-[65vh] overflow-y-auto pr-4 scrollbar-thin">
        {configKeys.map(({ key, label, placeholder }) => (
          <div key={key} className="space-y-4">
            <h3 className="text-lg font-black text-[#A06A3A] text-center">{label}</h3>
            
            <div className="border-2 border-[#E1AF6A]/20 rounded-2xl overflow-hidden bg-white shadow-inner">
              <div className="max-h-64 overflow-y-auto scrollbar-thin">
                {config[key].length > 0 ? (
                  config[key].map((item, index) => (
                    <div 
                      key={index} 
                      className={`flex items-center justify-between p-3 border-b border-[#FDF5F2] last:border-b-0 group hover:bg-[#FDF5F2]/30 transition-colors`}
                    >
                      <span className="text-gray-800 font-bold ml-2">{item}</span>
                      <button 
                        onClick={() => handleRemove(key, index)}
                        className="bg-[#E54B4B] hover:bg-[#D43A3A] text-white text-[10px] font-black uppercase px-4 py-2 rounded-xl transition-all shadow-md active:scale-95"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-[#7D5A5A] italic opacity-50">No items in this list</div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <input 
                type="text"
                placeholder={placeholder}
                value={newValues[key] || ''}
                onChange={(e) => setNewValues(prev => ({ ...prev, [key]: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd(key)}
                className="flex-1 px-5 py-3 rounded-2xl border-2 border-[#A06A3A]/20 focus:border-[#E05A32] outline-none transition-all text-gray-800 font-bold bg-[#FDF5F2]/20"
              />
              <button 
                onClick={() => handleAdd(key)}
                className="bg-[#E05A32] hover:bg-[#C24F2A] text-white font-black px-6 py-3 rounded-2xl transition-all shadow-lg active:scale-95"
              >
                Add
              </button>
            </div>
            
            <div className="border-t border-dashed border-[#E1AF6A]/20 pt-2"></div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-col sm:flex-row gap-4">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex-1 bg-[#4D2C2C] hover:bg-[#3A1F1F] text-[#E1AF6A] font-black py-4 px-8 rounded-2xl transition-all transform hover:-translate-y-1 shadow-[0_6px_0_rgb(58,31,31)] active:shadow-none active:translate-y-1 uppercase tracking-widest text-sm disabled:opacity-50 disabled:transform-none"
        >
          {isSaving ? 'Saving...' : 'Save All Changes 💾'}
        </button>
        <button
          onClick={onBack}
          className="flex-1 bg-[#7D5A5A] hover:bg-[#5C3A3A] text-white font-black py-4 px-8 rounded-2xl transition-all transform hover:-translate-y-1 shadow-[0_6px_0_rgb(60,60,60,0.2)] active:shadow-none active:translate-y-1 uppercase tracking-widest text-sm"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
