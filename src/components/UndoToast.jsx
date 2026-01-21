import { useEffect } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import Button from './Button'

const UndoToast = ({ show, message, onUndo, onClose, duration = 5000 }) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [show, duration, onClose])

  if (!show) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
      <div className="bg-gray-900 text-white rounded-lg shadow-2xl p-4 flex items-center gap-4 min-w-[400px]">
        <div className="flex-1">
          <p className="text-sm font-medium">{message}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onUndo}
          className="text-wati-green hover:text-wati-green-light"
        >
          ↩️ Undo
        </Button>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

export default UndoToast
