import React, { useEffect } from 'react'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'

export function ToastItem({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [onClose])

  const typeConfig = {
    success: { icon: CheckCircle, bg: 'bg-green-600', text: 'text-white' },
    error: { icon: AlertCircle, bg: 'bg-red-600', text: 'text-white' },
    info: { icon: Info, bg: 'bg-primary-600', text: 'text-white' },
  }

  const config = typeConfig[type] || typeConfig.info
  const Icon = config.icon

  return (
    <div className={`toast ${config.bg} ${config.text} flex items-center gap-3 cursor-pointer hover:shadow-lg transition-shadow`} onClick={onClose}>
      <Icon size={18} className="flex-shrink-0" />
      <span className="flex-1 text-sm font-medium">{message}</span>
      <X size={16} className="flex-shrink-0 opacity-70 hover:opacity-100" />
    </div>
  )
}

export default function Toast({ toasts, removeToast }) {
  if (!toasts || toasts.length === 0) return null

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <ToastItem key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  )
}

// Hook for toast management
export function useToast() {
  const [toasts, setToasts] = React.useState([])

  const addToast = React.useCallback((message, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const removeToast = React.useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return { toasts, addToast, removeToast }
}
  }, [])

  return { toasts, addToast, removeToast }
}
