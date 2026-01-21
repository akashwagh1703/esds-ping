import clsx from 'clsx'

const Input = ({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  helpText,
  icon,
  className = ''
}) => {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-wati-text mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={clsx(
            'block w-full rounded-lg border shadow-sm transition-colors',
            'focus:ring-2 focus:ring-esds-blue focus:border-esds-blue',
            'disabled:bg-gray-100 disabled:cursor-not-allowed',
            icon ? 'pl-10 pr-3' : 'px-3',
            'py-2 text-sm',
            error
              ? 'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500'
              : 'border-esds-border text-wati-text placeholder-gray-400'
          )}
        />
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      {helpText && !error && (
        <p className="mt-1 text-sm text-wati-text-light">{helpText}</p>
      )}
    </div>
  )
}

export default Input
