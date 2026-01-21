const TemplatePreview = ({ headerType, headerText, bodyText, footerText, buttons, mediaPreview }) => {
  return (
    <div className="p-4 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border border-green-200">
      <p className="text-sm font-semibold text-gray-700 mb-3">📱 Preview:</p>
      
      <div className="bg-white rounded-lg shadow-sm overflow-hidden max-w-sm">
        {/* Header */}
        {headerType === 'TEXT' && headerText && (
          <div className="px-4 pt-3 pb-2">
            <p className="font-bold text-gray-900">{headerText}</p>
          </div>
        )}
        
        {headerType === 'IMAGE' && mediaPreview && (
          <img src={mediaPreview} alt="Header" className="w-full h-48 object-cover" />
        )}
        
        {headerType === 'IMAGE' && !mediaPreview && (
          <div className="bg-gray-200 h-48 flex items-center justify-center text-gray-500">
            🖼️ Image Preview
          </div>
        )}
        
        {headerType === 'VIDEO' && (
          <div className="bg-gray-200 h-48 flex items-center justify-center text-gray-500">
            🎥 Video Preview
          </div>
        )}
        
        {headerType === 'DOCUMENT' && (
          <div className="bg-gray-100 p-4 flex items-center gap-3">
            <div className="bg-red-500 text-white p-2 rounded">
              📄
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Document.pdf</p>
              <p className="text-xs text-gray-500">PDF Document</p>
            </div>
          </div>
        )}
        
        {/* Body */}
        <div className="px-4 py-3">
          <p className="text-sm text-gray-800 whitespace-pre-wrap">
            {bodyText || 'Your message will appear here...'}
          </p>
        </div>
        
        {/* Footer */}
        {footerText && (
          <div className="px-4 pb-3">
            <p className="text-xs text-gray-500">{footerText}</p>
          </div>
        )}
        
        {/* Buttons */}
        {buttons && buttons.length > 0 && (
          <div className="border-t border-gray-200">
            {buttons.map((btn, idx) => (
              <button
                key={idx}
                className="w-full px-4 py-2.5 text-center text-sm font-medium text-blue-600 hover:bg-gray-50 border-b border-gray-200 last:border-b-0 flex items-center justify-center gap-2"
              >
                {btn.type === 'URL' && '🔗'}
                {btn.type === 'PHONE' && '📞'}
                {btn.text || 'Button Text'}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TemplatePreview
