import { useState } from 'react'
import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/solid'

const SmartPhoneInput = ({ value, onChange, label = 'Phone Number', required = false }) => {
  const [focused, setFocused] = useState(false)

  const formatPhone = (input) => {
    // Remove all non-digits
    let cleaned = input.replace(/\D/g, '')
    
    // Auto-add country code if missing
    if (cleaned.length > 0 && !cleaned.startsWith('1') && cleaned.length === 10) {
      cleaned = '1' + cleaned
    }
    
    // Add + prefix
    if (cleaned.length > 0 && !input.startsWith('+')) {
      return '+' + cleaned
    }
    
    return input
  }

  const handleChange = (e) => {
    const formatted = formatPhone(e.target.value)
    onChange({ target: { name: e.target.name, value: formatted } })
  }

  const isValid = value && value.length >= 10
  const showValidation = value && value.length > 0 && !focused

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          type="tel"
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="+1234567890"
          className={`w-full px-4 py-3 pr-10 border rounded-lg focus:ring-2 focus:ring-wati-green focus:border-transparent ${
            showValidation
              ? isValid
                ? 'border-green-500'
                : 'border-red-500'
              : 'border-gray-300'
          }`}
        />
        {showValidation && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isValid ? (
              <CheckCircleIcon className="h-5 w-5 text-green-500" />
            ) : (
              <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
            )}
          </div>
        )}
      </div>
      {showValidation && !isValid && (
        <p className="text-xs text-red-600 mt-1">
          💡 Tip: Include country code (e.g., +1 for US)
        </p>
      )}
      {showValidation && isValid && (
        <p className="text-xs text-green-600 mt-1">✓ Looks good!</p>
      )}
    </div>
  )
}

export default SmartPhoneInput
