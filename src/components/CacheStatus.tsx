// src/components/CacheStatus.tsx
import React, { useState, useEffect } from 'react';
import { imageCache } from '../utils/imageCache';
import { Database, Trash2, RefreshCw } from 'lucide-react';
import { Tooltip } from './Tooltip';

export default function CacheStatus() {
  const [stats, setStats] = useState({ size: 0, entries: 0 });

  useEffect(() => {
    const updateStats = () => setStats(imageCache.getStats());
    updateStats();
    const interval = setInterval(updateStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleClear = () => {
    imageCache.clear();
    setStats(imageCache.getStats());
  };

  return (
    <div className="p-4 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-accent" />
          <span className="text-xs font-bold uppercase">Cache de Imagens</span>
        </div>
        <span className="text-[10px] font-mono text-accent">{stats.size} entradas</span>
      </div>
      <div className="flex gap-2">
        <Tooltip title="Limpar Cache" description="Remove todas as imagens armazenadas temporariamente no navegador." impact="Impacto: Libera memória mas pode aumentar o tempo de carregamento de imagens repetidas.">
          <button
            onClick={handleClear}
            className="flex-1 py-2 bg-red-500/10 text-red-500 rounded-lg text-[10px] font-bold uppercase hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
          >
            <Trash2 className="w-3 h-3" /> Limpar Cache
          </button>
        </Tooltip>
        <Tooltip title="Otimizar Cache" description="Remove entradas expiradas ou corrompidas do cache." impact="Impacto: Mantém o cache saudável e eficiente.">
          <button
            onClick={() => { imageCache.cleanup(); setStats(imageCache.getStats()); }}
            className="flex-1 py-2 bg-[var(--ink)]/5 text-[var(--ink)] rounded-lg text-[10px] font-bold uppercase hover:bg-[var(--ink)]/10 transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-3 h-3" /> Cleanup
          </button>
        </Tooltip>
      </div>
      <p className="text-[9px] opacity-50">
        Cache válido por 1 hora. Economiza requisições repetidas da mesma imagem.
      </p>
    </div>
  );
}
