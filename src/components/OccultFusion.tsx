import React, { useState, useRef } from 'react';
import { Upload, Sparkles, Loader2, Info } from 'lucide-react';
import { analyzeValesaFusionTemplate } from '../services/occultFusionService';
import { ResultView } from './ResultView';
import { handleError, ErrorType, AppError } from '../utils/errorHandler';
import ErrorToast from './ErrorToast';
import { Tooltip } from './Tooltip';

interface FusionWeights {
  subject1: number;
  subject2: number;
  bgA: number;
  bgB: number;
}

const presets = ['Realismo Forense', 'Volume Orgânico', 'Corrupção Digital', 'Estética Abissal'];

export default function OccultFusion() {
  const [imageA, setImageA] = useState<string | null>(null);
  const [imageB, setImageB] = useState<string | null>(null);
  const [weights, setWeights] = useState<FusionWeights>({ subject1: 50, subject2: 50, bgA: 50, bgB: 50 });
  const [nakedMode, setNakedMode] = useState(true);
  const [mode, setMode] = useState<'economic' | 'super'>('super');
  const [instructions, setInstructions] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [appError, setAppError] = useState<AppError | null>(null);

  const fileInputARef = useRef<HTMLInputElement>(null);
  const fileInputBRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setter(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const updateSubjectWeight = (val: number, isSubject1: boolean) => {
    if (isSubject1) {
      setWeights(prev => ({ ...prev, subject1: val, subject2: 100 - val }));
    } else {
      setWeights(prev => ({ ...prev, subject2: val, subject1: 100 - val }));
    }
  };

  const updateBGWeight = (val: number, isBGA: boolean) => {
    if (isBGA) {
      setWeights(prev => ({ ...prev, bgA: val, bgB: 100 - val }));
    } else {
      setWeights(prev => ({ ...prev, bgB: val, bgA: 100 - val }));
    }
  };

  const handleFusion = async () => {
    if (!imageA || !imageB) {
      setAppError({
        type: ErrorType.VALIDATION_ERROR,
        message: "Por favor, carregue ambas as imagens.",
        retryable: false
      });
      return;
    }
    setIsProcessing(true);
    setAppError(null);
    try {
      const result = await analyzeValesaFusionTemplate(
        imageA.split(',')[1], "image/jpeg",
        imageB.split(',')[1], "image/jpeg",
        weights,
        instructions,
        nakedMode,
        mode
      );
      setResult(result);
    } catch (err) {
      const appError = handleError(err);
      if (appError.type !== ErrorType.ABORTED) {
        setAppError(appError);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 glass-panel text-[var(--ink)]">
      <h2 className="text-2xl font-mono font-bold tracking-tighter flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-accent" /> OCCULT FUSION
      </h2>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <Tooltip title="Modo de Processamento" description="Escolha entre eficiência de recursos ou máxima qualidade analítica." impact="Impacto: O modo Super utiliza mais tokens mas gera resultados superiores.">
            <label className="text-[10px] font-mono font-bold opacity-50 uppercase cursor-help flex items-center gap-1">
              Modo de Processamento <Info className="w-2 h-2 opacity-30" />
            </label>
          </Tooltip>
          <div className="flex bg-[var(--ink)]/5 rounded-xl p-1">
            <button onClick={() => setMode('economic')} className={`flex-1 py-2 text-xs font-mono rounded-lg ${mode === 'economic' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]'}`}>Econômico</button>
            <button onClick={() => setMode('super')} className={`flex-1 py-2 text-xs font-mono rounded-lg ${mode === 'super' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]'}`}>Super</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <Tooltip title="Imagem Hospedeira" description="Esta imagem servirá como a base estrutural e de composição para a fusão." impact="Impacto: Define a silhueta e o layout principal.">
            <label className="text-[10px] font-mono font-bold opacity-50 uppercase cursor-help flex items-center gap-1">
              Hospedeiro (Base) <Info className="w-2 h-2 opacity-30" />
            </label>
          </Tooltip>
          <div onClick={() => fileInputARef.current?.click()} className="aspect-square rounded-2xl border-2 border-dashed border-[var(--ink)]/10 cursor-pointer flex items-center justify-center overflow-hidden">
            {imageA ? <img src={imageA} alt="A" className="w-full h-full object-cover" /> : <Upload className="w-8 h-8 opacity-20" />}
            <input type="file" ref={fileInputARef} onChange={(e) => handleFileUpload(e, setImageA)} className="hidden" accept="image/*" />
          </div>
        </div>
        <div className="space-y-2">
          <Tooltip title="Imagem Parasita" description="Esta imagem fornecerá o DNA visual, texturas e detalhes para serem fundidos na base." impact="Impacto: Define a estética, cores e detalhes finos.">
            <label className="text-[10px] font-mono font-bold opacity-50 uppercase cursor-help flex items-center gap-1">
              Parasita (DNA) <Info className="w-2 h-2 opacity-30" />
            </label>
          </Tooltip>
          <div onClick={() => fileInputBRef.current?.click()} className="aspect-square rounded-2xl border-2 border-dashed border-[var(--ink)]/10 cursor-pointer flex items-center justify-center overflow-hidden">
            {imageB ? <img src={imageB} alt="B" className="w-full h-full object-cover" /> : <Upload className="w-8 h-8 opacity-20" />}
            <input type="file" ref={fileInputBRef} onChange={(e) => handleFileUpload(e, setImageB)} className="hidden" accept="image/*" />
          </div>
        </div>
      </div>

      <div className="space-y-8 bg-[var(--ink)]/5 p-6 rounded-2xl border border-[var(--ink)]/10">
        <div className="space-y-6">
          <h3 className="text-[10px] font-mono font-bold opacity-50 uppercase flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> Equilíbrio de Sujeitos
          </h3>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold opacity-70 uppercase">Força do Sujeito 1 (A)</label>
                <span className="text-xs font-mono font-bold text-accent">{weights.subject1}%</span>
              </div>
              <input type="range" min="0" max="100" value={weights.subject1} onChange={(e) => updateSubjectWeight(parseInt(e.target.value), true)} className="w-full h-1.5 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer accent-accent" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold opacity-70 uppercase">Força do Sujeito 2 (B)</label>
                <span className="text-xs font-mono font-bold text-accent">{weights.subject2}%</span>
              </div>
              <input type="range" min="0" max="100" value={weights.subject2} onChange={(e) => updateSubjectWeight(parseInt(e.target.value), false)} className="w-full h-1.5 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer accent-accent" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-[10px] font-mono font-bold opacity-50 uppercase flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> Intensidade do Cenário
          </h3>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold opacity-70 uppercase">Cenário A</label>
                <span className="text-xs font-mono font-bold text-accent">{weights.bgA}%</span>
              </div>
              <input type="range" min="0" max="100" value={weights.bgA} onChange={(e) => updateBGWeight(parseInt(e.target.value), true)} className="w-full h-1.5 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer accent-accent" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-mono font-bold opacity-70 uppercase">Cenário B</label>
                <span className="text-xs font-mono font-bold text-accent">{weights.bgB}%</span>
              </div>
              <input type="range" min="0" max="100" value={weights.bgB} onChange={(e) => updateBGWeight(parseInt(e.target.value), false)} className="w-full h-1.5 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer accent-accent" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Tooltip title="Refinamento Alquímico" description="Diretrizes específicas e presets para orientar a fusão." impact="Impacto: Refina o resultado final com comandos personalizados e correções anatômicas.">
          <label className="text-[10px] font-mono font-bold opacity-50 uppercase cursor-help flex items-center gap-1">
            Refinamento Alquímico <Info className="w-2 h-2 opacity-30" />
          </label>
        </Tooltip>
        <div className="flex flex-wrap gap-2">
          {presets.map(p => (
            <button key={p} onClick={() => setInstructions(prev => prev ? `${prev}, ${p}` : p)} className="px-3 py-1 rounded-full bg-[var(--ink)]/10 hover:bg-[var(--ink)]/20 text-xs font-mono">
              {p}
            </button>
          ))}
        </div>
        <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Instruções adicionais..." className="w-full p-4 rounded-xl bg-[var(--ink)]/5 border border-[var(--ink)]/10 font-mono text-sm" rows={3} />
      </div>

      <Tooltip title="Executar Fusão" description="Inicia o processo alquímico de fusão entre as duas imagens." impact="Impacto: Gera uma nova imagem combinando as características selecionadas.">
        <button onClick={handleFusion} disabled={isProcessing} className="w-full py-4 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold font-mono">
          {isProcessing ? <Loader2 className="animate-spin mx-auto" /> : "EXECUTAR FUSÃO"}
        </button>
      </Tooltip>

      {result && <ResultView result={result} />}
      <ErrorToast error={appError} onClose={() => setAppError(null)} />
    </div>
  );
}
