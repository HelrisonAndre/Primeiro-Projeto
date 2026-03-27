import React from 'react';
import { FileJson, FileText, Download, ShieldCheck } from 'lucide-react';
import { AnalysisResult } from '../../services/geminiService';
import { Tooltip } from '../Tooltip';

interface ExportButtonsProps {
  result: AnalysisResult | null;
  exportPromptsJSON: () => void;
  exportPromptsPDF: () => void;
  auditResults: any[];
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({
  result,
  exportPromptsJSON,
  exportPromptsPDF,
  auditResults
}) => {
  if (!result && auditResults.length === 0) return null;

  return (
    <div className="flex items-center justify-between mb-2">
      <h2 className="text-sm font-mono font-bold uppercase tracking-widest opacity-50">RESULTADOS_FORENSES</h2>
      <div className="flex gap-2">
        {auditResults.length > 0 && (
          <Tooltip title="Exportar Auditoria" description="Gera um arquivo JSON com o relatório detalhado da auditoria de prompts." impact="Impacto: Útil para análise técnica do processo de refinamento.">
            <button 
              onClick={() => {
                const blob = new Blob([JSON.stringify(auditResults, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `audit_report_${Date.now()}.json`;
                a.click();
              }}
              className="flex items-center gap-2 px-3 py-1.5 bg-[var(--ink)]/5 hover:bg-accent hover:text-[var(--ink)] rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all border border-[var(--border-color)]"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              AUDIT_JSON
            </button>
          </Tooltip>
        )}
        {result && (
          <>
            <Tooltip title="Exportar JSON" description="Exporta os prompts e a análise forense em formato JSON." impact="Impacto: Facilita a integração com outros sistemas.">
              <button 
                onClick={exportPromptsJSON}
                className="flex items-center gap-2 px-3 py-1.5 bg-[var(--ink)]/5 hover:bg-accent hover:text-[var(--ink)] rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all border border-[var(--border-color)]"
              >
                <FileJson className="w-3.5 h-3.5" />
                JSON
              </button>
            </Tooltip>
            <Tooltip title="Exportar PDF" description="Gera um relatório forense completo em formato PDF." impact="Impacto: Documentação profissional e legível dos resultados.">
              <button 
                onClick={exportPromptsPDF}
                className="flex items-center gap-2 px-3 py-1.5 bg-[var(--ink)]/5 hover:bg-accent hover:text-[var(--ink)] rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all border border-[var(--border-color)]"
              >
                <FileText className="w-3.5 h-3.5" />
                PDF
              </button>
            </Tooltip>
          </>
        )}
      </div>
    </div>
  );
};
