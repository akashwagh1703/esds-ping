import { useState } from 'react'
import { CloudArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline'

const MediaUpload = ({ headerType, onFileSelect, selectedFile }) => {
  const [preview, setPreview] = useState(null)

  const getAcceptedTypes = () => {
    switch (headerType) {
      case 'IMAGE':
        return 'image/jpeg,image/png,image/jpg'
      case 'VIDEO':
        return 'video/mp4'
      case 'DOCUMENT':
        return 'application/pdf'
      default:
        return ''
    }
  }

  const getMaxSize = () => {
    switch (headerType) {
      case 'IMAGE':
        return 5 * 1024 * 1024 // 5MB
      case 'VIDEO':
        return 16 * 1024 * 1024 // 16MB
      case 'DOCUMENT':
        return 100 * 1024 * 1024 // 100MB
      default:
        return 0
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file size
    const maxSize = getMaxSize()
    if (file.size > maxSize) {
      alert(`File size exceeds ${maxSize / (1024 * 1024)}MB limit`)
      return
    }

    // Create preview for images
    if (headerType === 'IMAGE') {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
    } else {
      setPreview(null)
    }

    onFileSelect(file)
  }

  const handleRemove = () => {
    setPreview(null)
    onFileSelect(null)
  }

  if (!['IMAGE', 'VIDEO', 'DOCUMENT'].includes(headerType)) {
    return null
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Upload {headerType}
      </label>

      {!selectedFile ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-wati-green transition-colors">
          <CloudArrowUpIcon className="h-12 w-12 mx-auto text-gray-400 mb-2" />
          <label className="cursor-pointer">
            <span className="text-sm text-wati-green font-medium hover:text-wati-green-dark">
              Click to upload
            </span>
            <input
              type="file"
              className="hidden"
              accept={getAcceptedTypes()}
              onChange={handleFileChange}
            />
          </label>
          <p className="text-xs text-gray-500 mt-1">
            {headerType === 'IMAGE' && 'JPG, PNG - Max 5MB'}
            {headerType === 'VIDEO' && 'MP4 - Max 16MB'}
            {headerType === 'DOCUMENT' && 'PDF - Max 100MB'}
          </p>
        </div>
      ) : (
        <div className="relative border border-gray-300 rounded-lg p-4">
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-32 object-cover rounded" />
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-xs text-gray-500">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export default MediaUpload
