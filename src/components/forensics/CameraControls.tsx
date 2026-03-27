import React from 'react';

interface CameraControlsProps {
  isCameraEnabled: boolean;
  setIsCameraEnabled: (val: boolean) => void;
  cameraSettings: { exposure: number, colorTemp: number, depthOfField: boolean };
  setCameraSettings: (val: any) => void;
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  isCameraEnabled,
  setIsCameraEnabled,
  cameraSettings,
  setCameraSettings
}) => {
  return (
    <section className={`bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${!isCameraEnabled ? 'opacity-60' : ''}`}>
      <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">ILUMINAÇÃO_E_CÂMERA_FORENSE</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono font-bold ${isCameraEnabled ? 'text-accent' : 'opacity-40'}`}>
            {isCameraEnabled ? 'LIGADO' : 'DESLIGADO'}
          </span>
          <button 
            onClick={() => setIsCameraEnabled(!isCameraEnabled)} 
            className={`w-10 h-5 rounded-full transition-colors relative ${isCameraEnabled ? 'bg-accent' : 'bg-[var(--ink)]/20'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-[var(--paper)] transition-transform ${isCameraEnabled ? 'left-5.5' : 'left-0.5'}`} />
          </button>
        </div>
      </div>
      <div className={`p-6 space-y-6 ${!isCameraEnabled ? 'pointer-events-none grayscale' : ''}`}>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-mono font-bold uppercase">Exposição</label>
            <span className="text-xs font-mono text-accent">{cameraSettings.exposure > 0 ? `+${cameraSettings.exposure}` : cameraSettings.exposure}</span>
          </div>
          <input 
            type="range" 
            min="-2" 
            max="2" 
            step="0.1" 
            value={cameraSettings.exposure} 
            onChange={(e) => setCameraSettings({...cameraSettings, exposure: parseFloat(e.target.value)})} 
            className="w-full accent-accent h-1.5 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer" 
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-mono font-bold uppercase">Temperatura</label>
            <span className="text-xs font-mono text-accent">{cameraSettings.colorTemp}K</span>
          </div>
          <input 
            type="range" 
            min="2000" 
            max="10000" 
            step="100" 
            value={cameraSettings.colorTemp} 
            onChange={(e) => setCameraSettings({...cameraSettings, colorTemp: parseInt(e.target.value)})} 
            className="w-full accent-accent h-1.5 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer" 
          />
        </div>
        <div className="flex items-center justify-between p-3 bg-[var(--ink)]/5 rounded-xl border border-[var(--border-color)]">
          <label className="text-xs font-mono font-bold uppercase">Profundidade de Campo (DoF)</label>
          <button onClick={() => setCameraSettings({...cameraSettings, depthOfField: !cameraSettings.depthOfField})} className={`w-12 h-6 rounded-full transition-colors relative ${cameraSettings.depthOfField ? 'bg-accent' : 'bg-[var(--ink)]/20'}`}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-[var(--paper)] transition-transform ${cameraSettings.depthOfField ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
      </div>
    </section>
  );
};
