import React, { useMemo } from 'react';
import { BrainCircuit, Sparkles, Palette, Settings, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { analyzeImageForRecommendations, FullRecommendation, getModelDescription, getStyleDescription } from '../../utils/aiRecommendations';
import { Tooltip } from '../Tooltip';

interface AIAssistantPanelProps {
  analysisText: string | null;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({ analysisText }) => {
  const recommendations = useMemo(() => {
    if (!analysisText) return null;
    return analyzeImageForRecommendations(analysisText);
  }, [analysisText]);

  if (!recommendations) {
    return (
      <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6 text-center text-[var(--ink)]/30 font-mono text-xs">
        <BrainCircuit className="w-8 h-8 mx-auto mb-2 opacity-50" />
        Aguardando análise para gerar recomendações...
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6 shadow-sm space-y-6"
    >
      <div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-4">
        <BrainCircuit className="w-5 h-5 text-accent" />
        <h3 className="text-accent font-bold uppercase tracking-tighter text-sm">ASSISTENTE_IA_FORENSE</h3>
      </div>

      {/* Model Recommendations */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">MODELOS_RECOMENDADOS</p>
        <div className="grid grid-cols-1 gap-2">
          {recommendations.models.map((m, i) => (
            <Tooltip key={i} title={m.model} description={getModelDescription(m.model)} impact={`Confiança: ${m.confidence}%`}>
              <div className="p-3 rounded-xl bg-[var(--ink)]/5 border border-[var(--ink)]/10 flex items-center justify-between cursor-help">
                <span className="text-xs font-bold text-accent">{m.model}</span>
                <span className="text-[9px] opacity-60">{m.confidence}%</span>
              </div>
            </Tooltip>
          ))}
        </div>
      </div>

      {/* Style Recommendations */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">ESTILOS_SUGERIDOS</p>
        <div className="flex flex-wrap gap-2">
          {recommendations.styles.map((s, i) => (
            <Tooltip key={i} title={s.style} description={getStyleDescription(s.style)} impact={s.reason}>
              <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-[10px] font-bold cursor-help border border-accent/20">
                {s.style}
              </span>
            </Tooltip>
          ))}
        </div>
      </div>

      {/* Parameter Presets */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">PARÂMETROS_TÉCNICOS</p>
        <div className="p-4 rounded-xl bg-[var(--ink)]/5 border border-[var(--ink)]/10 font-mono text-[10px] space-y-2">
          <div className="flex justify-between"><span className="opacity-50">Sampler:</span> <span className="font-bold">{recommendations.parameters.sampler}</span></div>
          <div className="flex justify-between"><span className="opacity-50">Steps:</span> <span className="font-bold">{recommendations.parameters.steps}</span></div>
          <div className="flex justify-between"><span className="opacity-50">CFG Scale:</span> <span className="font-bold">{recommendations.parameters.cfgScale}</span></div>
          <div className="flex justify-between"><span className="opacity-50">Denoise:</span> <span className="font-bold">{recommendations.parameters.denoise}</span></div>
          <p className="text-[9px] opacity-60 italic mt-2 border-t border-[var(--ink)]/10 pt-2">{recommendations.parameters.reason}</p>
        </div>
      </div>

      {/* Tips */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">DICAS_DINÂMICAS</p>
        <ul className="space-y-2">
          {recommendations.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-[10px] opacity-80 leading-tight">
              <Sparkles className="w-3 h-3 text-accent shrink-0 mt-0.5" />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
};
