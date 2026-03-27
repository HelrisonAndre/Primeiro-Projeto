import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scan, Terminal, Check, Copy, FileText, AlertTriangle, ArrowRight, BrainCircuit, Info } from 'lucide-react';
import { AnalysisResult } from '../../services/geminiService';
import { Tooltip } from '../Tooltip';

interface ResultDisplayProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
  analysisStatus: string;
  handleCancel: () => void;
  activePromptTab: 'full' | 'optimized' | 'compact';
  setActivePromptTab: (tab: 'full' | 'optimized' | 'compact') => void;
  copyToClipboard: (text: string, id: string) => void;
  copied: string | null;
  debugMode: boolean;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({
  result,
  isAnalyzing,
  analysisStatus,
  handleCancel,
  activePromptTab,
  setActivePromptTab,
  copyToClipboard,
  copied,
  debugMode
}) => {
  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
                  <p className="text-[9px] font-mono text-accent mt-2">{analysisStatus}</p>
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
      </AnimatePresence>

      {result ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {result.performance?.moduleStatus && (
            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 shadow-sm">
              <div className="flex flex-wrap gap-3">
                {Object.entries(result.performance.moduleStatus).map(([name, status]) => (
                  <div key={name} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--paper)]/50 border border-[var(--border-color)]">
                    <div className={`w-2 h-2 rounded-full ${
                      status === 'validated' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 
                      status === 'executed' ? 'bg-blue-500' : 
                      status === 'active' ? 'bg-accent animate-pulse' : 'bg-red-500'
                    }`} />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-tighter opacity-70">{name}</span>
                    <span className="text-[8px] font-mono opacity-40">[{status}]</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6 shadow-sm">
            <h3 className="text-accent font-bold uppercase tracking-tighter text-xs border-b border-accent/20 pb-1 mb-4">01_ANÁLISE_FORENSE</h3>
            <p className="text-[var(--ink)]/80 leading-relaxed font-mono text-sm">{result.forensicAnalysis}</p>
          </section>

          {result.relatorio360 && (
            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6 shadow-sm">
              <h3 className="text-blue-500 font-bold uppercase tracking-tighter text-xs border-b border-blue-500/20 pb-1 mb-4">01.1_RELATÓRIO_360 (SUPER_MOTOR)</h3>
              <div className="text-[var(--ink)]/80 leading-relaxed font-mono text-sm whitespace-pre-wrap bg-blue-500/5 p-4 rounded-lg border border-blue-500/10">
                {result.relatorio360}
              </div>
            </section>
          )}

          <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">02_PROMPTS_OTIMIZADOS</span>
              <div className="flex bg-[var(--ink)]/5 rounded-lg p-1 gap-1">
                {(['full', 'optimized', 'compact'] as const).map((tab) => (
                  <Tooltip key={tab} title={tab === 'full' ? 'Prompt Completo' : tab === 'optimized' ? 'Prompt Otimizado' : 'Prompt Compacto'} description={`Alterna para a versão ${tab} do prompt.`} impact="Impacto: Altera a densidade de informações e o uso de tokens.">
                    <button
                      onClick={() => setActivePromptTab(tab)}
                      className={`px-3 py-1 text-[10px] font-mono rounded-md transition-all ${
                        activePromptTab === tab ? 'bg-accent text-[var(--ink)] shadow-sm font-bold' : 'opacity-40 hover:opacity-100'
                      }`}
                    >
                      {tab === 'full' ? 'COMPLETO' : tab === 'optimized' ? 'OTIMIZADO' : 'COMPACTO'}
                    </button>
                  </Tooltip>
                ))}
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="relative group">
                <div className="absolute top-2 right-2 flex gap-2">
                  <Tooltip title="Copiar Prompt" description="Copia o prompt selecionado para a área de transferência." impact="Impacto: Facilita o uso em geradores de imagem externos.">
                    <button 
                      onClick={() => copyToClipboard(result.optimizedPrompts?.[activePromptTab] || '', activePromptTab)}
                      className="p-1.5 bg-[var(--paper)] border border-[var(--border-color)] rounded hover:bg-accent hover:text-[var(--ink)] transition-all"
                    >
                      {copied === activePromptTab ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </Tooltip>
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
            <h3 className="text-red-500 font-bold uppercase tracking-tighter text-xs border-b border-red-500/20 pb-1 mb-4">03_PROMPT_NEGATIVO (EXCLUSÃO)</h3>
            <p className="text-[var(--ink)]/80 leading-relaxed font-mono text-sm bg-red-500/5 p-4 rounded-lg border border-red-500/10">{result.negativePrompt}</p>
          </section>

          {result.promptPerchance && (
            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">03.1_PROMPT_PERCHANCE (EXTERNAL_GEN)</span>
                <Tooltip title="Copiar Prompt Perchance" description="Copia o prompt formatado para o Perchance.org." impact="Impacto: Formatação específica para o motor Perchance.">
                  <button 
                    onClick={() => copyToClipboard(result.promptPerchance || '', 'perchance')}
                    className="p-1.5 bg-[var(--paper)] border border-[var(--border-color)] rounded hover:bg-accent hover:text-[var(--ink)] transition-all"
                  >
                    {copied === 'perchance' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                </Tooltip>
              </div>
              <div className="p-6">
                <pre className="text-[var(--ink)]/80 leading-relaxed font-mono text-xs bg-purple-500/5 p-4 rounded-lg border border-purple-500/10 overflow-x-auto whitespace-pre-wrap">
                  {result.promptPerchance}
                </pre>
              </div>
            </section>
          )}

          <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl flex flex-col shadow-md">
            <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">04_RELATÓRIO_SCAN_360</span>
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
        </motion.div>
      ) : (
        <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-[var(--ink)]/20 border-2 border-dashed border-[var(--border-color)] rounded-2xl">
          <Scan className="w-16 h-16 mb-4 opacity-10" />
          <p className="font-mono uppercase tracking-widest">Aguardando análise forense...</p>
        </div>
      )}
    </div>
  );
};
