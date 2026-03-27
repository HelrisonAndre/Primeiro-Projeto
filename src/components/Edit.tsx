import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Sparkles, 
  Eraser, 
  Palette, 
  Brush, 
  Loader2, 
  AlertCircle, 
  Download, 
  Image as ImageIcon,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Smartphone,
  Monitor,
  ZoomIn,
  ZoomOut,
  Search,
  Info,
  Layers
} from 'lucide-react';
import { editImage, analyzeImage, EditMode, EditResult, AspectRatio } from '../services/editService';
import { handleError, ErrorType, AppError } from '../utils/errorHandler';
import ErrorToast from './ErrorToast';
import { Tooltip } from './Tooltip';

/**
 * EDIT v1.2 — ITERATIVE IMAGE EDIT MODULE
 * Isolated editing system with history navigation and recursive base image logic.
 */
export default function Edit() {
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState<string>("");
  const [editMode, setEditMode] = useState<EditMode | null>(null);
  const [generationMode, setGenerationMode] = useState<'Economic' | 'Super'>('Super');
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio | null>(null);
  const [detectedAspectRatio, setDetectedAspectRatio] = useState<AspectRatio | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [appError, setAppError] = useState<AppError | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [promptWarning, setPromptWarning] = useState<string | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const refFileInputRef = useRef<HTMLInputElement>(null);

  const handleGeneratePrompt = async () => {
    const currentImage = history[historyIndex];
    if (!currentImage) return;
    setIsGeneratingPrompt(true);
    try {
      const prompt = await analyzeImage(currentImage);
      setGeneratedPrompt(prompt);
    } catch (err) {
      const appError = handleError(err);
      if (appError.type !== ErrorType.ABORTED) {
        setAppError(appError);
      }
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const detectAspectRatio = (dataUrl: string) => {
    const img = new Image();
    img.onload = () => {
      const ratio = img.width / img.height;
      let detected: AspectRatio = '1:1';
      
      // Tolerance for detection
      if (Math.abs(ratio - (9/16)) < 0.2) detected = '9:16';
      else if (Math.abs(ratio - (16/9)) < 0.2) detected = '16:9';
      else if (Math.abs(ratio - 1) < 0.2) detected = '1:1';
      else {
        // Fallback to closest
        const diffs = [
          { ratio: '1:1', diff: Math.abs(ratio - 1) },
          { ratio: '9:16', diff: Math.abs(ratio - (9/16)) },
          { ratio: '16:9', diff: Math.abs(ratio - (16/9)) }
        ];
        detected = diffs.sort((a, b) => a.diff - b.diff)[0].ratio as AspectRatio;
      }
      
      setDetectedAspectRatio(detected);
      setSelectedAspectRatio(detected);
    };
    img.src = dataUrl;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = event.target?.result as string;
        setHistory([data]);
        setHistoryIndex(0);
        setSliderPosition(50);
        detectAspectRatio(data);
      };
      reader.readAsDataURL(file);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = event.target?.result as string;
        setHistory([data]);
        setHistoryIndex(0);
        setSliderPosition(50);
        detectAspectRatio(data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRefFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReferenceImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onRefDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReferenceImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  const handleDownload = () => {
    const currentImage = history[historyIndex];
    if (!currentImage) return;
    const link = document.createElement('a');
    link.href = currentImage;
    link.download = `edited_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEdit = async () => {
    const baseImage = history[historyIndex];
    if (!baseImage) return;
    
    setIsProcessing(true);
    setAppError(null);

    try {
      let result: EditResult;
      
      const finalPrompt = editPrompt || "subject wearing appropriate clothing";

      // Detect aspect ratio in prompt text
      let targetRatio = selectedAspectRatio;
      const promptLower = finalPrompt.toLowerCase();
      if (promptLower.includes('16:9') || promptLower.includes('16 por 9')) targetRatio = '16:9';
      else if (promptLower.includes('9:16') || promptLower.includes('9 por 16')) targetRatio = '9:16';
      else if (promptLower.includes('1:1') || promptLower.includes('1 por 1') || promptLower.includes('quadrado')) targetRatio = '1:1';

      if (targetRatio !== selectedAspectRatio) {
        setSelectedAspectRatio(targetRatio);
      }

      result = await editImage({
        image: baseImage,
        referenceImage,
        prompt: finalPrompt,
        mode: editMode,
        aspectRatio: targetRatio || undefined,
        generationMode: generationMode
      });

      const newHistory = [...history.slice(0, historyIndex + 1), result.editedImage];
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setSliderPosition(50);
      
      // Update detected ratio for the new image
      detectAspectRatio(result.editedImage);

    } catch (err: any) {
      const appError = handleError(err);
      
      // Tratamento especial para erro de quota
      if (appError.type === ErrorType.RATE_LIMIT) {
        const retryAfter = appError.details?.retryAfter || 60000;
        setAppError({
          ...appError,
          message: `⏳ Quota excedida. Próxima tentativa em ${Math.ceil(retryAfter/1000)}s...`
        });
        
        // Auto-limpar erro após o delay para permitir nova tentativa manual
        setTimeout(() => {
          setAppError(null);
        }, retryAfter);
      } else if (appError.type !== ErrorType.ABORTED) {
        setAppError(appError);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setSliderPosition(50);
      setZoom(1);
      detectAspectRatio(history[newIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setSliderPosition(50);
      setZoom(1);
      detectAspectRatio(history[newIndex]);
    }
  };

  const validatePrompt = (text: string) => {
    setEditPrompt(text);
    if (text.length === 0) {
      setPromptWarning(null);
      return;
    }

    const words = text.trim().split(/\s+/);
    if (words.length < 3) {
      setPromptWarning("Prompt muito curto. Tente adicionar mais detalhes para melhores resultados.");
    } else if (!text.toLowerCase().match(/(estilo|cor|mude|adicione|remova|estilo|iluminação|fundo|textura|como|estilo|imagem 1|imagem 2|sujeito|fundo)/)) {
      setPromptWarning("Considere usar verbos de ação (adicione, mude, remova) ou referências às imagens (imagem 1, imagem 2).");
    } else {
      setPromptWarning(null);
    }
  };

  const currentImage = historyIndex >= 0 && history.length > 0 ? history[historyIndex] : null;
  const previousImage = historyIndex > 0 && history.length > 0 ? history[historyIndex - 1] : (historyIndex === 0 && history.length > 0 ? history[0] : null);

  const modes: { id: EditMode; label: string; icon: any; description: string }[] = [
    { id: 'styleShift', label: 'STYLE SHIFT', icon: Palette, description: 'Transform the artistic style' },
    { id: 'inpaint', label: 'INPAINT', icon: Brush, description: 'Modify specific areas' },
    { id: 'colorAdjust', label: 'COLOR ADJ', icon: Sparkles, description: 'Fine-tune tones and lighting' },
    { id: 'objectRemove', label: 'REMOVE', icon: Eraser, description: 'Erase unwanted elements' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 font-sans bg-[var(--paper)] min-h-screen text-[var(--ink)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
        <div>
          <h2 className="text-2xl font-mono font-bold tracking-tighter flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-accent" /> EDIT MODULE
          </h2>
          <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest">Generative Image Editing System</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Controls */}
        <div className="lg:col-span-4 space-y-6">
          {/* Upload Areas */}
          <div className="grid grid-cols-2 gap-4">
            {/* Primary Image (IMAGE 1) */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono font-bold opacity-50 uppercase tracking-widest">IMAGEM 1 (BASE)</label>
              <div 
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative aspect-square rounded-xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-2 overflow-hidden
                  ${history.length > 0 ? 'border-[var(--ink)]/20 shadow-inner' : 'border-[var(--ink)]/10 hover:border-[var(--ink)]/30 bg-[var(--ink)]/[0.02]'}`}
              >
                {history.length > 0 ? (
                  <img src={history[0]} alt="Input" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                ) : (
                  <Upload className="w-6 h-6 opacity-20" />
                )}
                <div className="relative z-10 text-center p-2">
                  <p className="text-[10px] font-bold">{history.length > 0 ? 'ALTERAR' : 'CARREGAR'}</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
            </div>

            {/* Reference Image (IMAGE 2) */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono font-bold opacity-50 uppercase tracking-widest">IMAGEM 2 (REF)</label>
              <div 
                onDragOver={(e) => e.preventDefault()}
                onDrop={onRefDrop}
                onClick={() => refFileInputRef.current?.click()}
                className={`relative aspect-square rounded-xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-2 overflow-hidden
                  ${referenceImage ? 'border-accent/40 shadow-inner' : 'border-[var(--ink)]/10 hover:border-[var(--ink)]/30 bg-[var(--ink)]/[0.02]'}`}
              >
                {referenceImage ? (
                  <>
                    <img src={referenceImage} alt="Reference" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setReferenceImage(null); }}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full z-20 hover:scale-110 transition-transform"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </>
                ) : (
                  <Upload className="w-6 h-6 opacity-20" />
                )}
                <div className="relative z-10 text-center p-2">
                  <p className="text-[10px] font-bold">{referenceImage ? 'ALTERAR' : 'CARREGAR'}</p>
                </div>
                <input 
                  type="file" 
                  ref={refFileInputRef} 
                  onChange={handleRefFileUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
            </div>
          </div>

          {/* Aspect Ratio Selection */}
          <div className="space-y-3">
            <label className="text-[10px] font-mono font-bold opacity-50 uppercase tracking-widest flex items-center justify-between">
              ASPECT RATIO
              {detectedAspectRatio && (
                <span className="text-accent lowercase font-normal opacity-100">Original: {detectedAspectRatio}</span>
              )}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: '1:1', label: '1:1', icon: Maximize, sub: 'Instagram' },
                { id: '9:16', label: '9:16', icon: Smartphone, sub: 'TikTok/Reels' },
                { id: '16:9', label: '16:9', icon: Monitor, sub: 'YouTube/TV' }
              ].map((ratio) => (
                <button
                  key={ratio.id}
                  onClick={() => setSelectedAspectRatio(ratio.id as AspectRatio)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all relative
                    ${selectedAspectRatio === ratio.id 
                      ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]' 
                      : 'bg-transparent border-[var(--ink)]/10 hover:border-[var(--ink)]/30'}`}
                >
                  {detectedAspectRatio === ratio.id && selectedAspectRatio !== ratio.id && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full shadow-sm" />
                  )}
                  <ratio.icon className={`w-4 h-4 ${selectedAspectRatio === ratio.id ? 'opacity-100' : 'opacity-40'}`} />
                  <div className="text-center">
                    <p className="text-[10px] font-bold leading-tight">{ratio.label}</p>
                    <p className="text-[8px] opacity-50 leading-tight">{ratio.sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Mode Selection */}
          <div className="space-y-3">
            <label className="text-[10px] font-mono font-bold opacity-50 uppercase tracking-widest">MODO DE EDIÇÃO</label>
            <div className="grid grid-cols-2 gap-2">
              {modes.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setEditMode(prev => prev === m.id ? null : m.id)}
                  className={`w-full flex flex-col items-center gap-2 p-3 rounded-lg border transition-all text-left
                    ${editMode === m.id 
                      ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]' 
                      : 'bg-transparent border-[var(--ink)]/10 hover:border-[var(--ink)]/30'}`}
                >
                  <m.icon className={`w-5 h-5 ${editMode === m.id ? 'opacity-100' : 'opacity-40'}`} />
                  <div className="text-center">
                    <p className="text-[10px] font-bold leading-tight">{m.label}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Generation Mode Selection */}
          <div className="space-y-3">
            <label className="text-[10px] font-mono font-bold opacity-50 uppercase tracking-widest">MODO DE GERAÇÃO</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setGenerationMode('Economic')}
                className={`w-full p-3 rounded-lg border transition-all text-center
                  ${generationMode === 'Economic' 
                    ? 'bg-amber-500 text-white border-amber-500' 
                    : 'bg-transparent border-[var(--ink)]/10 hover:border-[var(--ink)]/30'}`}
              >
                <p className="text-[10px] font-bold leading-tight">ECONÔMICO</p>
              </button>
              <button
                onClick={() => setGenerationMode('Super')}
                className={`w-full p-3 rounded-lg border transition-all text-center
                  ${generationMode === 'Super' 
                    ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]' 
                    : 'bg-transparent border-[var(--ink)]/10 hover:border-[var(--ink)]/30'}`}
              >
                <p className="text-[10px] font-bold leading-tight">MODO SUPER</p>
              </button>
            </div>
          </div>

          {/* Fusion Strength Slider (Only visible in Fusion mode) */}
          {/* Fusion functionality removed */}

          {/* Prompt Area */}
          <div className="space-y-3">
            <Tooltip title="Prompt de Edição" description="Descreva as alterações que deseja realizar na imagem." impact="Impacto: Orienta a IA sobre o que mudar, adicionar ou remover.">
              <label className="text-[10px] font-mono font-bold opacity-50 uppercase tracking-widest flex items-center gap-1 cursor-help">
                PROMPT DE EDIÇÃO <Info className="w-2 h-2 opacity-30" />
              </label>
            </Tooltip>
            <textarea
              value={editPrompt}
              onChange={(e) => validatePrompt(e.target.value)}
              placeholder="Ex: No estilo de Frank Miller, ou 'inspirado em Todd McFarlane', 'pintura a óleo de Van Gogh'..."
              className={`w-full h-32 p-4 rounded-xl bg-[var(--ink)]/[0.03] border outline-none text-sm resize-none transition-all font-mono
                ${promptWarning ? 'border-amber-500/30 focus:border-amber-500/50' : 'border-[var(--ink)]/10 focus:border-[var(--ink)]/30'}`}
            />
            <AnimatePresence>
              {promptWarning && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-2 text-[10px] text-amber-600 font-mono bg-amber-500/5 p-2 rounded-lg border border-amber-500/10"
                >
                  <Info className="w-3 h-3 mt-0.5 shrink-0" />
                  <p>{promptWarning}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Button */}
          <Tooltip title="Gerar Edição" description="Processa a imagem com base no prompt e modo selecionados." impact="Impacto: Cria uma nova versão da imagem no histórico.">
            <button
              onClick={handleEdit}
              disabled={history.length === 0 || isProcessing}
              className={`w-full py-4 rounded-xl font-mono font-bold text-sm flex items-center justify-center gap-3 transition-all
                ${history.length === 0 || isProcessing
                  ? 'bg-[var(--ink)]/5 text-[var(--ink)]/20 cursor-not-allowed'
                  : 'bg-[var(--ink)] text-[var(--paper)] hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-[var(--ink)]/10'}`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>PROCESSANDO...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>EXECUTAR EDIÇÃO</span>
                </>
              )}
            </button>
          </Tooltip>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col gap-6 h-full">
            {/* Output Preview (Main) */}
            <div className="space-y-3 flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-mono font-bold opacity-50 uppercase tracking-widest">RESULTADO_VISUAL</span>
                  {detectedAspectRatio && (
                    <span className="text-[10px] font-mono bg-accent/10 text-accent px-2 py-0.5 rounded border border-accent/20">
                      FORMATO: {detectedAspectRatio}
                    </span>
                  )}
                  {history.length > 1 && (
                    <div className="flex items-center bg-[var(--ink)]/5 rounded-lg p-0.5 border border-[var(--ink)]/10">
                      <button
                        onClick={handleUndo}
                        disabled={historyIndex <= 0}
                        className={`p-1.5 rounded-md transition-all ${historyIndex <= 0 ? 'opacity-20 cursor-not-allowed' : 'hover:bg-[var(--paper)] shadow-sm'}`}
                        title="Voltar imagem anterior"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <div className="px-2 text-[9px] font-mono font-bold opacity-40">
                        {historyIndex + 1} / {history.length}
                      </div>
                      <button
                        onClick={handleRedo}
                        disabled={historyIndex >= history.length - 1}
                        className={`p-1.5 rounded-md transition-all ${historyIndex >= history.length - 1 ? 'opacity-20 cursor-not-allowed' : 'hover:bg-[var(--paper)] shadow-sm'}`}
                        title="Ir para próxima imagem"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {currentImage && (
                    <button 
                      onClick={handleDownload}
                      className="p-2 hover:bg-[var(--ink)]/5 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className="h-[600px] rounded-2xl bg-[var(--ink)]/[0.02] border border-[var(--ink)]/5 overflow-hidden flex items-center justify-center relative group p-4">
                {/* Zoom Controls */}
                {currentImage && !isProcessing && (
                  <div className="absolute bottom-6 right-6 z-30 flex items-center gap-2 bg-[var(--paper)]/80 backdrop-blur-md p-1.5 rounded-xl border border-[var(--ink)]/10 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => setZoom(prev => Math.max(0.5, prev - 0.25))}
                      className="p-2 hover:bg-[var(--ink)]/5 rounded-lg transition-colors"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <div className="px-2 text-[10px] font-mono font-bold min-w-[40px] text-center">
                      {Math.round(zoom * 100)}%
                    </div>
                    <button 
                      onClick={() => setZoom(prev => Math.min(3, prev + 0.25))}
                      className="p-2 hover:bg-[var(--ink)]/5 rounded-lg transition-colors"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <div className="w-px h-4 bg-[var(--ink)]/10 mx-1" />
                    <button 
                      onClick={() => setZoom(1)}
                      className="p-2 hover:bg-[var(--ink)]/5 rounded-lg transition-colors"
                      title="Reset Zoom"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {isProcessing ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                      <Loader2 className="w-12 h-12 animate-spin opacity-20" />
                      <Sparkles className="w-6 h-6 absolute inset-0 m-auto animate-pulse" />
                    </div>
                    <p className="text-[10px] font-mono animate-pulse uppercase tracking-widest">Sintetizando...</p>
                  </div>
                ) : currentImage ? (
                  <div className="w-full h-full overflow-auto flex items-center justify-center p-8 custom-scrollbar">
                    <div 
                      className={`relative flex items-center justify-center shadow-2xl transition-all duration-300 origin-center
                        ${detectedAspectRatio === '9:16' ? 'aspect-[9/16] h-full' : 
                          detectedAspectRatio === '16:9' ? 'aspect-[16/9] w-full' : 
                          'aspect-square h-full'}`}
                      style={{ 
                        transform: `scale(${zoom})`,
                        maxHeight: zoom > 1 ? 'none' : '100%',
                        maxWidth: zoom > 1 ? 'none' : '100%'
                      }}
                    >
                      <div className="relative w-full h-full">
                        {/* Original/Previous (Base) */}
                        <img 
                          src={previousImage!} 
                          alt="Previous" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Current (Overlay) */}
                        {historyIndex > 0 && (
                          <div 
                            className="absolute inset-0 w-full h-full flex items-center justify-center"
                            style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
                          >
                            <img 
                              src={currentImage} 
                              alt="Current" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}

                        {/* Slider Control */}
                        {historyIndex > 0 && (
                          <>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={sliderPosition}
                              onChange={(e) => setSliderPosition(parseInt(e.target.value))}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                            />
                            
                            {/* Slider Line */}
                            <div 
                              className="absolute top-0 bottom-0 w-0.5 bg-[var(--ink)] z-10 pointer-events-none"
                              style={{ left: `${sliderPosition}%` }}
                            >
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-[var(--ink)] rounded-full flex items-center justify-center shadow-lg">
                                <div className="flex gap-0.5">
                                  <div className="w-0.5 h-3 bg-[var(--paper)]/50 rounded-full" />
                                  <div className="w-0.5 h-3 bg-[var(--paper)]/50 rounded-full" />
                                </div>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {historyIndex > 0 ? (
                        <>
                          <div className="absolute top-2 right-2 bg-[var(--ink)] text-[var(--paper)] text-[10px] px-2 py-1 rounded font-mono font-bold uppercase shadow-lg z-10">New</div>
                          <div className="absolute top-2 left-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded font-mono font-bold uppercase shadow-lg z-10">Previous</div>
                        </>
                      ) : (
                        <div className="absolute top-2 left-2 bg-black/50 text-white text-[10px] px-2 py-1 rounded font-mono font-bold uppercase shadow-lg z-10">Original</div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center opacity-20">
                    <ImageIcon className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-[10px] font-mono">AGUARDANDO PROCESSAMENTO</p>
                  </div>
                )}
              </div>
              {/* Prompt Generator */}
              <div className="space-y-3 mt-4">
                <button
                  onClick={handleGeneratePrompt}
                  disabled={!currentImage || isGeneratingPrompt}
                  className="w-full py-2 rounded-lg bg-[var(--ink)]/5 hover:bg-[var(--ink)]/10 text-[10px] font-mono font-bold uppercase tracking-widest transition-all"
                >
                  {isGeneratingPrompt ? 'ANALISANDO...' : 'GERAR PROMPT'}
                </button>
                {generatedPrompt && (
                  <div className="p-4 rounded-xl bg-[var(--ink)]/[0.03] border border-[var(--ink)]/10 text-xs font-mono">
                    <p>{generatedPrompt}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Global Error Toast */}
      <ErrorToast error={appError} onClose={() => setAppError(null)} />
    </div>
  );
}
