import React from 'react';
import { Info, Scan, Terminal, ZapOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Tooltip } from '../Tooltip';

interface AnalyzerSettingsProps {
  scannerMode: boolean;
  setScannerMode: (val: boolean) => void;
  noiseSensitivity: number;
  setNoiseSensitivity: (val: number) => void;
  archStructureAnalyzer: boolean;
  setArchStructureAnalyzer: (val: boolean) => void;
  subjectSilhouetteAnalyzer: boolean;
  setSubjectSilhouetteAnalyzer: (val: boolean) => void;
  artStyleAnalyzer: boolean;
  setArtStyleAnalyzer: (val: boolean) => void;
  lensAnalyzer: boolean;
  setLensAnalyzer: (val: boolean) => void;
  envMassAnalyzer: boolean;
  setEnvMassAnalyzer: (val: boolean) => void;
  simplificationMode: boolean;
  setSimplificationMode: (val: boolean) => void;
  image: string | null;
  isAnalyzing: boolean;
  handleAnalyze: () => void;
  handleCancel: () => void;
  handleNewScan: () => void;
  showTestPanel: boolean;
  setShowTestPanel: (val: boolean) => void;
}

export const AnalyzerSettings: React.FC<AnalyzerSettingsProps> = ({
  scannerMode,
  setScannerMode,
  noiseSensitivity,
  setNoiseSensitivity,
  archStructureAnalyzer,
  setArchStructureAnalyzer,
  subjectSilhouetteAnalyzer,
  setSubjectSilhouetteAnalyzer,
  artStyleAnalyzer,
  setArtStyleAnalyzer,
  lensAnalyzer,
  setLensAnalyzer,
  envMassAnalyzer,
  setEnvMassAnalyzer,
  simplificationMode,
  setSimplificationMode,
  image,
  isAnalyzing,
  handleAnalyze,
  handleCancel,
  handleNewScan,
  showTestPanel,
  setShowTestPanel
}) => {
  return (
    <div className="p-6 bg-[var(--paper)]/20 space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <Tooltip title="Modo Visão Forense" description="Ativa o mapeamento 3D e a hierarquia espacial da cena." impact="Impacto: Melhora drasticamente a profundidade e o posicionamento relativo de objetos.">
          <div className="p-4 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl flex items-center justify-between h-full cursor-help">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase flex items-center gap-1">
                Modo Visão Forense <Info className="w-3 h-3 opacity-30" />
              </label>
              <p className="text-[9px] opacity-60">Análise estrutural profunda</p>
            </div>
            <input type="checkbox" checked={scannerMode} onChange={(e) => setScannerMode(e.target.checked)} className="w-4 h-4 accent-accent" />
          </div>
        </Tooltip>
      </div>

      <Tooltip title="Sensibilidade ao Ruído" description="Ajusta o limiar de detecção de grão, ISO e artefatos de sensor." impact="Impacto: Captura texturas de sensores antigos ou ruído digital intencional.">
        <div className="p-4 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl space-y-3 cursor-help">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold uppercase flex items-center gap-1">
              Sensibilidade ao Ruído <Info className="w-3 h-3 opacity-30" />
            </label>
            <span className="text-xs font-mono text-accent">{noiseSensitivity}%</span>
          </div>
          <input type="range" min="0" max="100" value={noiseSensitivity} onChange={(e) => setNoiseSensitivity(parseInt(e.target.value))} className="w-full h-1.5 bg-[var(--ink)]/10 rounded-lg appearance-none cursor-pointer accent-accent" />
        </div>
      </Tooltip>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { id: 'archStructure', label: 'ARCH_SCAN', state: archStructureAnalyzer, set: setArchStructureAnalyzer, title: "ARCH_SCAN", desc: "Analisa linhas, pontos de fuga e estruturas arquitetônicas.", impact: "Impacto: Melhora a precisão de cenários urbanos e perspectivas." },
          { id: 'silhouette', label: 'SILHOUETTE', state: subjectSilhouetteAnalyzer, set: setSubjectSilhouetteAnalyzer, title: "SILHOUETTE", desc: "Foca no contorno, massa e volume do sujeito principal.", impact: "Impacto: Melhora a pose e o recorte do sujeito." },
          { id: 'artStyle', label: 'ART_STYLE', state: artStyleAnalyzer, set: setArtStyleAnalyzer, title: "ART_STYLE", desc: "Detecta e isola o estilo artístico e a técnica de renderização.", impact: "Impacto: Garante fidelidade estética." },
          { id: 'lensScan', label: 'LENS_SCAN', state: lensAnalyzer, set: setLensAnalyzer, title: "LENS_SCAN", desc: "Simula o comportamento de lentes reais e distorção óptica.", impact: "Impacto: Ajusta o FOV e a profundidade de campo." },
          { id: 'envMass', label: 'ENV_MASS', state: envMassAnalyzer, set: setEnvMassAnalyzer, title: "ENV_MASS", desc: "Analisa a densidade e a massa volumétrica do ambiente.", impact: "Impacto: Melhora a atmosfera e interação da luz." },
          { id: 'simplify', label: 'SIMPLIFY', state: simplificationMode, set: setSimplificationMode, title: "SIMPLIFY", desc: "Remove ruído semântico e foca nos tokens essenciais.", impact: "Impacto: Gera prompts mais curtos e diretos." },
        ].map((mod) => (
          <Tooltip key={mod.label} title={mod.title} description={mod.desc} impact={mod.impact}>
            <button
              onClick={() => mod.set(!mod.state)}
              className={`w-full py-2 px-3 rounded-lg border text-[9px] font-mono font-bold transition-all cursor-help ${
                mod.state ? 'bg-accent/10 border-accent text-accent' : 'bg-[var(--paper)]/50 border-[var(--border-color)] opacity-50'
              }`}
            >
              {mod.label}
            </button>
          </Tooltip>
        ))}
      </div>

      <div className="flex gap-3">
        <Tooltip title="Iniciar Análise" description="Inicia o processo de engenharia reversa da imagem selecionada." impact="Impacto: Gera o prompt e a análise técnica completa." position="bottom">
          <button
            disabled={!image || isAnalyzing}
            onClick={handleAnalyze}
            className={`w-full py-4 px-8 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              !image || isAnalyzing 
                ? 'bg-[var(--ink)]/5 text-[var(--ink)]/20 cursor-not-allowed' 
                : 'bg-accent text-[var(--ink)] hover:bg-accent/90 shadow-lg shadow-accent/20'
            }`}
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Scan className="w-5 h-5" />}
            {isAnalyzing ? 'ANALISANDO...' : 'INICIAR_ANÁLISE_FORENSE'}
          </button>
        </Tooltip>
        
        <Tooltip title="Modo de Teste" description="Ativa o painel de testes para depuração de prompts e análise." impact="Impacto: Permite ajustes finos manuais." position="bottom">
          <button
            disabled={!image || isAnalyzing}
            onClick={() => setShowTestPanel(!showTestPanel)}
            className={`px-4 h-full rounded-xl border transition-all ${
              showTestPanel ? 'bg-accent text-[var(--ink)] border-accent' : 'bg-[var(--card-bg)] border-[var(--border-color)] hover:border-accent/50'
            }`}
          >
            <Terminal className="w-5 h-5" />
          </button>
        </Tooltip>

        <Tooltip title="Novo Scan" description="Limpa a imagem e os resultados atuais para iniciar um novo processo." impact="Impacto: Reseta o estado do sistema." position="bottom">
          <button
            disabled={isAnalyzing}
            onClick={handleNewScan}
            className="px-4 h-full rounded-xl border bg-[var(--card-bg)] border-[var(--border-color)] hover:border-accent/50 text-accent transition-all"
          >
            <Scan className="w-5 h-5" />
          </button>
        </Tooltip>

        {isAnalyzing && (
          <Tooltip title="Cancelar Análise" description="Interrompe o processo de análise em curso." impact="Impacto: Libera o sistema para uma nova tarefa." position="bottom">
            <button onClick={handleCancel} className="px-4 h-full bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-colors">
              <ZapOff className="w-5 h-5" />
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  );
};
