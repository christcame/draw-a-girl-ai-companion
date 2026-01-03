
import React, { useState, useEffect } from 'react';

const DiceAnimation: React.FC<{ isLoading: boolean }> = ({ isLoading }) => {
  const [digits, setDigits] = useState([0, 0]);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setDigits([
        Math.floor(Math.random() * 10),
        Math.floor(Math.random() * 10)
      ]);
      setRotation(prev => prev + 45);
    }, 120);

    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="flex flex-col items-center justify-center my-8 space-y-4">
      <div className="flex gap-6">
        {[0, 1].map((i) => (
          <div 
            key={i}
            style={{ transform: `rotate(${i === 0 ? rotation : -rotation}deg)` }}
            className="w-16 h-16 bg-[#F5DEB3] border-2 border-[#7D5A5A] rounded-xl flex items-center justify-center shadow-lg transition-transform duration-150 ease-linear"
          >
            <span className="text-3xl font-black text-[#3A1F1F] font-mono">
              {digits[i]}
            </span>
          </div>
        ))}
      </div>
      <p className="text-[#A06A3A] font-bold animate-pulse uppercase tracking-widest text-sm">
        Processing Roll...
      </p>
    </div>
  );
};

export default DiceAnimation;
