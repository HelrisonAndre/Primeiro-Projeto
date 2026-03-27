import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Palette, Zap, Upload, Scan, Check, Copy, FileText, ZapOff } from 'lucide-react';
import { analyzeImage, AnalysisResult } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { Tooltip } from './Tooltip';

const ART_STYLES = [
  { id: 'No Style', name: 'Sem Estilo', description: 'Fiel à imagem original.', color: 'gray' },
  { id: 'photorealistic', name: 'Fotorealista', description: 'Alta fidelidade, detalhes fotográficos.', color: 'blue' },
  { id: 'oil-painting', name: 'Pintura a Óleo', description: 'Texturas ricas, pinceladas visíveis.', color: 'amber' },
  { id: 'cyberpunk', name: 'Cyberpunk', description: 'Neon, alta tecnologia, futurista.', color: 'purple' },
  { id: 'watercolor', name: 'Aquarela', description: 'Suave, cores fluidas, artístico.', color: 'cyan' },
  { id: 'sketch', name: 'Esboço', description: 'Traços de lápis, minimalista.', color: 'stone' },
  { id: 'fantasy', name: 'Fantasia', description: 'Elementos mágicos, épico.', color: 'emerald' },
  { id: 'dark-fantasy', name: 'Fantasia Sombria', description: 'Sombrio, misterioso, gótico.', color: 'indigo' },
  { id: 'casual-photo', name: 'Foto Casual', description: 'Estilo espontâneo, natural.', color: 'orange' },
  { id: 'cinematic', name: 'Cinematográfico', description: 'Iluminação dramática, estilo filme.', color: 'rose' },
  { id: 'professional-photo', name: 'Foto Profissional', description: 'Iluminação estúdio, alta qualidade.', color: 'sky' },
];

const PREDEFINED_POSES = [
  { id: 'normal', name: 'Normal', description: 'Pose padrão, frontal ou perfil básico.', color: 'blue' },
  { id: 'sexy', name: 'Sexy', description: 'Pose provocante, curvas acentuadas.', color: 'rose' },
  { id: 'casual', name: 'Casual (Voyeur)', description: 'Ângulo espontâneo, estilo flagra.', color: 'orange' },
  { id: 'explicit', name: 'Explícita', description: 'Foco total em anatomia e exposição.', color: 'red' },
];

const StyleCard = React.memo(({ style, isSelected, onSelect, disabled }: { style: typeof ART_STYLES[0], isSelected: boolean, onSelect: (id: string | null) => void, disabled?: boolean }) => {
  return (
    <Tooltip title={style.name} description={style.description} impact="Impacto: Aplica a estética selecionada ao prompt final.">
      <motion.button
        whileHover={disabled ? {} : { scale: 1.02 }}
        whileTap={disabled ? {} : { scale: 0.98 }}
        onClick={() => !disabled && onSelect(isSelected ? null : style.id)}
        className={`group relative p-4 rounded-xl border transition-all text-left flex flex-col gap-3 h-full w-full ${
          disabled 
            ? 'opacity-40 grayscale cursor-not-allowed border-[var(--border-color)] bg-[var(--card-bg)]'
            : isSelected
              ? 'border-accent bg-accent/10 ring-2 ring-accent/20 shadow-lg shadow-accent/5'
              : 'border-[var(--border-color)] bg-[var(--card-bg)] hover:border-accent/50 hover:bg-[var(--paper)]/50'
        }`}
      >
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-${style.color}-500/10 text-${style.color}-500 group-hover:scale-110 transition-transform shadow-inner`}>
        <Palette className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <span className="text-[11px] font-black uppercase tracking-tighter block leading-none">{style.name}</span>
        <p className="text-[9px] opacity-50 font-mono leading-tight line-clamp-2">{style.description}</p>
      </div>
      {isSelected && (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2"
        >
          <div className="bg-accent text-[var(--ink)] rounded-full p-0.5">
            <Check className="w-3 h-3 stroke-[3]" />
          </div>
        </motion.div>
      )}
    </motion.button>
    </Tooltip>
  );
});

const Lab = React.memo(() => {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [selectedPredefinedPose, setSelectedPredefinedPose] = useState<string | null>(null);
  const [backgroundOption, setBackgroundOption] = useState<'fundo1' | 'fundo2' | 'fundo3' | 'upload'>('fundo1');
  const [cameraSettings, setCameraSettings] = useState({ exposure: 0, colorTemp: 5500, depthOfField: false });
  const [image3Settings, setImage3Settings] = useState({ exposure: 0, colorTemp: 5500 });
  const [isImage3SettingsEnabled, setIsImage3SettingsEnabled] = useState(false);
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number } | null>(null);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const [wasAutoAdjusted, setWasAutoAdjusted] = useState(false);
  const [userDirective, setUserDirective] = useState<string>(`Insira diretrizes específicas para o motor de reconstrução (ex: 'focar em texturas biológicas', 'iluminação dramática')...`);
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [image2, setImage2] = useState<string | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [image3, setImage3] = useState<string | null>(null);
  const [file3, setFile3] = useState<File | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activePromptTab, setActivePromptTab] = useState<'full' | 'optimized' | 'compact'>('full');
  const [copied, setCopied] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInput2Ref = useRef<HTMLInputElement>(null);
  const fileInput3Ref = useRef<HTMLInputElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const processFile = (selectedFile: File, slot: 1 | 2 | 3 | 4 = 1) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (slot === 1) {
        setFile(selectedFile);
        setImage(reader.result as string);
      } else if (slot === 2) {
        setFile2(selectedFile);
        setImage2(reader.result as string);
        setSelectedPredefinedPose(null);
      } else if (slot === 3) {
        setFile3(selectedFile);
        setImage3(reader.result as string);
        setSelectedStyle(null); // Deselect art styles when Image 3 is present
      } else if (slot === 4) {
        setBackgroundFile(selectedFile);
        setBackgroundImage(reader.result as string);
      }
      setResult(null);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, slot: 1 | 2 | 3 | 4 = 1) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile, slot);
    }
  };

  const onDrop = useCallback((e: React.DragEvent, slot: 1 | 2 | 3 = 1) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      processFile(droppedFile, slot);
    }
  }, []);

  const handleAnalyze = async () => {
    if (!image || !file) return;
    
    // Cancel previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    setIsAnalyzing(true);
    
    try {
      const analysis = await analyzeImage({
        image,
        fileType: file.type,
        image2: image2 || undefined,
        fileType2: file2?.type,
        image3: image3 || undefined,
        fileType3: file3?.type,
        backgroundImage: backgroundImage || undefined,
        backgroundFileType: backgroundFile?.type,
        backgroundOption,
        focusPoint: focusPoint || undefined,
        image3Settings: (image3 && isImage3SettingsEnabled) ? image3Settings : undefined,
        settings: {
          scannerMode: true,
          archStructureAnalyzer: false,
          subjectSilhouetteAnalyzer: false,
          envMassAnalyzer: false,
          artStyleAnalyzer: false,
          lensAnalyzer: false,
        },
        systemFlags: {
          HARD_OVERRIDE: true,
          FORCE_SCAN360: true,
          CORE_DATA_LOCK: true
        },
        artStyle: selectedStyle || undefined,
        cameraSettings: isCameraEnabled ? cameraSettings : undefined,
        userDirective: selectedPredefinedPose 
          ? `[POSE_GALLERY_OVERRIDE]: Use a pose pré-definida "${selectedPredefinedPose}". ${userDirective}`
          : userDirective,
        signal: abortControllerRef.current.signal
      });
      
      setResult(analysis);
      
      if (isCameraEnabled && analysis.extractedCameraSettings) {
        setCameraSettings(prev => ({
          ...prev,
          exposure: analysis.extractedCameraSettings?.exposure ?? prev.exposure,
          colorTemp: analysis.extractedCameraSettings?.colorTemp ?? prev.colorTemp
        }));
        setWasAutoAdjusted(true);
        setTimeout(() => setWasAutoAdjusted(false), 3000);
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Análise cancelada pelo usuário.');
      } else {
        console.error("Falha na análise:", error);
        setResult(null);
      }
    } finally {
      setIsAnalyzing(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const styleGrid = useMemo(() => (
    <div className="p-6 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
      {ART_STYLES.map((style) => (
        <StyleCard 
          key={style.id} 
          style={style} 
          isSelected={selectedStyle === style.id} 
          disabled={Boolean(image3)}
          onSelect={(id) => {
            if (image3) return;
            setSelectedStyle(id);
          }} 
        />
      ))}
    </div>
  ), [selectedStyle, setSelectedStyle, image3]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Coluna Esquerda */}
      <div className="space-y-6">
        <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <Tooltip title="Sujeito e Corpo" description="Upload da imagem que define a identidade, anatomia e características físicas do sujeito." impact="Impacto: Define a base estrutural do personagem.">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">01_SUJEITO_CORPO (Sujeito - Corpo)</span>
            </Tooltip>
            {image && (
              <button 
                onClick={() => { setImage(null); setFile(null); setResult(null); }}
                className="text-[10px] font-mono hover:text-red-500 transition-colors flex items-center gap-1"
              >
                LIMPAR <span className="text-red-500 font-bold">X</span>
              </button>
            )}
          </div>
          <div 
            className={`relative aspect-video flex flex-col items-center justify-center p-8 transition-all ${!image ? 'cursor-pointer hover:bg-[var(--paper)]/30' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDrop(e, 1)}
            onClick={() => !image && fileInputRef.current?.click()}
          >
            <input type="file" ref={fileInputRef} onChange={(e) => handleFileChange(e, 1)} accept="image/*" className="hidden" />
            {!image ? (
              <div className="text-center space-y-4">
                <Upload className="w-10 h-10 opacity-40 mx-auto" />
                <p className="font-medium">Arraste a imagem ou clique para upload</p>
              </div>
            ) : (
              <div className="relative w-full h-full group">
                <img src={image} alt="Preview" className="max-h-64 object-contain rounded-lg mx-auto" referrerPolicy="no-referrer" />
                <button
                  onClick={(e) => { e.stopPropagation(); setImage(null); setFile(null); setResult(null); }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <span className="font-bold text-xs">X</span>
                </button>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <Tooltip title="Pose e Foco" description="Upload da imagem que define a pose, o ângulo da câmera e o ponto focal da cena." impact="Impacto: Determina a dinâmica e enquadramento da imagem.">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">02_POSE_FOCO (Pose - Foco)</span>
            </Tooltip>
            <div className="flex items-center gap-4">
              {focusPoint && (
                <button 
                  onClick={() => setFocusPoint(null)}
                  className="text-[9px] font-mono text-accent hover:underline"
                >
                  RESETAR_FOCO
                </button>
              )}
              {image2 && (
                <button 
                  onClick={() => { setImage2(null); setFile2(null); setResult(null); setFocusPoint(null); }}
                  className="text-[10px] font-mono hover:text-red-500 transition-colors flex items-center gap-1"
                >
                  LIMPAR <span className="text-red-500 font-bold">X</span>
                </button>
              )}
            </div>
          </div>
          <div 
            className={`relative aspect-video flex flex-col items-center justify-center p-8 transition-all ${!image2 ? 'cursor-pointer hover:bg-[var(--paper)]/30' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDrop(e, 2)}
            onClick={(e) => {
              if (!image2) {
                fileInput2Ref.current?.click();
              } else {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                setFocusPoint({ x, y });
              }
            }}
          >
            <input type="file" ref={fileInput2Ref} onChange={(e) => handleFileChange(e, 2)} accept="image/*" className="hidden" />
            {!image2 ? (
              <div className="text-center space-y-4">
                <Upload className="w-10 h-10 opacity-40 mx-auto" />
                <p className="font-medium">Opcional: Arraste imagem de referência</p>
                <p className="text-[10px] opacity-40 font-mono">OU USE A GALERIA DE POSES ABAIXO</p>
              </div>
            ) : (
              <div className="relative w-full h-full group flex items-center justify-center">
                <img src={image2} alt="Preview 2" className="max-h-64 object-contain rounded-lg mx-auto pointer-events-none" referrerPolicy="no-referrer" />
                {focusPoint && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute w-6 h-6 border-2 border-accent rounded-full flex items-center justify-center pointer-events-none"
                    style={{ left: `${focusPoint.x}%`, top: `${focusPoint.y}%`, transform: 'translate(-50%, -50%)' }}
                  >
                    <div className="w-1 h-1 bg-accent rounded-full" />
                  </motion.div>
                )}
                <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[9px] px-2 py-1 rounded font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                  CLIQUE PARA DEFINIR PONTO DE FOCO
                </div>
              </div>
            )}
          </div>

          {!image2 && (
            <div className="p-4 bg-[var(--paper)]/30 border-t border-[var(--border-color)]">
              <p className="text-[10px] font-mono font-bold uppercase opacity-40 mb-3">Galeria de Referências (Poses)</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PREDEFINED_POSES.map((pose) => (
                  <Tooltip key={pose.id} title={pose.name} description={pose.description} impact="Impacto: Sobrescreve a pose detectada pela referência selecionada.">
                    <button
                      onClick={() => setSelectedPredefinedPose(selectedPredefinedPose === pose.id ? null : pose.id)}
                      className={`p-2 rounded-lg border text-left transition-all w-full ${
                        selectedPredefinedPose === pose.id
                          ? 'border-accent bg-accent/10 ring-1 ring-accent/20'
                          : 'border-[var(--border-color)] bg-[var(--card-bg)] hover:border-accent/30'
                      }`}
                    >
                      <span className={`text-[10px] font-black uppercase block text-${pose.color}-500`}>{pose.name}</span>
                      <p className="text-[8px] opacity-50 leading-tight mt-1">{pose.description}</p>
                    </button>
                  </Tooltip>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 border-t border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <Tooltip title="Estilo e Iluminação" description="Upload da imagem que define o estilo visual, artístico e a iluminação da cena." impact="Impacto: Define a atmosfera e o acabamento visual.">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">03_ESTILO_ILUMINAÇÃO (Estilo - Iluminação)</span>
            </Tooltip>
            {image3 && (
              <button 
                onClick={() => { setImage3(null); setFile3(null); setResult(null); }}
                className="text-[10px] font-mono hover:text-red-500 transition-colors flex items-center gap-1"
              >
                LIMPAR <span className="text-red-500 font-bold">X</span>
              </button>
            )}
          </div>
          <div 
            className={`relative aspect-video flex flex-col items-center justify-center p-8 transition-all ${!image3 ? 'cursor-pointer hover:bg-[var(--paper)]/30' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDrop(e, 3)}
            onClick={() => !image3 && fileInput3Ref.current?.click()}
          >
            <input type="file" ref={fileInput3Ref} onChange={(e) => handleFileChange(e, 3)} accept="image/*" className="hidden" />
            {!image3 ? (
              <div className="text-center space-y-4">
                <Upload className="w-10 h-10 opacity-40 mx-auto" />
                <p className="font-medium">Opcional: Arraste imagem de Estilo/Iluminação</p>
              </div>
            ) : (
              <div className="relative w-full h-full group">
                <img src={image3} alt="Preview 3" className="max-h-64 object-contain rounded-lg mx-auto" referrerPolicy="no-referrer" />
                <button
                  onClick={(e) => { e.stopPropagation(); setImage3(null); setFile3(null); setResult(null); }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <span className="font-bold text-xs">X</span>
                </button>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tooltip title="Ajustes de Referência" description="Ajustes manuais para a imagem de referência de estilo (Imagem 3)." impact="Impacto: Permite corrigir exposição e cor da referência.">
                <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">Ajustes Manuais de Referência (Imagem 3)</span>
              </Tooltip>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono font-bold ${isImage3SettingsEnabled ? 'text-accent' : 'opacity-40'}`}>
                {isImage3SettingsEnabled ? 'LIGADO' : 'DESLIGADO'}
              </span>
              <button 
                onClick={() => setIsImage3SettingsEnabled(!isImage3SettingsEnabled)} 
                className={`w-10 h-5 rounded-full transition-colors relative ${isImage3SettingsEnabled ? 'bg-accent' : 'bg-[var(--ink)]/20'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-[var(--paper)] transition-transform ${isImage3SettingsEnabled ? 'left-5.5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>

          {image3 && isImage3SettingsEnabled && (
            <div className="p-6 bg-[var(--paper)]/30 border-t border-[var(--border-color)] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Tooltip title="Exposição" description="Ajuste a compensação de exposição para a imagem de referência." impact="Impacto: Altera o brilho da referência de estilo.">
                      <label className="text-[10px] font-mono font-bold uppercase">Exposição</label>
                    </Tooltip>
                    <span className="text-[10px] font-mono text-accent">{image3Settings.exposure > 0 ? `+${image3Settings.exposure}` : image3Settings.exposure}</span>
                  </div>
                  <input 
                    type="range" 
                    min="-2" 
                    max="2" 
                    step="0.1" 
                    value={image3Settings.exposure} 
                    onChange={(e) => setImage3Settings({...image3Settings, exposure: parseFloat(e.target.value)})} 
                    className="w-full accent-accent h-1 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Tooltip title="Temperatura de Cor" description="Ajuste a temperatura de cor (Kelvin) para a imagem de referência." impact="Impacto: Altera o balanço de branco da referência.">
                      <label className="text-[10px] font-mono font-bold uppercase">Temperatura</label>
                    </Tooltip>
                    <span className="text-[10px] font-mono text-accent">{image3Settings.colorTemp}K</span>
                  </div>
                  <input 
                    type="range" 
                    min="2000" 
                    max="10000" 
                    step="100" 
                    value={image3Settings.colorTemp} 
                    onChange={(e) => setImage3Settings({...image3Settings, colorTemp: parseInt(e.target.value)})} 
                    className="w-full accent-accent h-1 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer" 
                  />
                </div>
              </div>
            </div>
          )}

          <div className="p-6 flex gap-3">
            <Tooltip title="Gerar Lab" description="Inicia o processamento das imagens e diretrizes para gerar os prompts forenses." impact="Impacto: Cria a análise técnica baseada nos 3 slots.">
              <button
                disabled={!image || isAnalyzing}
                onClick={handleAnalyze}
                className={`flex-grow py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  !image || isAnalyzing 
                    ? 'bg-[var(--ink)]/5 text-[var(--ink)]/20 cursor-not-allowed' 
                    : 'bg-accent text-[var(--ink)] hover:bg-accent/90 shadow-lg shadow-accent/20 active:scale-[0.98]'
                }`}
              >
                {isAnalyzing ? <Scan className="w-5 h-5 animate-spin" /> : <Scan className="w-5 h-5" />}
                {isAnalyzing ? 'PROCESSANDO...' : 'GERAR_LAB'}
              </button>
            </Tooltip>
            {isAnalyzing && (
              <button 
                onClick={handleCancel}
                className="px-4 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-colors"
                title="Cancelar análise"
              >
                <ZapOff className="w-5 h-5" />
              </button>
            )}
          </div>
        </section>

        <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <Tooltip title="Fonte do Fundo" description="Selecione a fonte do fundo (background) para a cena final." impact="Impacto: Determina qual imagem fornecerá o cenário.">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">Fundo (background)</span>
            </Tooltip>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'fundo1', name: 'Fundo 01', desc: 'Usa o fundo da Imagem 1', impact: 'Impacto: Mantém o cenário original do sujeito.' },
                { id: 'fundo2', name: 'Fundo 02', desc: 'Usa o fundo da Imagem 2', impact: 'Impacto: Transfere o cenário da referência de pose.' },
                { id: 'fundo3', name: 'Fundo 03', desc: 'Usa o fundo da Imagem 3', impact: 'Impacto: Transfere o cenário da referência de estilo.' },
                { id: 'upload', name: 'Upload Fundo', desc: 'Upload de imagem para fundo', impact: 'Impacto: Permite usar um cenário totalmente novo.' },
              ].map((opt) => (
                <Tooltip key={opt.id} title={opt.name} description={opt.desc} impact={opt.impact}>
                  <button
                    onClick={() => {
                      setBackgroundOption(opt.id as any);
                      if (opt.id === 'upload' && !backgroundImage) {
                        backgroundInputRef.current?.click();
                      }
                    }}
                    className={`p-3 rounded-xl border text-center transition-all w-full flex flex-col items-center gap-2 ${
                      backgroundOption === opt.id
                        ? 'border-accent bg-accent/10 ring-2 ring-accent/20 shadow-lg'
                        : 'border-[var(--border-color)] bg-[var(--card-bg)] hover:border-accent/30'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase block">{opt.name}</span>
                  </button>
                </Tooltip>
              ))}
            </div>

            {backgroundOption === 'upload' && (
              <div 
                className={`relative aspect-video flex flex-col items-center justify-center border-2 border-dashed border-[var(--border-color)] rounded-xl transition-all ${!backgroundImage ? 'cursor-pointer hover:bg-[var(--paper)]/30' : ''}`}
                onClick={() => backgroundInputRef.current?.click()}
              >
                <input type="file" ref={backgroundInputRef} onChange={(e) => handleFileChange(e, 4)} accept="image/*" className="hidden" />
                {!backgroundImage ? (
                  <div className="text-center space-y-2">
                    <Upload className="w-6 h-6 opacity-40 mx-auto" />
                    <p className="text-[10px] font-mono opacity-60">Upload de imagem de fundo</p>
                  </div>
                ) : (
                  <div className="relative w-full h-full group p-2">
                    <img src={backgroundImage} alt="Background Preview" className="max-h-32 object-contain rounded-lg mx-auto" referrerPolicy="no-referrer" />
                    <button
                      onClick={(e) => { e.stopPropagation(); setBackgroundImage(null); setBackgroundFile(null); }}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <span className="font-bold text-[10px]">X</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <Tooltip title="Estilos Artísticos" description="Selecione um estilo artístico pré-definido para influenciar a estética final do prompt." impact="Impacto: Adiciona palavras-chave estilísticas ao prompt.">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">LAB_ESTILOS_ARTÍSTICOS</span>
            </Tooltip>
          </div>
          {styleGrid}
        </section>

        <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <Tooltip title="Diretrizes do Usuário" description="Insira instruções específicas para modificar o resultado final." impact="Impacto: Altera apenas os elementos solicitados, mantendo a integridade da cena.">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">LAB_DIRETRIZES_USUÁRIO</span>
            </Tooltip>
          </div>
          <div className="p-6">
            <textarea
              value={userDirective}
              onChange={(e) => setUserDirective(e.target.value)}
              placeholder="Insira diretrizes específicas (ex: 'mudar cor da camisa para vermelho'). O motor manterá pose, anatomia e foco originais..."
              className="w-full h-32 bg-[var(--ink)]/5 border border-[var(--border-color)] rounded-xl p-4 font-mono text-sm focus:border-accent focus:ring-1 focus:ring-accent transition-all resize-none placeholder:opacity-30"
            />
          </div>
        </section>

        <section className={`bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${!isCameraEnabled ? 'opacity-60' : ''}`}>
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tooltip title="Iluminação e Câmera" description="Ajustes técnicos de simulação de câmera e iluminação." impact="Impacto: Simula parâmetros fotográficos reais no prompt.">
                <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">LAB_ILUMINAÇÃO_E_CÂMERA</span>
              </Tooltip>
              {isCameraEnabled && wasAutoAdjusted && (
                <span className="text-[9px] bg-yellow-500/20 text-yellow-500 px-1.5 py-0.5 rounded font-mono animate-pulse">AJUSTE_AUTO</span>
              )}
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

        <section className="bg-[var(--ink)] text-[var(--paper)] p-6 rounded-2xl font-mono text-xs leading-relaxed space-y-4 border border-white/10 shadow-xl">
          <div className="flex items-center gap-2 text-accent">
            <Zap className="w-4 h-4" />
            <span className="font-bold tracking-widest uppercase">Protocolo_Lab_Isolado</span>
          </div>
          <p>
            Este ambiente é um sandbox isolado. As seleções aqui não afetam o motor de análise forense principal.
          </p>
        </section>
      </div>

      {/* Coluna Direita */}
      <div className="space-y-6 relative">
        {isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-[var(--card-bg)]/80 backdrop-blur-sm flex items-center justify-center rounded-2xl z-20"
          >
            <div className="text-center space-y-6 max-w-xs px-6">
              <div className="relative">
                <Scan className="w-16 h-16 text-accent animate-pulse mx-auto" />
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-2 border-dashed border-accent/30 rounded-full"
                />
              </div>
              <div className="space-y-2">
                <p className="font-black text-accent uppercase tracking-tighter text-lg">Análise em Curso</p>
                <div className="flex flex-col gap-1">
                  <p className="text-[9px] font-mono text-accent mt-2">PROCESSANDO_DADOS_LAB...</p>
                </div>
              </div>
              <button 
                onClick={handleCancel}
                className="w-full py-2 bg-red-500/20 text-red-500 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-red-500/30 transition-all"
              >
                Abortar Operação
              </button>
            </div>
          </motion.div>
        )}
        {result ? (
          <>
            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl shadow-sm flex flex-col max-h-[500px]">
              <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
                <h3 className="text-accent font-bold uppercase tracking-tighter text-xs">Análise Forense (Lab)</h3>
                <div className="flex items-center gap-2">
                   <span className="text-[9px] font-mono opacity-40 uppercase">PT-BR / EN-US</span>
                </div>
              </div>
              <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold text-accent/60 uppercase tracking-widest">Português (PT-BR)</span>
                  <p className="text-[var(--ink)]/80 leading-relaxed font-mono text-sm">{result.forensicAnalysis}</p>
                </div>
                <div className="h-px bg-[var(--border-color)] w-full" />
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold text-accent/60 uppercase tracking-widest">English (EN-US)</span>
                  <p className="text-[var(--ink)]/80 leading-relaxed font-mono text-sm italic">{result.forensicAnalysisEN || "Translation pending..."}</p>
                </div>
              </div>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">PROMPTS_OTIMIZADOS_LAB</span>
                <div className="flex bg-[var(--ink)]/5 rounded-lg p-1 gap-1">
                  {(['full', 'optimized', 'compact'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActivePromptTab(tab)}
                      className={`px-3 py-1 text-[10px] font-mono rounded-md transition-all ${
                        activePromptTab === tab ? 'bg-accent text-[var(--ink)] shadow-sm font-bold' : 'opacity-40 hover:opacity-100'
                      }`}
                    >
                      {tab === 'full' ? 'COMPLETO' : tab === 'optimized' ? 'OTIMIZADO' : 'COMPACTO'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="relative group">
                  <div className="absolute top-2 right-2 flex gap-2">
                    <button 
                      onClick={() => handleCopy(result.optimizedPrompts?.[activePromptTab] || '', activePromptTab)}
                      className="p-1.5 bg-[var(--paper)] border border-[var(--border-color)] rounded hover:bg-accent hover:text-[var(--ink)] transition-all"
                    >
                      {copied === activePromptTab ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                  <p className="text-[var(--ink)]/80 leading-relaxed font-mono text-sm italic bg-accent/5 p-4 rounded-lg border border-accent/10 min-h-[100px]">
                    {result.optimizedPrompts?.[activePromptTab]}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono opacity-40">
                  <FileText className="w-3 h-3" />
                  <span>MODO: {activePromptTab === 'full' ? 'NARRATIVA_COMPLETA' : activePromptTab === 'optimized' ? 'SEMÂNTICA_OTIMIZADA' : 'TOKEN_COMPACTO'}</span>
                </div>
              </div>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6 shadow-sm">
              <h3 className="text-red-500 font-bold uppercase tracking-tighter text-xs border-b border-red-500/20 pb-1 mb-4">Prompt Negativo (Exclusão)</h3>
              <p className="text-[var(--ink)]/80 leading-relaxed font-mono text-sm bg-red-500/5 p-4 rounded-lg border border-red-500/10">{result.negativePrompt}</p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl flex flex-col shadow-md">
              <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">06_SCAN_360_REPORT</span>
              </div>
              <div className="p-6 font-mono text-sm">
                <div className="scan360-report space-y-6">
                  <h3 className="font-bold text-lg mb-4">RELATÓRIO DE SCAN 360°</h3>
                  <div className="scan-grid grid grid-cols-1 md:grid-cols-2 gap-6">
                    <section>
                      <h4 className="font-bold text-xs uppercase opacity-60 mb-2">1. Composição e Perspectiva</h4>
                      <p className="text-[var(--ink)]/80">{result.scanReport.composition}</p>
                    </section>
                    <section>
                      <h4 className="font-bold text-xs uppercase opacity-60 mb-2">2. Paleta de Cores Exata</h4>
                      <p className="text-[var(--ink)]/80">{result.scanReport.colors}</p>
                    </section>
                    <section>
                      <h4 className="font-bold text-xs uppercase opacity-60 mb-2">3. Iluminação e Atmosfera</h4>
                      <p className="text-[var(--ink)]/80">{result.scanReport.lighting}</p>
                    </section>
                    <section>
                      <h4 className="font-bold text-xs uppercase opacity-60 mb-2">4. Texturas e Materiais</h4>
                      <p className="text-[var(--ink)]/80">{result.scanReport.textures}</p>
                    </section>
                    <section>
                      <h4 className="font-bold text-xs uppercase opacity-60 mb-2">5. Foco e Técnica Fotográfica</h4>
                      <p className="text-[var(--ink)]/80">{result.scanReport.focus}</p>
                    </section>
                    <section>
                      <h4 className="font-bold text-xs uppercase opacity-60 mb-2">6. Estilo Artístico e Referências</h4>
                      <p className="text-[var(--ink)]/80">{result.scanReport.style}</p>
                    </section>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : (
          <div className="h-full min-h-[400px] flex items-center justify-center text-[var(--ink)]/30 border-2 border-dashed border-[var(--border-color)] rounded-2xl">
            <div className="text-center space-y-2">
              <Zap className="w-8 h-8 mx-auto opacity-20" />
              <p className="font-mono text-[10px] uppercase tracking-widest">Aguardando processamento de dados...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export default Lab;
