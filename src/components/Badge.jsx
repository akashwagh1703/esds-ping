import clsx from 'clsx'
import { getStatusColor } from '../utils/helpers'

const Badge = ({ children, variant = 'default', size = 'md', className = '' }) => {
  const color = typeof variant === 'string' ? getStatusColor(variant) : variant

  const baseStyles = 'inline-flex items-center font-medium rounded-full'

  const colors = {
    gray: 'bg-gray-100 text-gray-800',
    red: 'bg-red-50 text-esds-error',
    yellow: 'bg-yellow-50 text-yellow-700',
    green: 'bg-green-50 text-esds-green',
    blue: 'bg-esds-cloud-light text-esds-blue',
    indigo: 'bg-esds-cloud-light text-esds-blue',
    purple: 'bg-esds-cloud-light text-esds-blue'
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm'
  }

  return (
    <span className={clsx(baseStyles, colors[color], sizes[size], className)}>
      {children}
    </span>
  )
}

export default Badge
