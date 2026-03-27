import React, { useMemo, useState, useEffect } from 'react';
import { Terminal, HelpCircle, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useForensicAnalysis } from '../hooks/useForensicAnalysis';
import { ImageUploader } from './forensics/ImageUploader';
import { AnalyzerSettings } from './forensics/AnalyzerSettings';
import { StyleSelector, ART_STYLES } from './forensics/StyleSelector';
import { ResultDisplay } from './forensics/ResultDisplay';
import { TestPanel } from './forensics/TestPanel';
import { ExportButtons } from './forensics/ExportButtons';
import AIAssistantPanel from './AIAssistantPanel';
import ErrorToast from './ErrorToast';
import { Tooltip } from './Tooltip';
import { AnalysisResult } from '../services/geminiService';

const getDynamicRefinementExamples = (analysisText: string | null) => {
  const baseExamples = [
    "Focar na textura biológica, poros e micro-expressões faciais.",
    "Descrever a iluminação volumétrica e os raios de luz com precisão.",
    "Identificar o tipo de lente usada (ex: 35mm f/1.4) e o bokeh.",
    "Analisar a composição baseada na regra dos terços e pontos de interesse.",
    "Descrever os materiais e texturas das roupas (ex: seda, couro, linho).",
    "Focar na atmosfera gótica e nas sombras dramáticas (chiaroscuro)."
  ];
  
  if (!analysisText) return baseExamples;
  
  const lower = analysisText.toLowerCase();
  const dynamicExamples: string[] = [];
  
  // Detectar tipo de imagem e sugerir exemplos relevantes
  if (lower.includes('retrato') || lower.includes('face') || lower.includes('face')) {
    dynamicExamples.push("Focar na textura da pele, poros e micro-expressões faciais.");
    dynamicExamples.push("Descrever a iluminação no rosto e sombras faciais com precisão.");
  }
  
  if (lower.includes('anime') || lower.includes('ilustração') || lower.includes('desenho')) {
    dynamicExamples.push("Descrever o estilo de traço e cores características do anime.");
    dynamicExamples.push("Detalhar acessórios e elementos de design do personagem.");
  }
  
  if (lower.includes('paisagem') || lower.includes('cenário') || lower.includes('ambiente')) {
    dynamicExamples.push("Descrever a profundidade de campo e elementos em primeiro plano.");
    dynamicExamples.push("Detalhar a atmosfera e condições climáticas do cenário.");
  }
  
  if (lower.includes('foto') || lower.includes('photograph') || lower.includes('câmera')) {
    dynamicExamples.push("Identificar o tipo de lente e configuração de câmera usada.");
    dynamicExamples.push("Descrever a qualidade do sensor e artefatos de captura.");
  }
  
  // Adicionar exemplos genéricos se tiver menos de 4
  while (dynamicExamples.length < 4) {
    const remaining = baseExamples.filter(e => !dynamicExamples.includes(e));
    if (remaining.length > 0) {
      dynamicExamples.push(remaining[0]);
    } else {
      break;
    }
  }
  
  return dynamicExamples.slice(0, 6);
};

const Forensics = React.memo(({ onResult }: { onResult?: (result: AnalysisResult) => void }) => {
  const forensic = useForensicAnalysis(onResult);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [isStylesOpen, setIsStylesOpen] = useState(false);

  useEffect(() => {
    if (forensic.result?.forensicAnalysis) {
      setShowAIAssistant(true);
    }
  }, [forensic.result]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    forensic.handleFileChange(e);
    setShowAIAssistant(false);
    setTimeout(() => {
      setShowAIAssistant(true);
    }, 100);
  };

  const dynamicExamples = useMemo(() => {
    return getDynamicRefinementExamples(forensic.result?.forensicAnalysis || null);
  }, [forensic.result?.forensicAnalysis]);

  const activeStyleName = useMemo(() => {
    if (!forensic.selectedStyle || forensic.selectedStyle === 'No Style') return null;
    return ART_STYLES.find(s => s.id === forensic.selectedStyle)?.name;
  }, [forensic.selectedStyle]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Coluna Esquerda: Entrada e Configurações */}
      <div className="space-y-6">
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
          <ImageUploader 
            image={forensic.image}
            setImage={forensic.setImage}
            setFile={forensic.setFile}
            setResult={forensic.setResult}
            isAnalyzing={forensic.isAnalyzing}
            onDrop={forensic.onDrop}
            handleFileChange={handleFileChange}
            fileInputRef={forensic.fileInputRef}
          />
          
          <AnalyzerSettings 
            {...forensic}
          />

          <TestPanel 
            showTestPanel={forensic.showTestPanel}
            debugMode={forensic.debugMode}
            setDebugMode={forensic.setDebugMode}
            image={forensic.image}
            isAuditing={forensic.isAuditing}
            runFullAudit={forensic.runFullAudit}
            runTestScenario={forensic.runTestScenario}
            auditResults={forensic.auditResults}
          />
        </div>

        <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
          <button 
            onClick={() => setIsStylesOpen(!isStylesOpen)}
            className="w-full p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between hover:bg-[var(--paper)] transition-colors"
          >
            <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">FORENSIC_ESTILOS_DE_REFERÊNCIA</span>
            {isStylesOpen ? <ChevronUp className="w-4 h-4 opacity-30" /> : <ChevronDown className="w-4 h-4 opacity-30" />}
          </button>
          
          <AnimatePresence>
            {isStylesOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-6">
                  <StyleSelector 
                    selectedStyle={forensic.selectedStyle}
                    setSelectedStyle={forensic.toggleStyle}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">REFINAMENTO_DE_PROMPT_DIRECIONADO</span>
            <HelpCircle className="w-4 h-4 opacity-30" />
          </div>
          <div className="p-6 space-y-4">
            <div className="relative group">
              <textarea
                value={forensic.userDirective}
                onChange={(e) => forensic.setUserDirective(e.target.value)}
                placeholder="Insira diretrizes forenses específicas para um resultado mais direcionado..."
                className="w-full h-32 bg-[var(--ink)]/5 border border-[var(--border-color)] rounded-xl p-4 font-mono text-sm focus:border-accent focus:ring-1 focus:ring-accent transition-all resize-none placeholder:opacity-30"
              />
              <div className="absolute bottom-3 right-3 opacity-20 group-hover:opacity-100 transition-opacity pointer-events-none">
                <Terminal className="w-4 h-4" />
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase opacity-40">Exemplos de Refinamento:</p>
              <div className="flex flex-wrap gap-2">
                {dynamicExamples.map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => forensic.setUserDirective(example)}
                    className="text-[9px] px-2 py-1 bg-[var(--paper)] border border-[var(--border-color)] rounded-md hover:border-accent hover:text-accent transition-all text-left max-w-full truncate"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="bg-[var(--ink)] text-[var(--paper)] p-4 rounded-xl font-mono text-[10px] space-y-2 border border-white/10 shadow-lg">
          <div className="flex items-center gap-2 text-accent">
            <Terminal className="w-3 h-3" />
            <span className="font-bold uppercase tracking-widest">Protocolo_Forense_V4.0_PT-BR</span>
          </div>
          <div className="space-y-1 opacity-80">
            <p>{">"} STATUS: {forensic.isAnalyzing ? 'PROCESSANDO' : forensic.result ? 'CONCLUÍDO' : 'AGUARDANDO'}</p>
            <p>{">"} MOTOR: NEXT_GEN_SEMANTIC_V2</p>
            <p>{">"} ISOLAMENTO: TAB_STRICT_ACTIVE</p>
            {activeStyleName && (
              <p className="text-accent font-bold">{">"} ESTILO_ATIVO: {activeStyleName.toUpperCase()}</p>
            )}
            {forensic.result?.performance && (
              <>
                <p>{">"} EXEC_TIME: {forensic.result.performance.executionTime}ms</p>
                <p>{">"} RETRIES: {forensic.result.performance.retryCount}</p>
              </>
            )}
            {forensic.isAnalyzing && <p className="animate-pulse text-accent">{">"} {forensic.analysisStatus}</p>}
          </div>
        </div>
      </div>

      {/* Coluna Direita: Resultados */}
      <div className="space-y-6 relative">
        <ErrorToast error={forensic.appError} onClose={() => forensic.setAppError(null)} />
        
        <AIAssistantPanel 
          analysisText={forensic.result?.forensicAnalysis || ''}
          isVisible={showAIAssistant}
          onToggle={() => setShowAIAssistant(!showAIAssistant)}
        />

        <button
          onClick={() => setShowAIAssistant(!showAIAssistant)}
          className="px-4 py-2 bg-accent/10 text-accent rounded-lg text-xs font-bold uppercase"
        >
          {showAIAssistant ? 'OCULTAR ASSISTENTE' : 'MOSTRAR ASSISTENTE'}
        </button>

        <ExportButtons 
          result={forensic.result}
          exportPromptsJSON={forensic.exportPromptsJSON}
          exportPromptsPDF={forensic.exportPromptsPDF}
          auditResults={forensic.auditResults}
        />

        <ResultDisplay 
          result={forensic.result}
          isAnalyzing={forensic.isAnalyzing}
          analysisStatus={forensic.analysisStatus}
          handleCancel={forensic.handleCancel}
          activePromptTab={forensic.activePromptTab}
          setActivePromptTab={forensic.setActivePromptTab}
          copyToClipboard={forensic.copyToClipboard}
          copied={forensic.copied}
          debugMode={forensic.debugMode}
        />
      </div>
    </div>
  );
});

export default Forensics;
