import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, ShieldCheck, Zap, Terminal } from 'lucide-react';
import { TEST_SCENARIOS } from '../../services/geminiService';

interface TestPanelProps {
  showTestPanel: boolean;
  debugMode: boolean;
  setDebugMode: (val: boolean) => void;
  image: string | null;
  isAuditing: boolean;
  runFullAudit: () => void;
  runTestScenario: (key: keyof typeof TEST_SCENARIOS) => void;
  auditResults: any[];
}

export const TestPanel: React.FC<TestPanelProps> = ({
  showTestPanel,
  debugMode,
  setDebugMode,
  image,
  isAuditing,
  runFullAudit,
  runTestScenario
}) => {
  return (
    <AnimatePresence>
      {showTestPanel && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="p-4 bg-accent/5 border border-accent/20 rounded-xl space-y-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-mono font-bold text-accent uppercase tracking-widest">Cenários de Teste V4.2</p>
              <button
                onClick={() => setDebugMode(!debugMode)}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold transition-all ${
                  debugMode ? 'bg-accent text-[var(--ink)]' : 'bg-[var(--card-bg)] border border-[var(--border-color)] opacity-50'
                }`}
              >
                DEBUG_MODE: {debugMode ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                disabled={!image || isAuditing}
                onClick={runFullAudit}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all text-[11px] font-bold ${
                  isAuditing ? 'bg-accent/10 border-accent text-accent animate-pulse' : 'bg-[var(--card-bg)] border-accent/30 hover:border-accent'
                }`}
              >
                {isAuditing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-accent" />}
                {isAuditing ? 'EXECUTANDO AUDITORIA V4.2...' : 'RUN_FULL_AUDIT_STRESS_TEST'}
              </button>
              <div className="h-px bg-accent/10 my-1" />
              {(Object.keys(TEST_SCENARIOS) as Array<keyof typeof TEST_SCENARIOS>).map((key) => (
                <button
                  key={key}
                  onClick={() => runTestScenario(key)}
                  className="flex items-center justify-between p-2 rounded-lg bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-accent transition-all text-left"
                >
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold">{TEST_SCENARIOS[key].name}</span>
                    <p className="text-[9px] opacity-50 truncate max-w-[200px]">{TEST_SCENARIOS[key].directive}</p>
                  </div>
                  <Zap className="w-3 h-3 text-accent" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
