import React, { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Upload, Zap, Loader2, Image as ImageIcon, Check, Sliders, Sparkles, 
  Maximize, Shield, Sun, Info, Download, FileText, Trash2, 
  ChevronLeft, ChevronRight, ZoomIn, Frame, Layout, AlertCircle,
  Settings2, Wand2, Layers, Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { enhanceImage, EnhanceSettings, EnhanceResult } from '../services/enhanceService';
import { handleError, ErrorType, AppError } from '../utils/errorHandler';
import ErrorToast from './ErrorToast';
import { Tooltip } from './Tooltip';

type EnhancementMode = 'Auto' | 'DetailBoost' | 'Cinematic' | 'AICreative' | 'Custom';

export default function Enhance() {
  // --- STATES ---
  const [originalImageBuffer, setOriginalImageBuffer] = useState<string | null>(null);
  const [processedImageBuffer, setProcessedImageBuffer] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [result, setResult] = useState<EnhanceResult | null>(null);
  const [intensity, setIntensity] = useState(75);
  const [settings, setSettings] = useState<EnhanceSettings>({
    upscaleTier: 2,
    denoise: true,
    sharpen: false,
    faceFix: false,
    lightingFix: true,
    intensity: 75
  });

  const [activeMode, setActiveMode] = useState<EnhancementMode>('Auto');
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  const [previewMode, setPreviewMode] = useState<'fit' | 'fill'>('fit');
  const [isZoomed, setIsZoomed] = useState(false);
  const [pipelineStep, setPipelineStep] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [appError, setAppError] = useState<AppError | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  // --- MODE MAPPING ---
  const applyMode = useCallback((mode: EnhancementMode) => {
    setActiveMode(mode);
    if (mode === 'Custom') return;

    let newSettings: EnhanceSettings = { ...settings };
    switch (mode) {
      case 'Auto':
        newSettings = { upscaleTier: 2, denoise: true, sharpen: true, faceFix: false, lightingFix: false, intensity: 50 };
        setIntensity(50);
        break;
      case 'DetailBoost':
        newSettings = { upscaleTier: 3, denoise: false, sharpen: true, faceFix: false, lightingFix: false, intensity: 90 };
        setIntensity(90);
        break;
      case 'Cinematic':
        newSettings = { upscaleTier: 2, denoise: true, sharpen: false, faceFix: false, lightingFix: true, intensity: 70 };
        setIntensity(70);
        break;
      case 'AICreative':
        newSettings = { upscaleTier: 2, denoise: true, sharpen: true, faceFix: true, lightingFix: true, intensity: 80 };
        setIntensity(80);
        break;
    }
    setSettings(newSettings);
  }, [settings]);

  // --- HANDLERS ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImageBuffer(reader.result as string);
        setProcessedImageBuffer(null);
        setResult(null);
        setSliderPosition(50);
        setAppError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEnhance = async () => {
    if (!originalImageBuffer) return;

    setIsEnhancing(true);
    setPipelineStep("UPSCALING...");
    setAppError(null);
    
    try {
      await new Promise(r => setTimeout(r, 600));
      setPipelineStep("ENHANCING...");
      
      const res = await enhanceImage(originalImageBuffer, { ...settings, intensity });
      
      setPipelineStep("FINALIZING...");
      await new Promise(r => setTimeout(r, 400));
      
      setResult(res);
      setProcessedImageBuffer(res.enhancedImage);
      setSliderPosition(50);
    } catch (error) {
      const appError = handleError(error);
      if (appError.type !== ErrorType.ABORTED) {
        setAppError(appError);
      }
    } finally {
      setIsEnhancing(false);
      setPipelineStep(null);
    }
  };

  const handleDownload = () => {
    if (!processedImageBuffer || !originalImageBuffer) return;
    if (processedImageBuffer === originalImageBuffer) {
      setAppError({
        type: ErrorType.VALIDATION_ERROR,
        message: "DOWNLOAD_BLOCKED: Nenhuma alteração real detectada.",
        retryable: false
      });
      return;
    }
    const link = document.createElement('a');
    link.href = processedImageBuffer;
    link.download = `enhanced_${activeMode}_${Date.now()}.png`;
    link.click();
  };

  const toggleSetting = (key: keyof EnhanceSettings) => {
    if (key === 'intensity' || key === 'upscaleTier') return;
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    setActiveMode('Custom');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-[var(--ink)] rounded-3xl overflow-hidden border border-[var(--border-color)] shadow-2xl relative">
      
      {/* --- TOP BAR --- */}
      <div className="h-14 border-b border-[var(--border-color)] bg-[var(--card-bg)]/80 backdrop-blur-xl flex items-center justify-between px-6 z-30">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-accent uppercase">UI_V6 // CINEMATIC_ENGINE</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Tooltip title="Modo de Visualização" description="Alternar modo de visualização (Ajustar/Preencher)" impact="Impacto: Altera como a imagem é exibida no container.">
            <button 
              onClick={() => setPreviewMode(prev => prev === 'fit' ? 'fill' : 'fit')}
              className={`p-2 rounded-lg transition-all ${previewMode === 'fill' ? 'bg-accent text-[var(--ink)]' : 'hover:bg-white/5 opacity-50'}`}
            >
              <Frame className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip title="Zoom" description="Zoom na imagem" impact="Impacto: Permite ver detalhes microscópicos da imagem.">
            <button 
              onClick={() => setIsZoomed(!isZoomed)}
              className={`p-2 rounded-lg transition-all ${isZoomed ? 'bg-accent text-[var(--ink)]' : 'hover:bg-white/5 opacity-50'}`}
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </Tooltip>
          <div className="w-px h-4 bg-[var(--border-color)] mx-2" />
          <Tooltip title="Exportar Resultado" description="Salva a imagem aprimorada no seu dispositivo." impact="Impacto: Finaliza o processo de aprimoramento.">
            <button 
              disabled={!processedImageBuffer}
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-1.5 bg-accent/10 text-accent border border-accent/20 rounded-full text-[10px] font-bold hover:bg-accent hover:text-[var(--ink)] transition-all disabled:opacity-20 disabled:cursor-not-allowed"
            >
              <Download className="w-3 h-3" /> EXPORT_RESULT
            </button>
          </Tooltip>
        </div>
      </div>

      {/* --- MAIN CONTENT GRID --- */}
      <ErrorToast error={appError} onClose={() => setAppError(null)} />
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT PANEL: BASIC CONTROLS */}
        <motion.aside 
          initial={false}
          animate={{ width: isLeftPanelOpen ? 280 : 0, opacity: isLeftPanelOpen ? 1 : 0 }}
          className="bg-[var(--card-bg)] border-r border-[var(--border-color)] flex flex-col overflow-hidden z-20"
        >
          <div className="p-6 space-y-8 min-w-[280px]">
            <div className="space-y-2">
              <h3 className="text-[10px] font-mono font-bold text-accent/50 tracking-widest uppercase">Enhancement_Mode</h3>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'Auto', label: 'Auto AI', icon: Sparkles, desc: 'Equilíbrio inteligente para qualquer foto.', impact: 'Impacto: Ajuste automático de todos os parâmetros.' },
                  { id: 'DetailBoost', label: 'Detail Boost', icon: Zap, desc: 'Foco em nitidez e texturas finas.', impact: 'Impacto: Aumenta a definição de bordas e detalhes.' },
                  { id: 'Cinematic', label: 'Cinematic', icon: ImageIcon, desc: 'Aprimoramento de iluminação e cores.', impact: 'Impacto: Melhora o contraste e a saturação dramática.' },
                  { id: 'AICreative', label: 'AI Creative', icon: Wand2, desc: 'Restauração profunda e criativa.', impact: 'Impacto: Reconstrói partes perdidas da imagem com IA.' },
                ].map((mode) => (
                  <Tooltip key={mode.id} title={mode.label} description={mode.desc} impact={mode.impact} position="right">
                    <button
                      onClick={() => applyMode(mode.id as EnhancementMode)}
                      className={`group relative flex flex-col p-4 rounded-2xl border transition-all text-left w-full ${
                        activeMode === mode.id 
                          ? 'bg-accent border-accent text-[var(--ink)]' 
                          : 'bg-[var(--ink)]/40 border-[var(--border-color)] hover:border-accent/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <mode.icon className={`w-4 h-4 ${activeMode === mode.id ? 'text-[var(--ink)]' : 'text-accent'}`} />
                        {activeMode === mode.id && <Check className="w-3 h-3" />}
                      </div>
                      <span className="text-xs font-bold uppercase">{mode.label}</span>
                      <p className={`text-[9px] mt-1 leading-tight opacity-60 ${activeMode === mode.id ? 'text-[var(--ink)]' : ''}`}>
                        {mode.desc}
                      </p>
                    </button>
                  </Tooltip>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--border-color)]">
              <div className="flex items-center gap-3 p-4 bg-accent/5 rounded-2xl border border-accent/10">
                <Cpu className="w-5 h-5 text-accent" />
                <div>
                  <p className="text-[10px] font-bold uppercase">Neural Engine</p>
                  <p className="text-[9px] opacity-50">v2.5_Flash_Optimized</p>
                </div>
              </div>
            </div>
          </div>
        </motion.aside>

        {/* CENTER: PREVIEW DOMINANT */}
        <main className="flex-1 relative bg-[var(--paper)] flex flex-col overflow-hidden">
          
          {/* Preview Container */}
          <div 
            ref={previewContainerRef}
            className={`flex-1 relative overflow-hidden flex items-center justify-center p-4 ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
            onClick={() => setIsZoomed(!isZoomed)}
          >
            <AnimatePresence mode="wait">
              {!originalImageBuffer ? (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-6 text-center"
                >
                  <div 
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="w-24 h-24 rounded-full bg-accent/10 border-2 border-dashed border-accent/30 flex items-center justify-center hover:bg-accent/20 transition-all cursor-pointer group"
                  >
                    <Upload className="w-8 h-8 text-accent group-hover:scale-110 transition-transform" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Drop Image to Enhance</h2>
                    <p className="text-sm opacity-40 mt-1">Supports PNG, JPG, WEBP up to 20MB</p>
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className={`relative w-full h-full flex items-center justify-center transition-all duration-500 ${isZoomed ? 'scale-150' : 'scale-100'}`}
                >
                  <div className={`relative ${previewMode === 'fill' ? 'w-full h-full' : 'max-w-full max-h-full aspect-auto'}`}>
                    {/* Original (Base) */}
                    <img 
                      src={originalImageBuffer} 
                      alt="Original" 
                      className={`${previewMode === 'fill' ? 'w-full h-full object-cover' : 'max-w-full max-h-full object-contain'} rounded-lg shadow-2xl`}
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Enhanced (Overlay) */}
                    {processedImageBuffer && (
                      <div 
                        className="absolute inset-0 w-full h-full overflow-hidden rounded-lg"
                        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                      >
                        <img 
                          src={processedImageBuffer} 
                          alt="Enhanced" 
                          className={`${previewMode === 'fill' ? 'w-full h-full object-cover' : 'w-full h-full object-contain'}`}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    {/* Slider UI */}
                    {processedImageBuffer && (
                      <>
                        <input
                          type="range" min="0" max="100" value={sliderPosition}
                          onChange={(e) => { e.stopPropagation(); setSliderPosition(parseInt(e.target.value)); }}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                        />
                        <div 
                          className="absolute top-0 bottom-0 w-0.5 bg-accent z-10 pointer-events-none"
                          style={{ left: `${sliderPosition}%` }}
                        >
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-accent rounded-full flex items-center justify-center shadow-2xl border-4 border-[var(--ink)]">
                            <div className="flex gap-0.5">
                              <div className="w-0.5 h-3 bg-[var(--ink)]/50 rounded-full" />
                              <div className="w-0.5 h-3 bg-[var(--ink)]/50 rounded-full" />
                            </div>
                          </div>
                        </div>
                        <div className="absolute top-4 right-4 bg-accent text-[var(--ink)] text-[10px] px-3 py-1 rounded-full font-mono font-bold uppercase shadow-lg z-10">Enhanced</div>
                        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full font-mono font-bold uppercase shadow-lg z-10">Original</div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Bar */}
          <div className="h-24 border-t border-[var(--border-color)] bg-[var(--card-bg)]/50 backdrop-blur-md flex items-center justify-center px-8 relative z-30">
            <div className="absolute left-6 flex items-center gap-2">
              <button 
                onClick={() => setIsLeftPanelOpen(!isLeftPanelOpen)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                {isLeftPanelOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>

            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent to-violet-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
              <button
                disabled={!originalImageBuffer || isEnhancing}
                onClick={handleEnhance}
                className={`relative px-12 py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all ${
                  !originalImageBuffer || isEnhancing 
                    ? 'bg-[var(--ink)]/5 text-[var(--ink)]/20 cursor-not-allowed' 
                    : 'bg-accent text-[var(--ink)] hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {isEnhancing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span className="text-sm tracking-widest">{pipelineStep}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span className="text-sm tracking-widest uppercase">Enhance Image</span>
                  </>
                )}
              </button>
            </div>

            <div className="absolute right-6 flex items-center gap-2">
              <button 
                onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                {isRightPanelOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </main>

        {/* RIGHT PANEL: PRO CONTROLS */}
        <motion.aside 
          initial={false}
          animate={{ width: isRightPanelOpen ? 320 : 0, opacity: isRightPanelOpen ? 1 : 0 }}
          className="bg-[var(--card-bg)] border-l border-[var(--border-color)] flex flex-col overflow-hidden z-20"
        >
          <div className="p-6 space-y-8 min-w-[320px] overflow-y-auto h-full scrollbar-hide">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-mono font-bold text-accent/50 tracking-widest uppercase">Advanced_Mode</h3>
              <button 
                onClick={() => setIsAdvancedMode(!isAdvancedMode)}
                className={`w-10 h-5 rounded-full relative transition-all ${isAdvancedMode ? 'bg-accent' : 'bg-white/10'}`}
              >
                <motion.div 
                  animate={{ x: isAdvancedMode ? 22 : 2 }}
                  className={`absolute top-1 w-3 h-3 rounded-full ${isAdvancedMode ? 'bg-[var(--ink)]' : 'bg-white/50'}`} 
                />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {!isAdvancedMode ? (
                <motion.div 
                  key="locked" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-30"
                >
                  <Settings2 className="w-12 h-12" />
                  <p className="text-[10px] font-mono uppercase">Enable Advanced Mode<br/>for technical control</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="unlocked" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  {/* Upscale */}
                  <div className="space-y-3">
                    <Tooltip title="Fator de Upscale" description="Define o multiplicador de resolução para a imagem final." impact="Impacto: Aumenta o tamanho da imagem em pixels." position="left">
                      <div className="flex items-center gap-2">
                        <Maximize className="w-3 h-3 text-accent" />
                        <span className="text-[10px] font-bold uppercase">Upscale Factor</span>
                      </div>
                    </Tooltip>
                    <div className="grid grid-cols-4 gap-1">
                      {[0, 2, 3, 4].map((tier) => (
                        <button
                          key={tier}
                          onClick={() => { setSettings(prev => ({ ...prev, upscaleTier: tier as any })); setActiveMode('Custom'); }}
                          className={`py-2 rounded-lg text-[10px] font-bold border transition-all ${
                            settings.upscaleTier === tier ? 'bg-accent text-[var(--ink)] border-accent' : 'bg-white/5 border-white/10 opacity-50'
                          }`}
                        >
                          {tier === 0 ? 'OFF' : `X${tier}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'denoise', label: 'Denoise AI', icon: Shield, desc: 'Remove ruído e grão digital.', impact: 'Impacto: Imagem mais limpa e suave.' },
                      { id: 'sharpen', label: 'Smart Sharpen', icon: Zap, desc: 'Aumenta a nitidez de bordas.', impact: 'Impacto: Detalhes mais definidos.' },
                      { id: 'lightingFix', label: 'Lighting HDR', icon: Sun, desc: 'Corrige iluminação e sombras.', impact: 'Impacto: Melhor alcance dinâmico.' },
                      { id: 'faceFix', label: 'Face Restore', icon: ImageIcon, desc: 'Restaura detalhes faciais.', impact: 'Impacto: Rostos mais nítidos e realistas.' },
                    ].map((mod) => (
                      <Tooltip key={mod.id} title={mod.label} description={mod.desc} impact={mod.impact} position="left">
                        <button
                          onClick={() => toggleSetting(mod.id as keyof EnhanceSettings)}
                          className={`flex items-center justify-between p-4 rounded-2xl border transition-all w-full ${
                            settings[mod.id as keyof EnhanceSettings] ? 'bg-accent/10 border-accent text-accent' : 'bg-white/5 border-white/10 opacity-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <mod.icon className="w-4 h-4" />
                            <span className="text-[10px] font-bold uppercase">{mod.label}</span>
                          </div>
                          <div className={`w-2 h-2 rounded-full ${settings[mod.id as keyof EnhanceSettings] ? 'bg-accent shadow-[0_0_8px_rgba(var(--accent-rgb),0.5)]' : 'bg-white/20'}`} />
                        </button>
                      </Tooltip>
                    ))}
                  </div>

                  {/* Intensity */}
                  <div className="space-y-4 pt-4 border-t border-white/10">
                    <div className="flex justify-between items-center">
                      <Tooltip title="Intensidade" description="Define a força do efeito de aprimoramento aplicado." impact="Impacto: Maior intensidade pode gerar artefatos." position="left">
                        <label className="text-[10px] font-bold uppercase flex items-center gap-2">Intensity <Layers className="w-3 h-3 opacity-30" /></label>
                      </Tooltip>
                      <span className="text-[10px] font-mono text-accent">{intensity}%</span>
                    </div>
                    <input 
                      type="range" min="0" max="100" value={intensity} 
                      onChange={(e) => { setIntensity(parseInt(e.target.value)); setActiveMode('Custom'); }} 
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent" 
                    />
                  </div>

                  {/* Technical Report Link */}
                  {result && (
                    <button 
                      onClick={() => {
                        const content = `[TECHNICAL_REPORT]\nMODE: ${activeMode}\n${result.report}`;
                        const blob = new Blob([content], { type: 'text/plain' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(blob);
                        link.download = `report_${Date.now()}.txt`;
                        link.click();
                      }}
                      className="w-full py-3 border border-white/10 rounded-xl text-[9px] font-mono uppercase opacity-50 hover:opacity-100 transition-opacity flex items-center justify-center gap-2"
                    >
                      <FileText className="w-3 h-3" /> Download Technical Log
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.aside>

      </div>
    </div>
  );
}
