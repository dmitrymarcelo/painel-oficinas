import React from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }: ModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />
        <motion.div
           initial={{ opacity: 0, scale: 0.95, y: 20 }}
           animate={{ opacity: 1, scale: 1, y: 0 }}
           exit={{ opacity: 0, scale: 0.95, y: 20 }}
           className={`relative w-full ${maxWidth} bg-surface-container-lowest rounded-xl shadow-2xl border border-outline overflow-hidden flex flex-col max-h-[90vh]`}
        >
          <div className="flex shrink-0 items-center justify-between p-6 border-b border-outline">
            <h3 className="text-xl font-bold tracking-tight text-on-surface">{title}</h3>
            <button
               onClick={onClose}
               className="p-2 hover:bg-surface-container rounded-lg transition-colors text-on-surface-variant"
            >
              <X size={20} />
            </button>
          </div>
          <div className="p-6 overflow-y-auto min-h-0">
            {children}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
