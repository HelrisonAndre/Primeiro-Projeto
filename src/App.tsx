/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback, useEffect, Suspense, lazy } from 'react';
import { Upload, Image as ImageIcon, Copy, Check, Loader2, Scan, Zap, Info, Sun, Moon, ShieldAlert, Palette, Terminal, Settings, Camera, Layers, FileJson, FileText, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { analyzeImage, AnalysisResult } from './services/geminiService';
import FeatureToggle from './components/FeatureToggle';
import CacheStatus from './components/CacheStatus';

import { Tooltip } from './components/Tooltip';

// Lazy load components for performance
const Lab = lazy(() => import('./components/Lab'));
const Forensics = lazy(() => import('./components/Forensics'));
const Enhance = lazy(() => import('./components/Enhance'));
const Edit = lazy(() => import('./components/Edit'));
const OccultFusion = lazy(() => import('./components/OccultFusion'));
const StyleCreator = lazy(() => import('./components/StyleCreator'));

const LoadingFallback = () => (
  <div className="flex-1 flex items-center justify-center min-h-[400px]">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="w-8 h-8 text-accent animate-spin" />
      <p className="font-mono text-xs uppercase tracking-widest opacity-50">Carregando Módulo...</p>
    </div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<'Forensics' | 'Lab' | 'Enhance' | 'Edit' | 'Fusion' | 'StyleCreator' | 'Settings'>('Forensics');
  const [appSettings, setAppSettings] = useState({ highPrecision: false, darkSelection: false, alternateView: false });
  const [masterPrompt, setMasterPrompt] = useState("");
  const [darkMode, setDarkMode] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleForensicsResult = useCallback((result: AnalysisResult) => {
    setMasterPrompt(result.masterPrompt);
  }, []);

  return (
    <div className="min-h-screen flex flex-col text-[var(--ink)] transition-colors duration-300 relative">
      {/* Modern Background */}
      <div className="modern-bg">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
        <div className="data-grid absolute inset-0" />
      </div>

      {/* Header */}
      <header className="border-b border-[var(--border-color)] bg-[var(--card-bg)] backdrop-blur-xl sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2" title="Prompt Forensics v1 - Ferramenta de Engenharia Reversa de Prompts">
            <div className="w-8 h-8 bg-[var(--ink)] rounded flex items-center justify-center logo-glow transition-colors duration-300">
              <Scan className="text-[var(--paper)] w-5 h-5 transition-colors duration-300" />
            </div>
            <h1 className="font-mono font-bold tracking-tighter text-xl text-[var(--ink)] transition-colors duration-300">Super Forensics</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-[var(--paper)] rounded-lg p-1 border border-[var(--border-color)]">
              <Tooltip title="Módulo Forense" description="Análise profunda e engenharia reversa de imagens." impact="Impacto: Extração máxima de metadados visuais.">
                <button
                  onClick={() => setActiveTab('Forensics')}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${activeTab === 'Forensics' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)]'}`}
                >
                  FORENSE
                </button>
              </Tooltip>
              <Tooltip title="Laboratório" description="Ajustes técnicos e processamento de imagem." impact="Impacto: Controle total sobre parâmetros de saída.">
                <button
                  onClick={() => setActiveTab('Lab')}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${activeTab === 'Lab' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)]'}`}
                >
                  LABORATÓRIO
                </button>
              </Tooltip>
              <Tooltip title="Enhance" description="Restauração e Upscaling de Imagem." impact="Impacto: Melhora a nitidez e resolução final.">
                <button
                  onClick={() => setActiveTab('Enhance')}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${activeTab === 'Enhance' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)]'}`}
                >
                  ENHANCE
                </button>
              </Tooltip>
              <Tooltip title="Edit" description="Edição Generativa de Imagem." impact="Impacto: Modificação semântica de elementos da cena.">
                <button
                  onClick={() => setActiveTab('Edit')}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${activeTab === 'Edit' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)]'}`}
                >
                  EDIT
                </button>
              </Tooltip>
              <Tooltip title="Fusion" description="Amalgamação visual de fragmentos." impact="Impacto: Criação de novos conceitos a partir de referências.">
                <button
                  onClick={() => setActiveTab('Fusion')}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${activeTab === 'Fusion' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)]'}`}
                >
                  FUSION
                </button>
              </Tooltip>
              <Tooltip title="Style Creator" description="Extração e Salvamento de DNA de Estilo." impact="Impacto: Criação de bibliotecas de estilos reutilizáveis.">
                <button
                  onClick={() => setActiveTab('StyleCreator')}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${activeTab === 'StyleCreator' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)]'}`}
                >
                  STYLE CREATOR
                </button>
              </Tooltip>
              <Tooltip title="Configurações" description="Configurações globais do sistema." impact="Impacto: Personalização da experiência de análise.">
                <button
                  onClick={() => setActiveTab('Settings')}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${activeTab === 'Settings' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--ink)]/60 hover:text-[var(--ink)]'}`}
                >
                  CONFIGURAÇÕES
                </button>
              </Tooltip>
            </div>
            <div className="hidden md:flex items-center gap-4 text-xs font-mono text-[var(--ink)]/60 transition-colors duration-300">
              <span className="flex items-center gap-1 text-accent font-bold"><Zap className="w-3 h-3" /> ENGENHARIA_REVERSA_ATIVA</span>
              <span>|</span>
              <span>BRT: {new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>
            <Tooltip title="Tema" description="Alterna entre modo claro e escuro." impact="Impacto: Melhora o conforto visual em diferentes ambientes.">
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-full hover:bg-accent/10 text-accent transition-all"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        <Suspense fallback={<LoadingFallback />}>
          {activeTab === 'Forensics' ? (
            <Forensics onResult={handleForensicsResult} />
          ) : activeTab === 'Lab' ? (
            <Lab />
          ) : activeTab === 'Enhance' ? (
            <Enhance />
          ) : activeTab === 'Edit' ? (
            <Edit />
          ) : activeTab === 'Fusion' ? (
            <OccultFusion />
          ) : activeTab === 'StyleCreator' ? (
            <StyleCreator />
          ) : (
            <div className="max-w-2xl mx-auto space-y-8">
              <section className="space-y-6">
                <h2 className="text-2xl font-mono font-bold flex items-center gap-2">
                  <Settings className="w-6 h-6 text-accent" />
                  Configurações do Sistema
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  <Tooltip title="Alta Precisão" description="Aumenta a profundidade da análise para detalhes microscópicos." impact="Impacto: Resultados mais detalhados, porém mais lentos.">
                    <FeatureToggle 
                      label="Alta Precisão" 
                      enabled={appSettings.highPrecision} 
                      onChange={(v) => setAppSettings(s => ({...s, highPrecision: v}))} 
                    />
                  </Tooltip>
                  <Tooltip title="Seleção Escura" description="Otimiza a interface para ambientes de baixa luminosidade." impact="Impacto: Reduz a fadiga ocular em sessões longas.">
                    <FeatureToggle 
                      label="Seleção Escura" 
                      enabled={appSettings.darkSelection} 
                      onChange={(v) => setAppSettings(s => ({...s, darkSelection: v}))} 
                    />
                  </Tooltip>
                  <Tooltip title="Visualização Alternativa" description="Ativa reconstrução geométrica 3D experimental." impact="Impacto: Fornece uma nova perspectiva sobre a estrutura da cena.">
                    <FeatureToggle 
                      label="Visualização Alternativa" 
                      enabled={appSettings.alternateView} 
                      onChange={(v) => setAppSettings(s => ({...s, alternateView: v}))} 
                    />
                  </Tooltip>
                </div>
                <div className="mt-6">
                  <CacheStatus />
                </div>
              </section>

              <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-xl">
                <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-accent" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest">Manual_de_Protocolos_Tecnicos.v3.1</h3>
                </div>
                <div className="p-6 space-y-6 font-mono text-xs leading-relaxed">
                  <div className="space-y-2">
                    <h4 className="text-accent font-bold uppercase flex items-center gap-2">
                      <Scan className="w-3 h-3" /> [ARCH] Architecture Structure Analyzer
                    </h4>
                    <p className="opacity-70">
                      Protocolo especializado em mapeamento de geometria macro-espacial. Detecta elementos de sustentação (colunas, vigas), aberturas (arcos, janelas) e a integridade estrutural de ambientes. É calibrado para ignorar decorações superficiais e focar na "espinha dorsal" geométrica do cenário.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-accent font-bold uppercase flex items-center gap-2">
                      <ImageIcon className="w-3 h-3" /> [SILHOUETTE] Subject Silhouette Analyzer
                    </h4>
                    <p className="opacity-70">
                      Motor de detecção de massa biológica ou mecânica central. Analisa o contorno (outline) e a orientação postural do sujeito. Este módulo opera sob o protocolo de "Anonimato Forense", o que significa que ele prioriza a forma geométrica e a silhueta sobre características de identidade facial, garantindo uma reconstrução postural precisa.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-accent font-bold uppercase flex items-center gap-2">
                      <Zap className="w-3 h-3" /> [MASS] Environmental Mass Analyzer
                    </h4>
                    <p className="opacity-70">
                      Analisa a ocupação volumétrica de elementos não-sólidos. Detecta névoa, fumaça, poeira em suspensão e densidade atmosférica. Essencial para reconstruir a profundidade de campo e a interação da luz com o ar, garantindo que o "volume" do ambiente seja preservado no prompt final.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-color)] opacity-40 italic">
                    * Todos os módulos operam em modo determinístico, convertendo pixels em vetores descritivos sem inferência narrativa.
                  </div>
                </div>
              </section>
            </div>
          )}
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="p-8 text-center text-[10px] font-mono text-[var(--ink)]/30 tracking-widest uppercase transition-colors duration-300">
        <p>© 2026 PROMPT_FORENSICS // CONEXÃO_ESTABELECIDA // MODO_DARK_ATIVO</p>
      </footer>
    </div>
  );
}
