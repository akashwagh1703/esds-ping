import { XMarkIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline'
import Button from './Button'

const PreviewModal = ({ isOpen, onClose, onConfirm, data }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
        <div className="bg-gradient-to-r from-wati-green to-wati-green-dark p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DevicePhoneMobileIcon className="h-8 w-8" />
              <div>
                <h2 className="text-2xl font-bold">📱 Preview Your Message</h2>
                <p className="text-white/90 text-sm">See exactly what your customers will receive</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Phone Mockup */}
          <div className="max-w-sm mx-auto">
            <div className="bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
              <div className="bg-white rounded-[2.5rem] overflow-hidden">
                {/* Phone Header */}
                <div className="bg-wati-green text-white p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-xl">🏢</span>
                  </div>
                  <div>
                    <p className="font-semibold">{data?.companyName || 'Your Company'}</p>
                    <p className="text-xs text-white/80">WhatsApp Business</p>
                  </div>
                </div>

                {/* Message Content */}
                <div className="p-4 bg-gray-50 min-h-[300px]">
                  <div className="bg-white rounded-lg p-4 shadow-sm max-w-[85%]">
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">
                      {data?.message || 'Your message will appear here...'}
                    </p>
                    <p className="text-xs text-gray-400 mt-2 text-right">
                      {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="mt-6 space-y-3">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-900 mb-2">📊 Campaign Details:</p>
              <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                <div>👥 Recipients: <strong>{data?.recipients || 0}</strong></div>
                <div>📅 Send: <strong>{data?.sendTime || 'Immediately'}</strong></div>
              </div>
            </div>

            {data?.warning && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">⚠️ {data.warning}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t rounded-b-2xl flex justify-between">
          <Button variant="ghost" onClick={onClose}>
            ← Go Back
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            ✓ Looks Good, Send It!
          </Button>
        </div>
      </div>
    </div>
  )
}

export default PreviewModal
