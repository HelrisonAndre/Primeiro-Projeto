import React, { useState } from 'react';
import { Upload, Palette, Loader2, Save, Trash2, Sparkles, Download, User, Info } from 'lucide-react';
import { analyzeStyleFromImages, StyleAnalysisResult, downloadStyleJSON } from '../services/styleCreatorService';
import { motion, AnimatePresence } from 'motion/react';
import { Tooltip } from './Tooltip';

export default function StyleCreator() {
  const [images, setImages] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<StyleAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userCustomName, setUserCustomName] = useState<string>('');
  const [savedStyles, setSavedStyles] = useState<(StyleAnalysisResult & { userCustomName?: string })[]>([]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const newImages: string[] = [];
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          newImages.push(event.target.result as string);
          if (newImages.length === files.length) {
            setImages(prev => [...prev, ...newImages]);
          }
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeStyleFromImages(images);
      setResult(analysis);
    } catch (err) {
      setError("Falha na análise de estilo. Tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (result) {
      setSavedStyles(prev => [...prev, { 
        ...result, 
        userCustomName: userCustomName || undefined 
      }]);
      setResult(null);
      setImages([]);
      setUserCustomName(''); // Resetar o campo após salvar
    }
  };

  const handleDownload = (style: StyleAnalysisResult, customName?: string) => {
    try {
      downloadStyleJSON(style, customName);
    } catch (error) {
      console.error('Failed to download style:', error);
    }
  };

  const handleDelete = (index: number) => {
    setSavedStyles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[var(--border-color)] pb-4">
        <Palette className="w-6 h-6 text-accent" />
        <div>
          <h2 className="text-xl font-mono font-bold">STYLE CREATOR</h2>
          <p className="text-[10px] font-mono opacity-50 uppercase">Extração e Salvamento de DNA de Estilo</p>
        </div>
      </div>

      {/* Upload Section */}
      <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6">
        <Tooltip title="Carregar Referências" description="Carregue de 1 a 3 imagens que representem o estilo visual que você deseja extrair." impact="Impacto: Define a base estética para a análise de DNA de estilo.">
          <h3 className="text-xs font-mono font-bold uppercase mb-4 cursor-help flex items-center gap-2">
            1. Carregar Imagens de Referência <Info className="w-3 h-3 opacity-30" />
          </h3>
        </Tooltip>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-[var(--border-color)] rounded-xl cursor-pointer hover:border-accent transition-colors">
              <Upload className="w-8 h-8 opacity-40 mb-2" />
              <span className="text-xs font-mono">Clique para Upload (1-3 imagens)</span>
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
          {images.length > 0 && (
            <div className="flex-1 grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <img key={i} src={img} alt={`Ref ${i}`} className="w-full h-full object-cover rounded-lg border border-[var(--border-color)]" />
              ))}
            </div>
          )}
        </div>
        <div className="mt-4 flex justify-end">
          <Tooltip title="Analisar Estilo" description="Inicia a extração profunda de características visuais das imagens carregadas." impact="Impacto: Gera um relatório detalhado de DNA de estilo.">
            <button
              onClick={handleAnalyze}
              disabled={images.length === 0 || isAnalyzing}
              className="px-6 py-2 bg-accent text-[var(--ink)] font-mono font-bold rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isAnalyzing ? 'ANALISANDO ESTILO...' : 'ANALISAR ESTILO'}
            </button>
          </Tooltip>
        </div>
        {error && <p className="text-red-500 text-xs font-mono mt-2">{error}</p>}
      </section>

      {/* Result Section */}
      <AnimatePresence>
        {result && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-[var(--card-bg)] border border-accent/30 rounded-2xl p-6 shadow-lg shadow-accent/5"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xs font-mono font-bold uppercase text-accent">2. Resultado da Análise</h3>
              <Tooltip title="Salvar Estilo" description="Salva o estilo analisado na sua biblioteca local da sessão." impact="Impacto: Permite reutilizar este estilo em futuras gerações.">
                <button onClick={handleSave} className="px-4 py-1 bg-[var(--ink)] text-[var(--paper)] text-xs font-mono rounded hover:bg-[var(--ink)]/80 flex items-center gap-2">
                  <Save className="w-3 h-3" /> SALVAR ESTILO
                </button>
              </Tooltip>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono opacity-50 uppercase">Nome Sugerido (IA)</label>
                  <p className="text-sm font-bold">{result.styleName}</p>
                </div>
                
                {/* NOVO CAMPO - USER CUSTOM NAME */}
                <div>
                  <Tooltip title="Nome Personalizado" description="Dê um nome amigável para este estilo para facilitar a identificação." impact="Impacto: Facilita a organização da sua biblioteca de estilos.">
                    <label className="text-[10px] font-mono opacity-50 uppercase flex items-center gap-1 cursor-help">
                      <User className="w-3 h-3" /> Seu Nome (Opcional) <Info className="w-2 h-2 opacity-30" />
                    </label>
                  </Tooltip>
                  <input
                    type="text"
                    value={userCustomName}
                    onChange={(e) => setUserCustomName(e.target.value)}
                    placeholder="Ex: Meu Estilo Midjourney V3"
                    className="w-full mt-1 px-3 py-2 bg-[var(--ink)]/5 border border-[var(--border-color)] rounded-lg text-sm font-mono focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono opacity-50 uppercase">Movimento Artístico</label>
                  <p className="text-sm">{result.artMovement}</p>
                </div>
                <div>
                  <label className="text-[10px] font-mono opacity-50 uppercase">Iluminação</label>
                  <p className="text-sm">{result.lightingStyle}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono opacity-50 uppercase">Paleta de Cores</label>
                  <div className="flex gap-2 mt-1">
                    {result.colorPalette.map((color, i) => (
                      <div key={i} className="w-8 h-8 rounded-full border border-[var(--border-color)]" style={{ backgroundColor: color }} title={color} />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-mono opacity-50 uppercase">Textura</label>
                  <p className="text-sm">{result.textureDescription}</p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <label className="text-[10px] font-mono opacity-50 uppercase">Style DNA (Para Prompts)</label>
              <div className="mt-2 p-4 bg-[var(--ink)]/5 rounded-lg border border-[var(--border-color)] font-mono text-xs">
                {result.styleDNA}
              </div>
            </div>

              {/* Análise Forense Avançada */}
              <div className="space-y-4 mt-4 border-t border-[var(--border-color)] pt-6">
              {/* Artistic References */}
              {result.artisticReferences && result.artisticReferences.length > 0 && (
                <div>
                  <label className="text-[10px] font-mono opacity-50 uppercase flex items-center gap-2">
                    <Palette className="w-3 h-3" /> 
                    Artistic References Detected
                    {result.analysisConfidence?.artisticReferences !== undefined && (
                      <span className={`text-[8px] px-1.5 py-0.5 rounded ${
                        result.analysisConfidence.artisticReferences >= 80 ? 'bg-green-500/20 text-green-500' :
                        result.analysisConfidence.artisticReferences >= 50 ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-orange-500/20 text-orange-500'
                      }`}>
                        {result.analysisConfidence.artisticReferences}% confidence
                      </span>
                    )}
                  </label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {result.artisticReferences.map((ref, i) => (
                      <span 
                        key={i} 
                        className="px-3 py-1.5 bg-accent/10 border border-accent/20 rounded-lg text-[10px] font-bold text-accent hover:bg-accent/20 transition-colors cursor-default"
                        title="Referência artística detectada visualmente"
                      >
                        {ref}
                      </span>
                    ))}
                  </div>
                  <p className="text-[9px] opacity-40 mt-2 font-mono">
                    * Artistas, movimentos ou escolas visuais detectadas na análise forense
                  </p>
                </div>
              )}
              
              {(!result.artisticReferences || result.artisticReferences.length === 0) && (
                <div className="p-3 bg-[var(--ink)]/5 border border-[var(--border-color)] rounded-lg">
                  <p className="text-[9px] font-mono opacity-40">
                    Nenhuma referência artística específica detectada visualmente
                  </p>
                </div>
              )}
              
              {/* Atmosphere */}
              {result.atmosphere && (
                <div>
                  <label className="text-[10px] font-mono opacity-50 uppercase flex items-center gap-2">
                    <Info className="w-3 h-3" />
                    Atmosphere & Mood
                    {result.analysisConfidence?.atmosphere !== undefined && (
                      <span className={`text-[8px] px-1.5 py-0.5 rounded ${
                        result.analysisConfidence.atmosphere >= 80 ? 'bg-green-500/20 text-green-500' :
                        result.analysisConfidence.atmosphere >= 50 ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-orange-500/20 text-orange-500'
                      }`}>
                        {result.analysisConfidence.atmosphere}% confidence
                      </span>
                    )}
                  </label>
                  <div className="mt-2 p-4 bg-gradient-to-r from-accent/5 to-transparent border-l-2 border-accent/30 rounded-r-lg">
                    <p className="text-sm italic leading-relaxed">{result.atmosphere}</p>
                  </div>
                  <p className="text-[9px] opacity-40 mt-2 font-mono">
                    * Qualidade atmosférica, tom emocional e intensidade sensorial da cena
                  </p>
                </div>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Saved Styles */}
      {savedStyles.length > 0 && (
        <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-6">
          <h3 className="text-xs font-mono font-bold uppercase mb-4">Estilos Salvos (Sessão)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedStyles.map((style, i) => (
              <div key={i} className="p-4 border border-[var(--border-color)] rounded-xl bg-[var(--paper)]/50 relative group">
                {/* Botão de Download - Aparece no hover */}
                <Tooltip title="Baixar JSON" description="Baixa o arquivo de configuração do estilo em formato JSON." impact="Impacto: Permite backup e compartilhamento do estilo extraído.">
                  <button 
                    onClick={() => handleDownload(style, style.userCustomName)}
                    className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 p-1 bg-accent text-[var(--ink)] rounded hover:scale-110 transition-all"
                  >
                    <Download className="w-3 h-3" />
                  </button>
                </Tooltip>
                
                {/* Botão de Deletar */}
                <Tooltip title="Excluir Estilo" description="Remove este estilo da sua biblioteca temporária." impact="Impacto: O estilo será perdido se não tiver sido baixado.">
                  <button 
                    onClick={() => handleDelete(i)} 
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 bg-red-500 text-white rounded hover:scale-110 transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </Tooltip>
                
                {/* Nomes - IA + User */}
                <div className="space-y-1 mt-6">
                  <p className="text-xs font-bold">{style.styleName}</p>
                  {style.userCustomName && (
                    <p className="text-[10px] text-accent font-mono">↳ {style.userCustomName}</p>
                  )}
                  <p className="text-[10px] opacity-50 mt-1">{style.artMovement}</p>
                </div>
                
                {/* Paleta de cores */}
                <div className="flex gap-1 mt-2">
                  {style.colorPalette.slice(0, 3).map((c, j) => (
                    <div key={j} className="w-4 h-4 rounded-full border border-[var(--border-color)]" style={{ backgroundColor: c }} />
                  ))}
                </div>

                {/* Referências e Atmosfera */}
                {style.artisticReferences && style.artisticReferences.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-[var(--border-color)]">
                    <div className="flex flex-wrap gap-1">
                      {style.artisticReferences.slice(0, 3).map((ref, j) => (
                        <span 
                          key={j} 
                          className="text-[8px] px-1.5 py-0.5 bg-accent/10 text-accent rounded border border-accent/20"
                          title={ref}
                        >
                          {ref.length > 15 ? ref.substring(0, 15) + '...' : ref}
                        </span>
                      ))}
                      {style.artisticReferences.length > 3 && (
                        <span className="text-[8px] px-1 py-0.5 opacity-40">
                          +{style.artisticReferences.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {style.atmosphere && (
                  <div className="mt-2">
                    <p className="text-[8px] italic opacity-50 leading-tight line-clamp-2">
                      {style.atmosphere}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
