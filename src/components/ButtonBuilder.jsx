import { useState } from 'react'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import Button from './Button'
import Input from './Input'

const ButtonBuilder = ({ buttons = [], onChange }) => {
  const [localButtons, setLocalButtons] = useState(buttons)

  const handleAddButton = (type) => {
    const ctaButtons = localButtons.filter(b => ['URL', 'PHONE'].includes(b.type))
    const quickReplyButtons = localButtons.filter(b => b.type === 'QUICK_REPLY')

    if (type !== 'QUICK_REPLY' && ctaButtons.length >= 2) {
      alert('Maximum 2 CTA buttons (URL/Phone) allowed')
      return
    }

    if (type === 'QUICK_REPLY' && quickReplyButtons.length >= 3) {
      alert('Maximum 3 Quick Reply buttons allowed')
      return
    }

    const newButton = {
      id: Date.now(),
      type,
      text: '',
      url: type === 'URL' ? '' : undefined,
      phoneNumber: type === 'PHONE' ? '' : undefined
    }

    const updated = [...localButtons, newButton]
    setLocalButtons(updated)
    onChange(updated)
  }

  const handleUpdateButton = (id, field, value) => {
    const updated = localButtons.map(btn =>
      btn.id === id ? { ...btn, [field]: value } : btn
    )
    setLocalButtons(updated)
    onChange(updated)
  }

  const handleRemoveButton = (id) => {
    const updated = localButtons.filter(btn => btn.id !== id)
    setLocalButtons(updated)
    onChange(updated)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Buttons (Optional)
        </label>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleAddButton('URL')}
          >
            + URL
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleAddButton('PHONE')}
          >
            + Phone
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleAddButton('QUICK_REPLY')}
          >
            + Quick Reply
          </Button>
        </div>
      </div>

      {localButtons.map((button) => (
        <div key={button.id} className="p-3 bg-gray-50 rounded-lg space-y-2 border border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              {button.type === 'URL' && '🔗 Visit Website'}
              {button.type === 'PHONE' && '📞 Call Phone'}
              {button.type === 'QUICK_REPLY' && '💬 Quick Reply'}
            </span>
            <button
              type="button"
              onClick={() => handleRemoveButton(button.id)}
              className="text-red-500 hover:text-red-700"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>

          <Input
            label="Button Text"
            value={button.text}
            onChange={(e) => handleUpdateButton(button.id, 'text', e.target.value)}
            placeholder="Button label (max 20 chars)"
            maxLength={20}
          />

          {button.type === 'URL' && (
            <Input
              label="Website URL"
              value={button.url}
              onChange={(e) => handleUpdateButton(button.id, 'url', e.target.value)}
              placeholder="https://example.com"
            />
          )}

          {button.type === 'PHONE' && (
            <Input
              label="Phone Number"
              value={button.phoneNumber}
              onChange={(e) => handleUpdateButton(button.id, 'phoneNumber', e.target.value)}
              placeholder="+919876543210"
            />
          )}
        </div>
      ))}

      {localButtons.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-4">
          No buttons added. Click above to add URL, Phone, or Quick Reply buttons.
        </p>
      )}
    </div>
  )
}

export default ButtonBuilder
