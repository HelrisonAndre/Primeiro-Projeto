import React, { useState, useRef, useCallback, useEffect } from 'react';
import { analyzeImage, AnalysisResult, TEST_SCENARIOS } from '../services/geminiService';
import { handleError, ErrorType, AppError } from '../utils/errorHandler';
import { imageCache } from '../utils/imageCache';
import { jsPDF } from 'jspdf';

export function useForensicAnalysis(onResult?: (result: AnalysisResult) => void) {
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState("INICIALIZANDO_MOTOR_DE_RECONSTRUCAO_OPTICA...");
  const [activePromptTab, setActivePromptTab] = useState<'full' | 'optimized' | 'compact'>('full');
  const [copied, setCopied] = useState<string | null>(null);
  const [showTestPanel, setShowTestPanel] = useState(false);
  const [showCopyToast, setShowCopyToast] = useState<{ type: string, visible: boolean }>({ type: '', visible: false });
  const [debugMode, setDebugMode] = useState(false);
  const [auditResults, setAuditResults] = useState<any[]>([]);
  const [isAuditing, setIsAuditing] = useState(false);
  const [appError, setAppError] = useState<AppError | null>(null);
  const [configHash, setConfigHash] = useState<string>('');
  
  // Settings
  const [selectedStyle, setSelectedStyle] = useState<string>('');
  const toggleStyle = (styleId: string) => {
    setSelectedStyle(prev => prev === styleId ? '' : styleId);
  };
  const [userDirective, setUserDirective] = useState<string>('');
  const [scannerMode, setScannerMode] = useState(true);
  const [archStructureAnalyzer, setArchStructureAnalyzer] = useState(false);
  const [subjectSilhouetteAnalyzer, setSubjectSilhouetteAnalyzer] = useState(false);
  const [envMassAnalyzer, setEnvMassAnalyzer] = useState(false);
  const [artStyleAnalyzer, setArtStyleAnalyzer] = useState(false);
  const [lensAnalyzer, setLensAnalyzer] = useState(false);
  const [cleanOutput, setCleanOutput] = useState(true);
  const [anatomicalSafe, setAnatomicalSafe] = useState(true);
  const [forensicStrict, setForensicStrict] = useState(true);
  const [simplificationMode, setSimplificationMode] = useState(false);
  const [noiseSensitivity, setNoiseSensitivity] = useState(50);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const calculateConfigHash = useCallback(() => {
    const config = {
      scannerMode,
      archStructureAnalyzer,
      subjectSilhouetteAnalyzer,
      envMassAnalyzer,
      artStyleAnalyzer,
      lensAnalyzer,
      selectedStyle,
      userDirective,
      noiseSensitivity
    };
    return JSON.stringify(config);
  }, [scannerMode, archStructureAnalyzer, subjectSilhouetteAnalyzer, envMassAnalyzer, artStyleAnalyzer, lensAnalyzer, selectedStyle, userDirective, noiseSensitivity]);

  useEffect(() => {
    console.log('🔍 [STATUS DEBUG] isAnalyzing:', isAnalyzing, 'result:', !!result, 'image:', !!image);
    
    if (isAnalyzing) {
      const statuses = [
        "INICIALIZANDO_MOTOR_DE_RECONSTRUCAO_OPTICA...",
        "ATIVANDO_SCAN_360_REPORT...",
        "MAPEANDO_GENOMA_DE_ESTILO...",
        "VALIDANDO_COERENCIA_ESPACIAL...",
        "EXECUTANDO_SELF_REFINEMENT_LOOP...",
        "FINALIZANDO_RECONSTRUCAO_ESTRUTURAL..."
      ];
      let i = 0;
      const interval = setInterval(() => {
        i = (i + 1) % statuses.length;
        setAnalysisStatus(statuses[i]);
      }, 2500);
      return () => {
        clearInterval(interval);
        console.log('🧹 [STATUS DEBUG] Intervalo limpo');
      };
    } else if (result && !isAnalyzing) {
      console.log('✅ [STATUS DEBUG] Atualizando para CONCLUÍDO');
      setAnalysisStatus("ANÁLISE_CONCLUÍDA_COM_SUCESSO");
    } else if (!image) {
      console.log('⏳ [STATUS DEBUG] Atualizando para AGUARDANDO_IMAGEM');
      setAnalysisStatus("AGUARDANDO_IMAGEM");
    } else if (image && !result && !isAnalyzing) {
      console.log('⏳ [STATUS DEBUG] Atualizando para AGUARDANDO_ANÁLISE');
      setAnalysisStatus("AGUARDANDO_ANÁLISE");
    }
  }, [isAnalyzing, result, image]);

  const processFile = (selectedFile: File) => {
    // LIMPAR RESULTADOS ANTERIORES AO CARREGAR NOVA IMAGEM
    setResult(null);
    setAppError(null); // Limpar erros anteriores
    
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
      // NÃO definir setResult aqui - vai ser null até nova análise
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleClearImage = useCallback(() => {
    setImage(null);
    setFile(null);
    setResult(null);
    setAppError(null);
    setUserDirective('');
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      processFile(droppedFile);
    }
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!image || !file) return;
    
    // Calcular hash atual das configurações
    const newConfigHash = calculateConfigHash();
    
    // Se configurações mudaram, invalidar cache
    if (newConfigHash !== configHash) {
      console.log('⚙️ [Config] Configurações alteradas - invalidando cache');
      imageCache.clear(); // Ou use um cache mais seletivo
      setConfigHash(newConfigHash);
    }
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    setIsAnalyzing(true);
    setResult(null);

    try {
      const analysis = await analyzeImage({
        image,
        fileType: file.type,
        settings: {
          scannerMode,
          archStructureAnalyzer,
          subjectSilhouetteAnalyzer,
          envMassAnalyzer,
          artStyleAnalyzer,
          lensAnalyzer,
        },
        systemFlags: {
          HARD_OVERRIDE: true,
          FORCE_SCAN360: true,
          CORE_DATA_LOCK: true
        },
        artStyle: selectedStyle,
        userDirective,
        noiseSensitivity,
        simplificationMode,
        cleanOutput,
        anatomicalSafe,
        forensicStrict,
        signal: abortControllerRef.current.signal
      });
      
      setResult(analysis);
      if (onResult) onResult(analysis);
      
    } catch (error: any) {
      const appError = handleError(error);
      
      // Tratamento especial para erro de quota
      if (appError.type === ErrorType.RATE_LIMIT) {
        const retryAfter = appError.details?.retryAfter || 60000;
        setAppError({
          ...appError,
          message: `⏳ Quota excedida. Próxima tentativa em ${Math.ceil(retryAfter/1000)}s...`
        });
        
        // Auto-limpar erro após o delay para permitir nova tentativa manual
        setTimeout(() => {
          setAppError(null);
        }, retryAfter);
      } else if (appError.type !== ErrorType.ABORTED) {
        setAppError(appError);
      }
    } finally {
      setIsAnalyzing(false);
      abortControllerRef.current = null;
    }
  }, [image, file, scannerMode, archStructureAnalyzer, subjectSilhouetteAnalyzer, envMassAnalyzer, artStyleAnalyzer, lensAnalyzer, selectedStyle, userDirective, noiseSensitivity, simplificationMode, cleanOutput, anatomicalSafe, forensicStrict, onResult, configHash, calculateConfigHash]);

  useEffect(() => {
    const newHash = calculateConfigHash();
    if (configHash && newHash !== configHash) {
      console.log('⚙️ [Config] Configurações alteradas - pronta para re-análise');
      // Opcional: auto-trigger análise
      // handleAnalyze();
    }
  }, [scannerMode, archStructureAnalyzer, subjectSilhouetteAnalyzer, envMassAnalyzer, artStyleAnalyzer, lensAnalyzer, selectedStyle, userDirective, noiseSensitivity, configHash, calculateConfigHash]);

  const handleCancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const handleNewScan = useCallback(() => {
    setImage(null);
    setFile(null);
    setResult(null);
    setAppError(null);
    setAnalysisStatus("AGUARDANDO_IMAGEM");
    setSelectedStyle('');
    setUserDirective('');
    setScannerMode(true);
    setArchStructureAnalyzer(false);
    setSubjectSilhouetteAnalyzer(false);
    setEnvMassAnalyzer(false);
    setArtStyleAnalyzer(false);
    setLensAnalyzer(false);
    setNoiseSensitivity(50);
    imageCache.clear();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const copyToClipboard = useCallback((text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(id);
    
    const typeMap: Record<string, string> = {
      'full': 'NARRATIVA COMPLETA',
      'optimized': 'SEMÂNTICA OTIMIZADA',
      'compact': 'TOKEN COMPACTO',
      'negative': 'PROMPT NEGATIVO',
      'forensic': 'ANÁLISE FORENSE',
      'perchance': 'PROMPT PERCHANCE'
    };
    
    setShowCopyToast({ type: typeMap[id] || 'PROMPT', visible: true });
    setTimeout(() => {
      setCopied(null);
      setShowCopyToast(prev => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  const exportPromptsJSON = () => {
    if (!result) return;
    const data = {
      metadata: { app: "Super Forensics", version: "4.0", timestamp: new Date().toISOString() },
      analysis: result
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FORENSIC_DATA_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPromptsPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(66, 133, 244);
    doc.text("SUPER FORENSICS REPORT V4.0", 20, 20);
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Gerado em: ${new Date().toLocaleString()}`, 20, 30);
    doc.line(20, 35, 190, 35);

    let y = 45;
    const addSection = (title: string, content: string) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "bold");
      doc.text(title, 20, y);
      y += 7;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      const lines = doc.splitTextToSize(content || "N/A", 170);
      doc.text(lines, 20, y);
      y += (lines.length * 5) + 10;
    };

    addSection("01_ANÁLISE_FORENSE", result.forensicAnalysis);
    addSection("02_PROMPT_MESTRE", result.masterPrompt);
    addSection("03_PROMPT_ESTRUTURADO", result.structuredPrompt);
    addSection("04_PROMPT_NEGATIVO", result.negativePrompt);
    doc.save(`FORENSIC_REPORT_${Date.now()}.pdf`);
  };

  const runFullAudit = async () => {
    if (!image) return;
    setIsAuditing(true);
    setAuditResults([]);
    const results = [];

    for (const [key, scenario] of Object.entries(TEST_SCENARIOS)) {
      try {
        const res = await analyzeImage({
          image,
          fileType: image.split(';')[0].split(':')[1],
          settings: scenario.settings,
          systemFlags: {
            HARD_OVERRIDE: true,
            FORCE_SCAN360: true,
            CORE_DATA_LOCK: true
          },
          userDirective: scenario.directive,
          noiseSensitivity: 50,
        });
        results.push({ scenario: scenario.name, ...res });
      } catch (error) {
        results.push({ scenario: scenario.name, error: (error as Error).message });
      }
    }

    setAuditResults(results);
    setIsAuditing(false);
  };

  const runTestScenario = (scenarioKey: keyof typeof TEST_SCENARIOS) => {
    const scenario = TEST_SCENARIOS[scenarioKey];
    const settings = scenario.settings as any;
    setUserDirective(scenario.directive);
    if (settings.scannerMode !== undefined) setScannerMode(settings.scannerMode);
    if (settings.lensAnalyzer !== undefined) setLensAnalyzer(settings.lensAnalyzer);
    if (settings.artStyleAnalyzer !== undefined) setArtStyleAnalyzer(settings.artStyleAnalyzer);
    if (settings.archStructureAnalyzer !== undefined) setArchStructureAnalyzer(settings.archStructureAnalyzer);
    if (settings.envMassAnalyzer !== undefined) setEnvMassAnalyzer(settings.envMassAnalyzer);
    
    setShowTestPanel(false);
    setTimeout(() => {
      handleAnalyze();
    }, 100);
  };

  return {
    image, setImage,
    file, setFile,
    isAnalyzing,
    result, setResult,
    analysisStatus,
    activePromptTab, setActivePromptTab,
    copied,
    showTestPanel, setShowTestPanel,
    showCopyToast, setShowCopyToast,
    debugMode, setDebugMode,
    auditResults,
    isAuditing,
    appError, setAppError,
    selectedStyle, setSelectedStyle, toggleStyle,
    userDirective, setUserDirective,
    scannerMode, setScannerMode,
    archStructureAnalyzer, setArchStructureAnalyzer,
    subjectSilhouetteAnalyzer, setSubjectSilhouetteAnalyzer,
    envMassAnalyzer, setEnvMassAnalyzer,
    artStyleAnalyzer, setArtStyleAnalyzer,
    lensAnalyzer, setLensAnalyzer,
    cleanOutput, setCleanOutput,
    anatomicalSafe, setAnatomicalSafe,
    forensicStrict, setForensicStrict,
    simplificationMode, setSimplificationMode,
    noiseSensitivity, setNoiseSensitivity,
    fileInputRef,
    handleFileChange,
    onDrop,
    handleAnalyze,
    handleCancel,
    handleNewScan,
    copyToClipboard,
    exportPromptsJSON,
    exportPromptsPDF,
    runFullAudit,
    runTestScenario
  };
}
