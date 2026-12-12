import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ isOpen, open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  const visible = Boolean(isOpen ?? open);
  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18 }}
            className={`relative z-10 w-full ${maxWidth} rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden`}
          >
            {title && (
              <div className="flex items-center justify-between border-b border-slate-100 bg-navy-900 px-5 py-4 text-white">
                <h3 className="font-display text-base font-bold">{title}</h3>
                {onClose && (
                  <button
                    onClick={onClose}
                    className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
            <div className="p-5 sm:p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
