
import React from 'react';
import { ScannerSettings, GhostState } from '../types';

interface Props {
  settings: ScannerSettings;
  activeGhost: GhostState | null;
  cameraAngle: number;
}

const ScannerOverlay: React.FC<Props> = ({ settings, activeGhost, cameraAngle }) => {
  // Each 5 degree mark is 32px wide. Total 360 deg = 72 marks.
  // We offset by 50% to center the current heading.
  const tapeOffset = -((cameraAngle / 5) * 32);

  return (
    <div className="absolute inset-0 pointer-events-none z-20 font-mono">
      {/* Moving Compass Tape - Core Fix */}
      <div className="absolute top-10 left-0 right-0 h-20 flex flex-col items-center">
        <div className="text-[12px] font-black text-green-500 mb-1 bg-black/80 px-4 py-0.5 border border-green-500/20">
            AZIMUTH: {Math.round(cameraAngle).toString().padStart(3, '0')}°
        </div>
        <div className="relative w-full h-8 overflow-hidden border-y border-green-500/20 bg-black/40">
          <div 
            className="absolute top-0 h-full flex items-center transition-transform duration-100 ease-out"
            style={{ transform: `translateX(calc(${tapeOffset}px + 50vw))` }}
          >
            {/* Render 3 sets of marks to handle wrap-around visually */}
            {[-1, 0, 1].map((setIndex) => (
                <div key={setIndex} className="flex h-full">
                    {[...Array(72)].map((_, i) => {
                        const deg = i * 5;
                        const label = deg === 0 ? 'N' : deg === 90 ? 'E' : deg === 180 ? 'S' : deg === 270 ? 'W' : (deg % 45 === 0 ? deg : '');
                        return (
                            <div key={i} className="flex flex-col items-center justify-center w-32 shrink-0" style={{ width: '32px' }}>
                                <div className={`w-[1px] ${label ? 'h-4 bg-green-500' : 'h-2 bg-green-500/40'}`}></div>
                                {label && <span className="text-[9px] text-green-500 font-black mt-1">{label}</span>}
                            </div>
                        );
                    })}
                </div>
            ))}
          </div>
          {/* Fixed Center Indicator */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-full bg-red-600 shadow-[0_0_10px_red] z-10"></div>
        </div>
      </div>

      {/* Target Radar */}
      <div className="absolute top-10 right-8 w-32 h-32 border border-green-500/30 rounded-full bg-black/60 overflow-hidden">
        <div className="absolute inset-0 animate-radar-sweep-180 bg-green-500/10 origin-bottom left-1/2"></div>
        {activeGhost && (
            <div 
                className="absolute w-3 h-3 bg-red-600 rounded-full animate-pulse transition-all duration-300"
                style={{ 
                    left: `${activeGhost.position.x}%`, 
                    top: `${40 + activeGhost.distance * 40}%`,
                    opacity: activeGhost.visibility
                }}
            >
                <div className="absolute inset-0 border border-white/40 rounded-full animate-ping"></div>
            </div>
        )}
        <div className="absolute bottom-1 left-0 right-0 text-[7px] text-green-500/40 text-center font-black uppercase">Entity Tracker</div>
      </div>

      {/* Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30">
          <div className="w-64 h-64 border border-white/10 rounded-full"></div>
          <div className="absolute w-0.5 h-12 bg-green-500"></div>
          <div className="absolute h-0.5 w-12 bg-green-500"></div>
      </div>
    </div>
  );
};

export default ScannerOverlay;
