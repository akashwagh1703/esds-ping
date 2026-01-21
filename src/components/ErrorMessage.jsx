import { ExclamationTriangleIcon, XCircleIcon, CheckCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import clsx from 'clsx'

const ErrorMessage = ({ type = 'error', title, message, action, onAction, onClose }) => {
  const config = {
    error: {
      icon: XCircleIcon,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      iconColor: 'text-red-600',
      titleColor: 'text-red-900',
      messageColor: 'text-red-700'
    },
    warning: {
      icon: ExclamationTriangleIcon,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      iconColor: 'text-yellow-600',
      titleColor: 'text-yellow-900',
      messageColor: 'text-yellow-700'
    },
    success: {
      icon: CheckCircleIcon,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      iconColor: 'text-green-600',
      titleColor: 'text-green-900',
      messageColor: 'text-green-700'
    },
    info: {
      icon: InformationCircleIcon,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-900',
      messageColor: 'text-blue-700'
    }
  }

  const { icon: Icon, bgColor, borderColor, iconColor, titleColor, messageColor } = config[type]

  return (
    <div className={clsx('rounded-xl border-2 p-4', bgColor, borderColor)}>
      <div className="flex items-start gap-3">
        <Icon className={clsx('h-6 w-6 flex-shrink-0', iconColor)} />
        <div className="flex-1">
          {title && <h3 className={clsx('font-semibold mb-1', titleColor)}>{title}</h3>}
          <p className={clsx('text-sm', messageColor)}>{message}</p>
          {action && onAction && (
            <button
              onClick={onAction}
              className={clsx(
                'mt-3 text-sm font-semibold underline',
                type === 'error' ? 'text-red-700 hover:text-red-800' :
                type === 'warning' ? 'text-yellow-700 hover:text-yellow-800' :
                type === 'success' ? 'text-green-700 hover:text-green-800' :
                'text-blue-700 hover:text-blue-800'
              )}
            >
              {action}
            </button>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={clsx('flex-shrink-0 hover:opacity-70', iconColor)}
          >
            <XCircleIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  )
}

export default ErrorMessage
