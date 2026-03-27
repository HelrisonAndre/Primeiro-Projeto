// src/components/ErrorToast.tsx
import React, { useEffect } from 'react';
import { X, AlertTriangle, Wifi, Key, Clock, Image, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppError, ErrorType, getErrorMessage } from '../utils/errorHandler';

interface ErrorToastProps {
  error: AppError | null;
  onClose: () => void;
  autoCloseMs?: number;
}

export default function ErrorToast({ error, onClose, autoCloseMs = 5000 }: ErrorToastProps) {
  useEffect(() => {
    if (error && error.type !== ErrorType.ABORTED && autoCloseMs > 0) {
      const timer = setTimeout(onClose, autoCloseMs);
      return () => clearTimeout(timer);
    }
  }, [error, onClose, autoCloseMs]);

  if (!error) return null;

  const getIcon = () => {
    switch (error.type) {
      case ErrorType.API_KEY_INVALID: return <Key className="w-5 h-5" />;
      case ErrorType.RATE_LIMIT: return <Clock className="w-5 h-5" />;
      case ErrorType.NETWORK_ERROR: return <Wifi className="w-5 h-5" />;
      case ErrorType.IMAGE_PROCESSING: return <Image className="w-5 h-5" />;
      case ErrorType.ABORTED: return <AlertCircle className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getColors = () => {
    switch (error.type) {
      case ErrorType.API_KEY_INVALID: return 'bg-amber-500/10 border-amber-500/30 text-amber-500';
      case ErrorType.RATE_LIMIT: return 'bg-orange-500/10 border-orange-500/30 text-orange-500';
      case ErrorType.NETWORK_ERROR: return 'bg-blue-500/10 border-blue-500/30 text-blue-500';
      case ErrorType.ABORTED: return 'bg-gray-500/10 border-gray-500/30 text-gray-500';
      default: return 'bg-red-500/10 border-red-500/30 text-red-500';
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl border backdrop-blur-md shadow-2xl ${getColors()}`}
      >
        <div className="shrink-0">
          {getIcon()}
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Erro Detectado</span>
          <span className="text-sm font-bold">{getErrorMessage(error)}</span>
        </div>
        <button
          onClick={onClose}
          className="ml-4 p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
