import React from 'react';
import { Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ImageUploaderProps {
  image: string | null;
  setImage: (val: string | null) => void;
  setFile: (val: File | null) => void;
  setResult: (val: any | null) => void;
  isAnalyzing: boolean;
  onDrop: (e: React.DragEvent) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  image,
  setImage,
  setFile,
  setResult,
  isAnalyzing,
  onDrop,
  handleFileChange,
  fileInputRef
}) => {
  return (
    <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-[var(--border-color)] bg-[var(--paper)]/50 flex items-center justify-between">
        <span className="text-xs font-mono font-bold uppercase tracking-widest opacity-50">01_IMAGEM_FONTE</span>
        {image && (
          <button 
            onClick={() => { setImage(null); setFile(null); setResult(null); }}
            className="text-[10px] font-mono hover:text-red-500 transition-colors flex items-center gap-1"
          >
            LIMPAR <span className="text-red-500 font-bold">X</span>
          </button>
        )}
      </div>
      
      <div 
        className={`relative aspect-square flex flex-col items-center justify-center p-8 transition-all ${!image ? 'cursor-pointer hover:bg-[var(--paper)]/30' : ''}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => !image && fileInputRef.current?.click()}
      >
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        
        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div 
              key="upload-prompt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center space-y-4"
            >
              <Upload className="w-12 h-12 opacity-40 mx-auto" />
              <div>
                <p className="font-medium">Arraste a imagem ou clique para upload</p>
                <p className="text-xs opacity-50 mt-1">PNG, JPG, WEBP até 10MB</p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="image-preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative w-full h-full group"
            >
              <img src={image} alt="Preview" className="w-full h-full object-contain rounded-lg" referrerPolicy="no-referrer" />
              {isAnalyzing && <div className="scanline" />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
