
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GhostType, GhostState, ScannerSettings } from './types';
import ScannerOverlay from './components/ScannerOverlay';
import GhostRenderer from './components/GhostRenderer';
import SidebarUI from './components/SidebarUI';
import BottomControls from './components/BottomControls';

const FOV = 80;

const App: React.FC = () => {
  const [scannerSettings, setSettings] = useState<ScannerSettings>({
    filter: 'NORMAL',
    gain: 0.5,
  });

  const [activeGhost, setActiveGhost] = useState<GhostState | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [battery, setBattery] = useState(88);
  const [vaultCount, setVaultCount] = useState(0);
  const [cameraAngle, setCameraAngle] = useState(0);
  const [hasSensorPermission, setHasSensorPermission] = useState<boolean | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  // Core Sensor logic
  useEffect(() => {
    const handleOrientation = (e: any) => {
      let heading = 0;
      
      // 1. iOS Check (Most reliable on iPhone)
      if (e.webkitCompassHeading !== undefined) {
        heading = e.webkitCompassHeading;
      } 
      // 2. Android Absolute Check
      else if (e.absolute && e.alpha !== null) {
        heading = (360 - e.alpha) % 360;
      }
      // 3. Fallback
      else if (e.alpha !== null) {
        heading = e.alpha % 360;
      }

      setCameraAngle(heading);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (hasSensorPermission === false || !window.DeviceOrientationEvent) {
        const pct = e.clientX / window.innerWidth;
        setCameraAngle(pct * 360);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('deviceorientationabsolute', handleOrientation);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [hasSensorPermission]);

  const requestSensors = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission();
        setHasSensorPermission(permission === 'granted');
      } catch (e) {
        setHasSensorPermission(false);
      }
    } else {
      setHasSensorPermission(true);
    }
  };

  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' },
            audio: false 
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Camera access denied", err);
      }
    };
    initCamera();
  }, []);

  const spawnGhost = useCallback(() => {
    const types = Object.values(GhostType);
    const randomType = types[Math.floor(Math.random() * types.length)];
    const names = ["Ethereal Lady", "The Tall One", "Slime Specimen", "Lost Skeleton", "Ancient Phantom"];
    
    // Spawn directly in front of whatever the camera is pointing at
    const worldAngle = (cameraAngle + (Math.random() * 20 - 10) + 360) % 360;
    
    const newGhost: GhostState = {
      id: Math.random().toString(36).substr(2, 4).toUpperCase(),
      type: randomType,
      worldAngle: worldAngle,
      distance: 0.3 + Math.random() * 0.4,
      position: { x: 50, y: 50 },
      visibility: 0,
      aggression: Math.random(),
      name: names[types.indexOf(randomType)],
      isCapturing: false
    };

    setActiveGhost(newGhost);
    setIsSearching(true);

    let v = 0;
    const interval = setInterval(() => {
      v += 0.05;
      setActiveGhost(prev => {
        if (!prev || prev.id !== newGhost.id || prev.isCapturing) return prev;
        return { ...prev, visibility: Math.min(v, 1) };
      });
      if (v >= 1) clearInterval(interval);
    }, 50);
  }, [cameraAngle]);

  // Screen mapping logic
  useEffect(() => {
    if (!activeGhost) return;

    let diff = activeGhost.worldAngle - cameraAngle;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    const xPos = 50 + (diff / (FOV / 2)) * 50;
    const yPos = 80 - (activeGhost.distance * 50);

    setActiveGhost(prev => prev ? { ...prev, position: { x: xPos, y: yPos } } : null);
  }, [cameraAngle, activeGhost?.worldAngle]);

  const handleCapture = () => {
    if (!activeGhost || activeGhost.visibility < 0.5) return;
    setActiveGhost(prev => prev ? { ...prev, isCapturing: true } : null);
    setBattery(b => Math.max(0, b - 10));
    setTimeout(() => {
      setVaultCount(v => v + 1);
      setActiveGhost(null);
      setIsSearching(false);
    }, 2000);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black font-mono">
      {hasSensorPermission === null && (
        <div className="absolute inset-0 z-[100] bg-black flex flex-col items-center justify-center p-8 text-center">
          <i className="fa-solid fa-compass text-6xl text-green-500 mb-8 animate-pulse"></i>
          <h2 className="text-xl font-black text-green-500 mb-2 tracking-[0.3em]">SENSOR LINK</h2>
          <p className="text-white/40 text-xs mb-10 max-w-xs">Spectra-OS requires compass data to stabilize entities in 3D space.</p>
          <button 
            onClick={requestSensors}
            className="px-12 py-4 border-2 border-green-500 text-green-500 font-black tracking-widest active:bg-green-500 active:text-black transition-all"
          >
            INITIALIZE
          </button>
        </div>
      )}

      <video ref={videoRef} autoPlay playsInline muted className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
          scannerSettings.filter === 'THERMAL' ? 'invert hue-rotate-180 brightness-150 saturate-200' : 
          scannerSettings.filter === 'UV' ? 'brightness-125 saturate-200 hue-rotate-[260deg]' :
          scannerSettings.filter === 'EMF' ? 'grayscale opacity-60 contrast-150' : ''
      }`} />

      {activeGhost && <GhostRenderer ghost={activeGhost} filter={scannerSettings.filter} gain={scannerSettings.gain} />}

      <ScannerOverlay settings={scannerSettings} activeGhost={activeGhost} cameraAngle={cameraAngle} />
      <SidebarUI ghost={activeGhost} battery={battery} filter={scannerSettings.filter} vaultCount={vaultCount} />
      <BottomControls settings={scannerSettings} setSettings={setSettings} isSearching={isSearching} onScan={isSearching ? () => { setActiveGhost(null); setIsSearching(false); } : spawnGhost} onCapture={handleCapture} canCapture={!!activeGhost && activeGhost.visibility > 0.5 && !activeGhost.isCapturing && activeGhost.position.x > 25 && activeGhost.position.x < 75} />
    </div>
  );
};

export default App;
