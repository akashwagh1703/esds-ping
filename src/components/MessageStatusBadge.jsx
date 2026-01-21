import { CheckIcon, ClockIcon, XMarkIcon } from '@heroicons/react/24/outline'

const MessageStatusBadge = ({ status }) => {
  const getStatusConfig = (status) => {
    const configs = {
      SENT: {
        icon: <CheckIcon className="h-3 w-3" />,
        color: 'bg-blue-100 text-blue-700',
        label: 'Sent'
      },
      DELIVERED: {
        icon: (
          <div className="flex">
            <CheckIcon className="h-3 w-3 -mr-1" />
            <CheckIcon className="h-3 w-3" />
          </div>
        ),
        color: 'bg-green-100 text-green-700',
        label: 'Delivered'
      },
      READ: {
        icon: (
          <div className="flex text-blue-500">
            <CheckIcon className="h-3 w-3 -mr-1" />
            <CheckIcon className="h-3 w-3" />
          </div>
        ),
        color: 'bg-blue-100 text-blue-700',
        label: 'Read'
      },
      FAILED: {
        icon: <XMarkIcon className="h-3 w-3" />,
        color: 'bg-red-100 text-red-700',
        label: 'Failed'
      },
      PENDING: {
        icon: <ClockIcon className="h-3 w-3" />,
        color: 'bg-yellow-100 text-yellow-700',
        label: 'Pending'
      }
    }
    return configs[status] || configs.PENDING
  }

  const config = getStatusConfig(status)

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
      {config.icon}
      {config.label}
    </span>
  )
}

export default MessageStatusBadge
