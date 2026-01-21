import { useState, useCallback } from 'react'

export const useToast = () => {
  const [toast, setToast] = useState({
    show: false,
    type: 'success',
    message: ''
  })

  const showToast = useCallback((type, message) => {
    setToast({ show: true, type, message })
  }, [])

  const hideToast = useCallback(() => {
    setToast(prev => ({ ...prev, show: false }))
  }, [])

  return {
    toast,
    showToast,
    hideToast,
    showSuccess: (message) => showToast('success', message),
    showError: (message) => showToast('error', message),
    showWarning: (message) => showToast('warning', message),
    showInfo: (message) => showToast('info', message)
  }
}
