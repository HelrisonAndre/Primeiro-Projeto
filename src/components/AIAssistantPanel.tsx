// src/components/AIAssistantPanel.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, Lightbulb, ChevronDown, ChevronUp, 
  Sparkles, Target, Zap, Info,
  Palette, Cpu, Sliders, Check
} from 'lucide-react';
import { 
  analyzeImageForRecommendations, 
  getStyleDescription,
  getModelDescription,
  FullRecommendation
} from '../utils/aiRecommendations';

interface AIAssistantPanelProps {
  analysisText: string;
  isVisible: boolean;
  onToggle: () => void;
}

export default function AIAssistantPanel({ 
  analysisText, 
  isVisible, 
  onToggle 
}: AIAssistantPanelProps) {
  const [recommendations, setRecommendations] = useState<FullRecommendation | null>(null);

  useEffect(() => {
    if (analysisText && isVisible) {
      const recs = analyzeImageForRecommendations(analysisText);
      setRecommendations(recs);
    }
  }, [analysisText, isVisible]);

  if (!recommendations) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-accent/10 via-purple-500/10 to-blue-500/10 border border-accent/20 rounded-2xl p-6 space-y-4 min-h-[500px] max-h-[800px] overflow-y-auto custom-scrollbar"
    >
      {/* Header */}
      <div className="flex items-center justify-between cursor-pointer" onClick={onToggle}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
            <Brain className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-accent">
              AI Assistant Panel
            </h3>
            <p className="text-[10px] opacity-60">
              Recomendações baseadas na análise da imagem
            </p>
          </div>
        </div>
        <button className="p-2 hover:bg-accent/10 rounded-lg transition-colors">
          {isVisible ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="space-y-6"
          >
            {/* AI Models Section */}
            <div className="bg-[var(--card-bg)]/50 border border-[var(--border-color)] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-4 h-4 text-accent" />
                <span className="text-xs font-bold uppercase">AI Models Recomendados</span>
              </div>
              
              <div className="space-y-3">
                {recommendations.models.map((model, idx) => (
                  <div key={idx} className="p-3 bg-accent/5 border border-accent/10 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold">{model.model}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        model.confidence >= 90 ? 'bg-green-500/20 text-green-500' :
                        model.confidence >= 70 ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-orange-500/20 text-orange-500'
                      }`}>
                        {model.confidence}% match
                      </span>
                    </div>
                    <p className="text-[10px] opacity-70">{model.reason}</p>
                    <button
                      onClick={() => navigator.clipboard.writeText(model.model)}
                      className="mt-2 text-[9px] text-accent hover:underline"
                    >
                      Copiar nome do modelo
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Art Styles Section */}
            <div className="bg-[var(--card-bg)]/50 border border-[var(--border-color)] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Palette className="w-4 h-4 text-accent" />
                <span className="text-xs font-bold uppercase">Estilos Artísticos</span>
              </div>
              
              <div className="space-y-3">
                {recommendations.styles && recommendations.styles.length > 0 ? (
                  recommendations.styles.map((style, idx) => (
                    <div key={idx} className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold">{style.style}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-500">
                          {style.category}
                        </span>
                      </div>
                      <p className="text-[10px] opacity-70">{style.reason}</p>
                      <button
                        onClick={() => navigator.clipboard.writeText(style.style)}
                        className="mt-2 text-[9px] text-purple-500 hover:underline"
                      >
                        Copiar estilo
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] opacity-40 italic">
                    Nenhum estilo específico detectado. Use "Digital Painting" como padrão.
                  </p>
                )}
              </div>
            </div>

            {/* Parameters Section */}
            <div className="bg-[var(--card-bg)]/50 border border-[var(--border-color)] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Sliders className="w-4 h-4 text-accent" />
                <span className="text-xs font-bold uppercase">Parâmetros Técnicos</span>
              </div>
              
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-blue-500/5 border border-blue-500/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Zap className="w-3 h-3 text-blue-500" />
                      <span className="text-[10px] font-bold uppercase opacity-60">Sampler</span>
                    </div>
                    <p className="text-xs font-bold">{recommendations.parameters.sampler}</p>
                  </div>
                  
                  <div className="p-3 bg-green-500/5 border border-green-500/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="w-3 h-3 text-green-500" />
                      <span className="text-[10px] font-bold uppercase opacity-60">Steps</span>
                    </div>
                    <p className="text-xs font-bold">{recommendations.parameters.steps}</p>
                  </div>
                  
                  <div className="p-3 bg-yellow-500/5 border border-yellow-500/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Sliders className="w-3 h-3 text-yellow-500" />
                      <span className="text-[10px] font-bold uppercase opacity-60">CFG Scale</span>
                    </div>
                    <p className="text-xs font-bold">{recommendations.parameters.cfgScale}</p>
                  </div>
                  
                  <div className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Cpu className="w-3 h-3 text-purple-500" />
                      <span className="text-[10px] font-bold uppercase opacity-60">Clip Skip</span>
                    </div>
                    <p className="text-xs font-bold">{recommendations.parameters.clipSkip}</p>
                  </div>
                </div>
                
                <div className="p-3 bg-orange-500/5 border border-orange-500/10 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-3 h-3 text-orange-500" />
                    <span className="text-[10px] font-bold uppercase opacity-60">Denoise</span>
                  </div>
                  <p className="text-xs font-bold">{recommendations.parameters.denoise}</p>
                </div>
                
                <p className="text-[10px] opacity-60 italic mt-3">
                  {recommendations.parameters.reason}
                </p>
              </div>
            </div>

            {/* Tips Section */}
            <div className="bg-[var(--card-bg)]/50 border border-[var(--border-color)] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
                <span className="text-xs font-bold uppercase">Dicas Específicas</span>
              </div>
              <div className="space-y-2">
                {recommendations.tips && recommendations.tips.length > 0 ? (
                  recommendations.tips.map((tip, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="w-3 h-3 text-green-500 mt-0.5 shrink-0" />
                      <p className="text-[10px]">{tip}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] opacity-40 italic">
                    Use as configurações padrão recomendadas nos Parâmetros Técnicos.
                  </p>
                )}
              </div>
            </div>

            {/* Quick Copy All */}
            <button
              onClick={() => {
                const text = `Model: ${recommendations.models[0].model}
Style: ${recommendations.styles[0]?.style || 'None'}
Sampler: ${recommendations.parameters.sampler}
Steps: ${recommendations.parameters.steps}
CFG: ${recommendations.parameters.cfgScale}
Clip Skip: ${recommendations.parameters.clipSkip}
Denoise: ${recommendations.parameters.denoise}`;
                navigator.clipboard.writeText(text);
              }}
              className="w-full py-3 bg-accent/10 border border-accent/20 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-accent/20 transition-all"
            >
              Copiar Todas as Recomendações
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
