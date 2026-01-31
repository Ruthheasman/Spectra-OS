
import React, { useState } from 'react';
import { GhostType, GhostState } from '../types';

interface Props {
  ghost: GhostState;
  filter: string;
  gain: number;
}

// Using Unsplash as a more reliable CDN for global accessibility
const GHOST_ASSETS = {
  [GhostType.REVENANT]: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&q=80&w=600",
  [GhostType.SHADOW]: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=600",
  [GhostType.POLTERGEIST]: "https://images.unsplash.com/photo-1550684848-86a5d8727436?auto=format&fit=crop&q=80&w=600",
  [GhostType.ETHEREAL]: "https://images.unsplash.com/photo-1531306728370-e2eba9bd7bb1?auto=format&fit=crop&q=80&w=600",
  [GhostType.PHANTOM]: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=600",
};

const GhostRenderer: React.FC<Props> = ({ ghost, filter, gain }) => {
  const [loadError, setLoadError] = useState(false);
  const { type, position, visibility, isCapturing, distance } = ghost;

  const scale = (0.5 + (1 - distance) * 1.5) * (isCapturing ? 0.4 : 1);
  const horizontalPadding = 15;
  
  const edgeFade = position.x < horizontalPadding ? (position.x / horizontalPadding) : 
                   position.x > (100 - horizontalPadding) ? ((100 - position.x) / horizontalPadding) : 1;
  
  const finalVisibility = Math.max(0, visibility * Math.min(1, edgeFade));

  if (finalVisibility <= 0.05) return null;

  const getEntityStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      width: '400px',
      height: '500px',
      objectFit: 'contain',
      mixBlendMode: filter === 'NORMAL' ? 'screen' : 'screen',
      filter: `brightness(${1.5 + (gain * 1.0)}) blur(${isCapturing ? '15px' : '0px'})`,
      opacity: finalVisibility,
      transition: 'opacity 0.3s, transform 0.1s linear',
    };

    if (filter === 'UV') {
        base.filter += ' hue-rotate(120deg) saturate(400%) contrast(150%)';
    } else if (filter === 'THERMAL') {
        base.filter += ' invert(1) hue-rotate(180deg) brightness(2)';
    } else if (filter === 'EMF') {
        base.filter += ' contrast(200%) grayscale(1)';
    }

    return base;
  };

  return (
    <div 
      style={{
        position: 'absolute',
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        zIndex: 10,
        pointerEvents: 'none',
      }}
    >
      {!loadError ? (
        <img 
          src={GHOST_ASSETS[type]} 
          style={getEntityStyle()} 
          onError={() => setLoadError(true)}
          className={`${!isCapturing ? 'animate-drift' : ''}`}
          alt="Entity"
        />
      ) : (
        /* Wireframe Fallback if image fails to load */
        <div style={{...getEntityStyle(), display: 'flex', alignItems: 'center', justifyCenter: 'center', border: '2px dashed rgba(0,255,0,0.5)', borderRadius: '50%'}}>
           <div className="text-green-500 text-[10px] animate-pulse text-center w-full uppercase font-black">
             Visual Link Failure<br/>[Entity Render Error]
           </div>
        </div>
      )}
      
      {isCapturing && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-80 h-80 border-4 border-red-600 rounded-full animate-ping opacity-50"></div>
        </div>
      )}
    </div>
  );
};

export default GhostRenderer;
