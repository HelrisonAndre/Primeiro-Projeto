import React from 'react';
import { Palette, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Tooltip } from '../Tooltip';

export const ART_STYLES = [
  { id: 'No Style', name: 'Sem Estilo', description: 'Fiel à imagem original.', color: 'gray' },
  { id: 'photorealistic', name: 'Fotorealista', description: 'Alta fidelidade, detalhes fotográficos.', color: 'blue' },
  { id: 'oil-painting', name: 'Pintura a Óleo', description: 'Texturas ricas, pinceladas visíveis.', color: 'amber' },
  { id: 'cyberpunk', name: 'Cyberpunk', description: 'Neon, alta tecnologia, futurista.', color: 'purple' },
  { id: 'watercolor', name: 'Aquarela', description: 'Suave, cores fluidas, artístico.', color: 'cyan' },
  { id: 'sketch', name: 'Esboço', description: 'Traços de lápis, minimalista.', color: 'stone' },
  { id: 'fantasy', name: 'Fantasia', description: 'Elementos mágicos, épico.', color: 'emerald' },
  { id: 'dark-fantasy', name: 'Fantasia Sombria', description: 'Sombrio, misterioso, gótico.', color: 'indigo' },
  { id: 'casual-photo', name: 'Foto Casual', description: 'Estilo espontâneo, natural.', color: 'orange' },
  { id: 'cinematic', name: 'Cinematográfico', description: 'Iluminação dramática, estilo filme.', color: 'rose' },
  { id: 'professional-photo', name: 'Foto Profissional', description: 'Iluminação estúdio, alta qualidade.', color: 'sky' },
  { id: 'anime', name: 'Anime', description: 'Estilo anime/manga japonês, cel-shading.', color: 'pink' },
];

const StyleCard = React.memo(({ style, isSelected, onSelect }: { style: typeof ART_STYLES[0], isSelected: boolean, onSelect: (id: string) => void }) => {
  return (
    <Tooltip title={style.name} description={style.description} impact={`Impacto: Aplica a estética ${style.name} na análise e geração.`}>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelect(style.id)}
        className={`group relative p-4 rounded-xl border transition-all text-left flex flex-col gap-3 h-full w-full ${
          isSelected
            ? 'border-accent bg-accent/10 ring-2 ring-accent/20 shadow-lg shadow-accent/5'
            : 'border-[var(--border-color)] bg-[var(--card-bg)] hover:border-accent/50 hover:bg-[var(--paper)]/50'
        }`}
      >
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-${style.color}-500/10 text-${style.color}-500 group-hover:scale-110 transition-transform shadow-inner`}>
          <Palette className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-black uppercase tracking-tighter block leading-none">{style.name}</span>
          <p className="text-[9px] opacity-50 font-mono leading-tight line-clamp-2">{style.description}</p>
        </div>
        {isSelected && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-2 right-2"
          >
            <div className="bg-accent text-[var(--ink)] rounded-full p-0.5">
              <Check className="w-3 h-3 stroke-[3]" />
            </div>
          </motion.div>
        )}
      </motion.button>
    </Tooltip>
  );
});

interface StyleSelectorProps {
  selectedStyle: string;
  setSelectedStyle: (val: string) => void;
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({
  selectedStyle,
  setSelectedStyle
}) => {
  return (
    <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
        <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">FORENSIC_ESTILOS_DE_REFERÊNCIA</span>
      </div>
      <div className="p-6 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
        {ART_STYLES.map((style) => (
          <StyleCard 
            key={style.id} 
            style={style} 
            isSelected={selectedStyle === style.id} 
            onSelect={setSelectedStyle} 
          />
        ))}
      </div>
    </section>
  );
};
