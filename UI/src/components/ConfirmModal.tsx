import React from 'react'
import { AlertCircle, X } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onClose: () => void
  isDanger?: boolean
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onClose,
  isDanger = false
}: ConfirmModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="premium-card w-full max-w-md overflow-hidden bg-gradient-to-br from-[var(--card)] to-[var(--accent)]/50 shadow-2xl scale-in-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2 rounded-lg ${isDanger ? 'bg-red-500/10 text-red-500' : 'bg-[var(--primary)]/10 text-[var(--primary)]'}`}>
              <AlertCircle className="h-5 w-5" />
            </div>
            <button 
              onClick={onClose}
              className="p-1 rounded-md hover:bg-[var(--accent)]/50 text-[var(--muted)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          
          <h3 className="text-xl font-bold mb-2">{title}</h3>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            {message}
          </p>
        </div>

        <div className="px-6 py-4 flex items-center justify-end gap-3 bg-[var(--accent)]/10 border-t border-[var(--card-border)]">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-[var(--accent)]/50 text-[var(--foreground)] transition-all"
          >
            {cancelText}
          </button>
          <button 
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className={`px-5 py-2 text-sm font-bold rounded-lg transition-all shadow-lg ${
              isDanger 
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20' 
                : 'glow-button shadow-[var(--primary-glow)]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
