import clsx from 'clsx'

const Card = ({
  children,
  title,
  subtitle,
  action,
  className = '',
  padding = true,
  hover = false
}) => {
  return (
    <div
      className={clsx(
        'bg-white rounded-xl border border-esds-border shadow-sm relative overflow-hidden',
        hover && 'hover:shadow transition-all duration-200',
        'animate-fade-in',
        className
      )}
    >
      {/* Subtle gradient overlay */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-esds-blue/10 to-transparent" />

      {(title || action) && (
        <div className="px-6 py-5 border-b border-esds-border flex items-center justify-between bg-esds-cloud-light/30">
          <div>
            {title && (
              <h3 className="text-lg font-bold text-wati-text tracking-tight">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-wati-text-light mt-1.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      <div className={padding ? 'p-6' : ''}>
        {children}
      </div>
    </div>
  )
}

export default Card
