
import React, { useState } from 'react';
import { ScannerSettings } from '../types';

interface Props {
  settings: ScannerSettings;
  setSettings: (s: ScannerSettings) => void;
  isSearching: boolean;
  onScan: () => void;
  onCapture: () => void;
  canCapture: boolean;
}

const BottomControls: React.FC<Props> = ({ settings, setSettings, isSearching, onScan, onCapture, canCapture }) => {
  const [isRippling, setIsRippling] = useState(false);
  const filters: Array<ScannerSettings['filter']> = ['NORMAL', 'THERMAL', 'UV', 'EMF'];

  const handleScanClick = () => {
    setIsRippling(true);
    setTimeout(() => setIsRippling(false), 600);
    onScan();
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-black via-black/80 to-transparent flex items-center justify-between px-8 z-40">
      {/* Filter Selection */}
      <div className="flex gap-2">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setSettings({ ...settings, filter: f })}
            className={`w-12 h-12 flex items-center justify-center border transition-all ${
              settings.filter === f 
                ? 'bg-green-500 border-green-400 text-black shadow-[0_0_15px_rgba(34,197,94,0.5)]' 
                : 'bg-black/40 border-white/20 text-white/60 hover:border-white/40'
            }`}
          >
            <i className={`fa-solid ${
              f === 'NORMAL' ? 'fa-eye' : 
              f === 'THERMAL' ? 'fa-temperature-half' : 
              f === 'UV' ? 'fa-sun' : 'fa-wave-square'
            } text-sm`}></i>
          </button>
        ))}
      </div>

      {/* Dynamic Action Area */}
      <div className="flex items-center gap-6">
        {/* Main Action Button (Scan/Abort) */}
        <button 
          onClick={handleScanClick}
          className={`relative group w-20 h-20 rounded-full flex items-center justify-center transition-all active:scale-95 overflow-hidden ${
            isSearching 
              ? 'bg-red-600/20 border-2 border-red-500' 
              : 'bg-white/10 border-2 border-white/20 hover:bg-white/20'
          }`}
        >
          {isRippling && <div className="absolute inset-0 animate-flash z-0"></div>}
          {isRippling && <div className="absolute inset-0 rounded-full border-2 border-white/50 animate-ripple pointer-events-none z-10"></div>}

          <div className={`w-14 h-14 rounded-full border-4 flex items-center justify-center relative z-20 ${
              isSearching ? 'border-red-500' : 'border-white/60'
          }`}>
              <div className={`w-8 h-8 rounded-full ${isSearching ? 'bg-red-500 animate-pulse' : 'bg-white/40'}`}></div>
          </div>
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest text-white/50 uppercase">
              {isSearching ? 'ABORT' : 'SCAN'}
          </span>
        </button>

        {/* Capture Button (Conditionally Visible) */}
        <div className={`transition-all duration-500 transform ${canCapture ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
          <button 
            onClick={onCapture}
            className="group w-24 h-14 bg-red-600 border border-red-400 text-white flex flex-col items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.5)] active:scale-90"
          >
            <i className="fa-solid fa-bolt text-xs mb-1 animate-pulse"></i>
            <span className="text-[10px] font-bold tracking-[0.2em]">TRAP</span>
          </button>
        </div>
      </div>

      {/* Slider for Gain */}
      <div className="flex flex-col items-end gap-2">
        <div className="text-[10px] text-white/40 uppercase font-bold">Gain Control</div>
        <input 
          type="range" 
          min="0.1" 
          max="1" 
          step="0.1"
          value={settings.gain}
          onChange={(e) => setSettings({ ...settings, gain: parseFloat(e.target.value) })}
          className="w-32 accent-green-500 bg-white/10 h-1 rounded-full appearance-none cursor-pointer"
        />
        <div className="flex justify-between w-32 text-[8px] text-white/20 mt-1">
          <span>MIN</span>
          <span>MAX</span>
        </div>
      </div>
    </div>
  );
};

export default BottomControls;
