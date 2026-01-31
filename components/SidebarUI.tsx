
import React from 'react';
import { GhostState } from '../types';

interface Props {
  ghost: GhostState | null;
  battery: number;
  filter: string;
  vaultCount: number;
}

const SidebarUI: React.FC<Props> = ({ ghost, battery, filter, vaultCount }) => {
  // Helper to determine aggression theme
  const getAggressionTheme = (val: number) => {
    if (val < 0.4) return { color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500', label: 'STABLE', pulse: 'animate-pulse' };
    if (val < 0.75) return { color: 'text-yellow-500', border: 'border-yellow-500/30', bg: 'bg-yellow-500', label: 'ACTIVE', pulse: 'animate-pulse' };
    return { color: 'text-red-600', border: 'border-red-600/50', bg: 'bg-red-600', label: 'CRITICAL', pulse: 'animate-bounce' };
  };

  const theme = ghost ? getAggressionTheme(ghost.aggression) : null;

  return (
    <div className="absolute right-4 top-16 bottom-32 w-44 flex flex-col gap-2 pointer-events-none z-30">
      {/* Battery - Compact */}
      <div className="bg-black/60 border border-green-500/30 p-2 backdrop-blur-md">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[8px] text-green-500/70 uppercase font-bold">PWR</span>
          <span className="text-[10px] text-green-400 font-bold">{battery}%</span>
        </div>
        <div className="h-1 bg-green-900/50 rounded-full overflow-hidden">
          <div className="h-full bg-green-500" style={{ width: `${battery}%` }}></div>
        </div>
      </div>

      {/* Spectral Vault - Compact */}
      <div className="bg-black/60 border border-blue-500/30 p-2 backdrop-blur-md">
        <div className="text-[8px] text-blue-400/70 uppercase tracking-widest mb-1 font-bold">Vault</div>
        <div className="flex items-center gap-2">
          <i className="fa-solid fa-box-archive text-[10px] text-blue-500"></i>
          <span className="text-base font-bold text-white leading-none">{vaultCount}</span>
          <span className="text-[8px] text-white/40 uppercase">Stored</span>
        </div>
      </div>

      {/* Entity Card - Compact */}
      <div className={`transition-all duration-700 bg-black/70 border ${ghost ? theme?.border : 'border-white/10'} p-2 backdrop-blur-md flex-1 flex flex-col shadow-2xl overflow-hidden`}>
        <div className="text-[8px] text-white/40 uppercase mb-1 tracking-widest flex justify-between">
          <span>Profile</span>
          {ghost && <span className={`font-bold ${theme?.color}`}>{theme?.label}</span>}
        </div>
        
        {ghost ? (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="mb-2">
              <div className={`text-xs font-bold uppercase tracking-tight leading-tight ${theme?.color}`}>{ghost.name}</div>
              <div className="text-[7px] text-white/50 leading-tight font-mono">CLASS: {ghost.type}</div>
            </div>
            
            {/* Dynamic Aggression Meter */}
            <div className="space-y-1">
              <div className="flex justify-between items-end">
                <span className="text-[8px] text-white/40 uppercase font-bold">Aggression</span>
                <span className={`text-[10px] font-mono font-bold ${theme?.color}`}>
                  {Math.round(ghost.aggression * 100)}%
                </span>
              </div>
              
              {/* Segmented LED Bar - Narrower */}
              <div className="flex gap-0.5 h-2 items-center">
                {[...Array(10)].map((_, i) => {
                  const segmentThreshold = (i + 1) / 10;
                  const isActive = ghost.aggression >= segmentThreshold;
                  return (
                    <div 
                      key={i}
                      className={`flex-1 h-full transition-all duration-300 ${
                        isActive 
                          ? `${theme?.bg}` 
                          : 'bg-white/5'
                      }`}
                      style={{ 
                        opacity: isActive ? 0.7 + Math.random() * 0.3 : 0.1,
                      }}
                    />
                  );
                })}
              </div>
              
              <div className="flex items-center gap-1.5 mt-1">
                <div className={`w-1.5 h-1.5 rounded-full ${theme?.bg} ${theme?.pulse}`} />
                <span className={`text-[7px] font-bold tracking-widest uppercase ${theme?.color}`}>
                  Kinetic Trace
                </span>
              </div>
            </div>

            <div className="text-[8px] text-white/30 italic leading-snug mt-auto border-t border-white/5 pt-2">
              {ghost.isCapturing 
                ? "CONTAINING..." 
                : ghost.aggression > 0.8 
                ? "HOSTILE INTENT DETECTED." 
                : "STABLE SIGNAL."}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center opacity-20">
            <i className="fa-solid fa-circle-nodes text-xl animate-spin-slow mb-1"></i>
            <span className="text-[8px] uppercase font-bold tracking-[0.2em]">Idle</span>
          </div>
        )}
      </div>

      {/* Spectrum Analyzer - Shorter */}
      <div className="bg-black/60 border border-green-500/30 p-1.5 backdrop-blur-md h-14 flex items-end justify-between overflow-hidden shrink-0">
        {[...Array(12)].map((_, i) => (
          <div 
            key={i} 
            className={`w-1 transition-all duration-75 ${ghost ? (ghost.aggression > 0.7 ? 'bg-red-500' : 'bg-green-500') : 'bg-green-900/40'}`}
            style={{ 
                height: `${Math.random() * (ghost ? (30 + ghost.aggression * 70) : 10)}%`,
            }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default SidebarUI;
