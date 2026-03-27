import React from 'react';
import { Copy } from 'lucide-react';
import { Tooltip } from './Tooltip';

export const ResultView = ({ result }: { result: any }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Janela: Main Prompt */}
      <div className="md:col-span-2 glass-panel p-6 border-accent/20 relative">
        <h3 className="text-xs font-black uppercase tracking-widest text-accent mb-4 flex justify-between items-center">
          Main_Prompt (EN)
          <Tooltip title="Copiar Prompt" description="Copia o prompt principal em inglês para a área de transferência." impact="Impacto: Facilita o uso em geradores de imagem externos.">
            <button onClick={() => copyToClipboard(result.mainPrompt)} className="p-1 hover:bg-white/10 rounded"><Copy className="w-4 h-4" /></button>
          </Tooltip>
        </h3>
        <textarea readOnly value={result.mainPrompt} className="w-full text-sm font-mono bg-transparent text-slate-300" rows={4} />
      </div>

      {/* Janela: Eco de Memoria */}
      <div className="md:col-span-2 glass-panel p-6 border-accent/20 relative">
        <h3 className="text-xs font-black uppercase tracking-widest text-accent mb-4 flex justify-between items-center">
          Eco_de_Memoria (PT)
          <Tooltip title="Copiar Tradução" description="Copia a descrição poética em português para a área de transferência." impact="Impacto: Útil para documentação ou referência criativa.">
            <button onClick={() => copyToClipboard(result.mainPromptPT)} className="p-1 hover:bg-white/10 rounded"><Copy className="w-4 h-4" /></button>
          </Tooltip>
        </h3>
        <p className="text-sm italic font-serif text-slate-300">{result.mainPromptPT}</p>
      </div>

      {/* Janela: Decadencia Biologica */}
      <div className="glass-panel p-6 border-red-900/20">
        <h3 className="text-xs font-black uppercase tracking-widest text-red-500 mb-4">Decadencia_Biologica</h3>
        <p className="text-sm italic font-serif text-slate-300">{result.subjectAnatomy}</p>
      </div>

      {/* Janela: Indumentaria */}
      <div className="glass-panel p-6 border-red-900/20">
        <h3 className="text-xs font-black uppercase tracking-widest text-red-500 mb-4">Indumentaria</h3>
        <p className="text-sm italic font-serif text-slate-300">{result.clothingDetails}</p>
      </div>

      {/* Janela: Modulo do Motor, Lente e Nota */}
      <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-black/40 border border-white/5 rounded-xl">
          <span className="text-[10px] text-slate-500 uppercase">Modulo_do_Motor</span>
          <p className="text-white font-bold">{result.toolSuggestions.modelName}</p>
        </div>
        <div className="p-4 bg-black/40 border border-white/5 rounded-xl">
          <span className="text-[10px] text-slate-500 uppercase">Lente_Etérea</span>
          <p className="text-white font-bold">{result.toolSuggestions.loraRecommendation}</p>
        </div>
        <div className="p-4 bg-black/40 border border-white/5 rounded-xl">
          <span className="text-[10px] text-slate-500 uppercase">Nota_do_Asilo</span>
          <p className="text-white font-bold">{result.toolSuggestions.workflowTip}</p>
        </div>
      </div>

      {/* Janela: Obsessao Cromatica */}
      <div className="md:col-span-2 p-6 glass-panel">
        <h3 className="text-xs font-black uppercase tracking-widest text-red-500 mb-4">Obsessao_Cromatica</h3>
        <div className="flex gap-4">
          {result.colorPalette.map((color: string) => (
            <div key={color} className="w-12 h-12 rounded-full border border-white/10" style={{ backgroundColor: color }} />
          ))}
        </div>
      </div>
    </div>
  );
};
