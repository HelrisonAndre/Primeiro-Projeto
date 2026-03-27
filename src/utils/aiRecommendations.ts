// src/utils/aiRecommendations.ts

export interface AIModelRecommendation {
  model: string;
  reason: string;
  confidence: number;
}

export interface StyleRecommendation {
  style: string;
  category: string;
  reason: string;
}

export interface ParameterRecommendation {
  sampler: string;
  steps: number;
  cfgScale: number;
  clipSkip: number;
  denoise: number;
  reason: string;
}

export interface FullRecommendation {
  models: AIModelRecommendation[];
  styles: StyleRecommendation[];
  parameters: ParameterRecommendation;
  tips: string[];
}

// AI Models Database
export const AI_MODELS = {
  'SD XL': {
    name: 'Stable Diffusion XL',
    strengths: ['Qualidade geral', 'Versatilidade', 'Detalhes'],
    bestFor: ['Fotorealismo', 'Arte digital', 'Conceitos complexos'],
    speed: 'Médio',
    quality: 'Excelente'
  },
  'Realistic Vision': {
    name: 'Realistic Vision v4',
    strengths: ['Fotorealismo humano', 'Pele realista', 'Retratos'],
    bestFor: ['Retratos', 'Fotografia', 'Pessoas'],
    speed: 'Rápido',
    quality: 'Excelente para fotos'
  },
  'Dreamshaper': {
    name: 'Dreamshaper v8',
    strengths: ['Criatividade', 'Sonhador', 'Artístico'],
    bestFor: ['Fantasia', 'Conceitos abstratos', 'Arte criativa'],
    speed: 'Rápido',
    quality: 'Muito boa'
  },
  'Deliberate': {
    name: 'Deliberate v2',
    strengths: ['Precisão', 'Controle', 'Detalhes técnicos'],
    bestFor: ['Arquitetura', 'Produtos', 'Cenas controladas'],
    speed: 'Médio',
    quality: 'Excelente'
  },
  'Anything': {
    name: 'Anything v5',
    strengths: ['Anime', 'Ilustração 2D', 'Personagens'],
    bestFor: ['Anime', 'Manga', 'Ilustração stylized'],
    speed: 'Rápido',
    quality: 'Excelente para anime'
  }
};

// Art Styles Database (200+ styles from DreamCanvas)
export const ART_STYLES_DB = {
  // Fotografia
  'Casual Photo': { category: 'Fotografia', tags: ['natural', 'espontâneo', 'cotidiano'] },
  'Professional Photo': { category: 'Fotografia', tags: ['estúdio', 'comercial', 'alta qualidade'] },
  'B&W Photo': { category: 'Fotografia', tags: ['preto e branco', 'dramático', 'clássico'] },
  'Polaroid': { category: 'Fotografia', tags: ['vintage', 'instantâneo', 'nostálgico'] },
  
  // Décadas
  '1920s Photo': { category: 'Décadas', tags: ['vintage', 'preto e branco', 'art deco'] },
  '1950s Photo': { category: 'Décadas', tags: ['kodachrome', 'suburbano', 'anos 50'] },
  '1980s Photo': { category: 'Décadas', tags: ['saturado', 'flash', 'vintage'] },
  '1990s Photo': { category: 'Décadas', tags: ['grunge', 'filme', 'anos 90'] },
  
  // Anime
  'Anime': { category: 'Anime', tags: ['2D', 'japonês', 'colorido'] },
  'Studio Ghibli': { category: 'Anime', tags: ['ghibli', 'pintura', 'natural'] },
  'Vintage Anime': { category: 'Anime', tags: ['retrô', '80s', 'cel shading'] },
  
  // Jogos
  'Pokemon': { category: 'Jogos', tags: ['nintendo', 'cute', 'creature'] },
  'Final Fantasy': { category: 'Jogos', tags: ['RPG', 'fantasia', 'square enix'] },
  'League of Legends': { category: 'Jogos', tags: ['MOBA', 'riot games', 'splash art'] },
  'Minecraft': { category: 'Jogos', tags: ['voxel', 'blocky', 'cubes'] },
  'Genshin Impact': { category: 'Jogos', tags: ['anime', 'Hoyoverse', 'fantasia'] },
  
  // Arte Digital
  'Digital Painting': { category: 'Arte Digital', tags: ['pintura', 'digital', 'artstation'] },
  'Concept Art': { category: 'Arte Digital', tags: ['conceito', 'design', 'profissional'] },
  'Minimalist': { category: 'Arte Digital', tags: ['simples', 'limpo', 'minimal'] },
  
  // Técnicas Tradicionais
  'Oil Painting': { category: 'Tradicional', tags: ['óleo', 'tela', 'clássico'] },
  'Watercolor': { category: 'Tradicional', tags: ['aquarela', 'suave', 'transparente'] },
  'Pencil Sketch': { category: 'Tradicional', tags: ['lápis', 'desenho', 'grafite'] },
  
  // Estéticas Internet
  'Vaporwave': { category: 'Internet', tags: ['80s', 'neon', 'retrô-futurismo'] },
  'Synthwave': { category: 'Internet', tags: ['grid', 'neon', 'outrun'] },
  'Dreamcore': { category: 'Internet', tags: ['sonhador', 'liminal', 'nostálgico'] },
  'Weirdcore': { category: 'Internet', tags: ['surreal', 'perturbador', 'uncanny'] },
  
  // Estilos Específicos
  'Disney': { category: 'Específico', tags: ['disney', 'animação', 'cute'] },
  'Cyberpunk': { category: 'Específico', tags: ['neon', 'futurista', 'distopia'] },
  'Steampunk': { category: 'Específico', tags: ['vitoriano', 'vapor', 'brass'] }
};

// Parameter Presets
export const PARAMETER_PRESETS = {
  'Fotorealismo': {
    sampler: 'DPM++ 2M Karras',
    steps: 40,
    cfgScale: 7.5,
    clipSkip: 1,
    denoise: 0.6,
    reason: 'Configuração otimizada para fotorealismo máximo'
  },
  'Anime': {
    sampler: 'DPM++ SDE Karras',
    steps: 35,
    cfgScale: 8,
    clipSkip: 2,
    denoise: 0.65,
    reason: 'Clip skip 2 melhora estilo anime'
  },
  'Arte Digital': {
    sampler: 'DPM++ 2M Karras',
    steps: 45,
    cfgScale: 8,
    clipSkip: 1,
    denoise: 0.7,
    reason: 'Alto detalhamento para arte digital'
  },
  'Conceito Criativo': {
    sampler: 'Euler a',
    steps: 30,
    cfgScale: 7,
    clipSkip: 1,
    denoise: 0.75,
    reason: 'Mais criatividade e variação'
  },
  'Rápido/Teste': {
    sampler: 'Euler a',
    steps: 25,
    cfgScale: 7,
    clipSkip: 1,
    denoise: 0.7,
    reason: 'Geração rápida para testes'
  },
  'Qualidade Máxima': {
    sampler: 'DPM++ 2M SDE Karras',
    steps: 60,
    cfgScale: 9,
    clipSkip: 1,
    denoise: 0.6,
    reason: 'Qualidade máxima (lento)'
  }
};

// Analysis Functions
export function analyzeImageForRecommendations(analysisText: string): FullRecommendation {
  const lowerText = analysisText.toLowerCase();
  
  // Detect category - PRIORIDADE PARA FOTOGRAFIA
  const isPhoto = lowerText.includes('photograph') || lowerText.includes('photo') ||
    lowerText.includes('camera') || lowerText.includes('selfie') ||
    lowerText.includes('retrato') || lowerText.includes('sujeito') ||
    lowerText.includes('flash') || lowerText.includes('lens') ||
    lowerText.includes('smartphone') || lowerText.includes('mobile') ||
    lowerText.includes('casual') || lowerText.includes('amateur');
  
  const isAnime = lowerText.includes('anime') || lowerText.includes('manga') ||
    lowerText.includes('japanese animation') || lowerText.includes('ilustração') ||
    lowerText.includes('cartoon') || lowerText.includes('cel shading') || 
    lowerText.includes('otaku') || lowerText.includes('2d') ||
    lowerText.includes('render') || lowerText.includes('cgi') ||
    lowerText.includes('digital art') || lowerText.includes('3d');
  
  const isDigital = lowerText.includes('digital art') || lowerText.includes('concept art') ||
    lowerText.includes('illustration') || lowerText.includes('arte digital');
  
  const isTraditional = lowerText.includes('painting') || lowerText.includes('oil') ||
    lowerText.includes('watercolor') || lowerText.includes('pintura');
  
  const isGame = lowerText.includes('game') || lowerText.includes('video game') ||
    lowerText.includes('pokemon') || lowerText.includes('final fantasy') ||
    lowerText.includes('genshin') || lowerText.includes('rpg') ||
    lowerText.includes('moba') || lowerText.includes('splash art') ||
    lowerText.includes('character design');
  
  // Model Recommendations
  const models: AIModelRecommendation[] = [];
  
  if (isPhoto) {
    models.push({
      model: 'Realistic Vision',
      reason: 'Detectado estilo fotográfico - modelo especializado em fotorealismo',
      confidence: 95
    });
    models.push({
      model: 'SD XL',
      reason: 'Excelente para fotografia geral e alta qualidade',
      confidence: 85
    });
  } else if (isAnime || isGame) {
    models.push({
      model: 'Anything',
      reason: 'Modelo especializado em anime, ilustração 2D e game art',
      confidence: 95
    });
    models.push({
      model: 'SD XL',
      reason: 'Versátil para anime e game art de alta qualidade',
      confidence: 80
    });
  } else {
    // Default - sempre retorna pelo menos 2 modelos
    models.push({
      model: 'SD XL',
      reason: 'Melhor qualidade geral e versatilidade',
      confidence: 90
    });
    models.push({
      model: 'Deliberate',
      reason: 'Precisão e controle para cenas complexas',
      confidence: 80
    });
  }
  
  // Style Recommendations - LÓGICA CORRIGIDA
  const styles: StyleRecommendation[] = [];
  
  if (isPhoto) {
    // Priorizar estilos fotográficos
    if (lowerText.includes('smartphone') || lowerText.includes('mobile') || lowerText.includes('casual') || lowerText.includes('selfie')) {
      styles.push({ style: 'Casual Photo', category: 'Fotografia', reason: 'Estilo de foto casual/celular detectado' });
    } else if (lowerText.includes('vintage') || lowerText.includes('retrô') || lowerText.includes('old')) {
      styles.push({ style: '1980s Photo', category: 'Décadas', reason: 'Detectada estética vintage/retrô' });
    } else if (lowerText.includes('preto e branco') || lowerText.includes('black and white') || lowerText.includes('monochrome')) {
      styles.push({ style: 'B&W Photo', category: 'Fotografia', reason: 'Imagem em preto e branco detectada' });
    } else if (lowerText.includes('professional') || lowerText.includes('studio') || lowerText.includes('high-end')) {
      styles.push({ style: 'Professional Photo', category: 'Fotografia', reason: 'Estilo fotográfico profissional detectado' });
    } else {
      // Default para fotos genéricas
      styles.push({ style: 'Casual Photo', category: 'Fotografia', reason: 'Estilo fotográfico detectado' });
    }
  } else if (isAnime) {
    if (lowerText.includes('ghibli') || lowerText.includes('studio ghibli')) {
      styles.push({ style: 'Studio Ghibli', category: 'Anime', reason: 'Estilo Ghibli detectado' });
    } else {
      styles.push({ style: 'Anime', category: 'Anime', reason: 'Estilo anime/manga detectado' });
    }
  } else {
    // Default para arte digital
    styles.push({
      style: 'Digital Painting',
      category: 'Arte Digital',
      reason: 'Estilo de arte digital detectado na análise'
    });
  }
  
  // Parameter Recommendations
  let presetKey = 'Fotorealismo';
  if (isAnime) presetKey = 'Anime';
  else if (isDigital) presetKey = 'Arte Digital';
  else if (lowerText.includes('rápido') || lowerText.includes('teste') || lowerText.includes('quick'))
    presetKey = 'Rápido/Teste';
  else if (lowerText.includes('alta qualidade') || lowerText.includes('masterpiece') || lowerText.includes('qualidade máxima'))
    presetKey = 'Qualidade Máxima';
  
  const parameters = PARAMETER_PRESETS[presetKey as keyof typeof PARAMETER_PRESETS];
  
  // Tips - SEMPRE retorna pelo menos 2 dicas
  const tips: string[] = [];
  
  if (isPhoto) {
    tips.push('Use CFG 7-9 para melhor aderência ao prompt fotográfico');
    tips.push('Steps 40-50 garantem detalhes realistas');
    tips.push('Clip Skip 1 é ideal para fotorealismo');
  } else if (isAnime) {
    tips.push('Clip Skip 2 melhora significativamente a qualidade do anime');
    tips.push('Use sampler DPM++ SDE para detalhes em anime');
    tips.push('CFG 8-9 funciona melhor para estilo anime');
  } else {
    // Dicas genéricas - sempre retorna pelo menos 2
    tips.push('Use CFG 7-8 para equilíbrio entre criatividade e aderência');
    tips.push('Steps 35-45 para qualidade balanceada');
    tips.push('DPM++ 2M Karras é recomendado para maioria dos casos');
  }
  
  // Adiciona dicas baseadas no conteúdo da análise
  if (lowerText.includes('complex') || lowerText.includes('complexo') || lowerText.includes('detailed') || lowerText.includes('detalhado')) {
    tips.push('Aumente Steps para 50+ em cenas complexas');
    tips.push('Use DPM++ 2M Karras para melhor qualidade');
  }
  
  if (lowerText.includes('retrato') || lowerText.includes('portrait') || lowerText.includes('rosto')) {
    tips.push('Foque em detalhes faciais com CFG 7-8');
    tips.push('Use modelo Realistic Vision para retratos humanos');
  }
  
  return {
    models,
    styles,
    parameters,
    tips
  };
}

export function getStyleDescription(styleName: string): string {
  const style = ART_STYLES_DB[styleName as keyof typeof ART_STYLES_DB];
  if (!style) return 'Estilo não encontrado';
  
  return `Categoria: ${style.category}\nTags: ${style.tags.join(', ')}`;
}

export function getModelDescription(modelName: string): string {
  const model = AI_MODELS[modelName as keyof typeof AI_MODELS];
  if (!model) return 'Modelo não encontrado';
  
  return `Forças: ${model.strengths.join(', ')}\nMelhor para: ${model.bestFor.join(', ')}\nVelocidade: ${model.speed}\nQualidade: ${model.quality}`;
}
