import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

export const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
        />

        {/* Modal content body */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl z-10 relative overflow-hidden"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex gap-4 items-start">
            <div className="h-10 w-10 rounded-full bg-red-50 flex-shrink-0 flex items-center justify-center border border-red-200 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            
            <div className="space-y-2 flex-1">
              <h3 className="text-base font-bold text-slate-900 leading-none">{title || 'Confirm Deletion'}</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                {message || 'Are you absolutely sure you want to delete this item? This action is soft-deleting and can be retrieved, but will remove it from scheduling routines.'}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 border-t border-slate-100 pt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-500 transition-colors shadow-lg shadow-red-600/10"
            >
              Confirm Delete
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ConfirmDeleteModal;
