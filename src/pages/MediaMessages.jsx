import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Select from '../components/Select'
import Toast from '../components/Toast'
import { mediaAPI, messagesAPI } from '../services/api'
import {
  PhotoIcon,
  VideoCameraIcon,
  DocumentIcon,
  MusicalNoteIcon,
  PaperAirplaneIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

const MediaMessages = () => {
  const [activeTab, setActiveTab] = useState('image')
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const [uploadedFile, setUploadedFile] = useState(null)
  const [filePreview, setFilePreview] = useState(null)

  const [formData, setFormData] = useState({
    recipients: '',
    caption: '',
    mediaUrl: ''
  })

  // Mock sent media messages
  const [sentMessages] = useState([
    {
      id: '1',
      type: 'image',
      recipient: 'Alice Johnson (+919876543210)',
      caption: 'Check out our new product!',
      url: 'https://via.placeholder.com/400x300',
      status: 'delivered',
      sentAt: '2024-12-31 10:30 AM',
      size: '2.5 MB'
    },
    {
      id: '2',
      type: 'document',
      recipient: 'Bob Smith (+918765432109)',
      caption: 'Your invoice',
      fileName: 'invoice_12345.pdf',
      status: 'read',
      sentAt: '2024-12-31 09:15 AM',
      size: '1.2 MB'
    },
    {
      id: '3',
      type: 'video',
      recipient: 'Carol White (+917654321098)',
      caption: 'Product demo video',
      url: 'https://via.placeholder.com/400x300/0000FF/FFFFFF?text=Video',
      status: 'delivered',
      sentAt: '2024-12-31 08:45 AM',
      size: '15.8 MB'
    }
  ])

  const mediaTypes = [
    { id: 'image', name: 'Image', icon: PhotoIcon, accept: 'image/*', maxSize: '5 MB', formats: 'JPG, PNG' },
    { id: 'video', name: 'Video', icon: VideoCameraIcon, accept: 'video/*', maxSize: '16 MB', formats: 'MP4, 3GP' },
    { id: 'document', name: 'Document', icon: DocumentIcon, accept: '.pdf,.doc,.docx,.xls,.xlsx', maxSize: '100 MB', formats: 'PDF, DOC, XLS' },
    { id: 'audio', name: 'Audio', icon: MusicalNoteIcon, accept: 'audio/*', maxSize: '16 MB', formats: 'MP3, OGG' }
  ]

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadedFile(file)

      // Create preview for images/videos
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setFilePreview(reader.result)
        }
        reader.readAsDataURL(file)
      } else {
        setFilePreview(null)
      }
    }
  }

  const handleSend = async () => {
    if (!uploadedFile && !formData.mediaUrl) {
      setToast({ show: true, type: 'error', message: 'Please upload a file or provide a URL' })
      return
    }

    if (!formData.recipients) {
      setToast({ show: true, type: 'error', message: 'Please enter recipient phone numbers' })
      return
    }

    try {
      let mediaUrl = formData.mediaUrl

      if (uploadedFile) {
        const uploadResult = await mediaAPI.upload(uploadedFile)
        mediaUrl = uploadResult.url
      }

      const recipients = formData.recipients.split('\n').filter(r => r.trim())
      
      await messagesAPI.bulkSend({
        recipients,
        type: activeTab,
        mediaUrl,
        caption: formData.caption
      })

      setToast({ show: true, type: 'success', message: 'Media message sent successfully!' })

      setUploadedFile(null)
      setFilePreview(null)
      setFormData({ recipients: '', caption: '', mediaUrl: '' })
    } catch (error) {
      setToast({ show: true, type: 'error', message: error.message || 'Failed to send media message' })
    }
  }

  const activeMediaType = mediaTypes.find(t => t.id === activeTab)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl shadow-lg">
            <PhotoIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-wati-text tracking-tight">Media Messages</h1>
            <p className="text-wati-text-light">Send images, videos, documents, and audio files</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Send Media Form */}
        <div className="lg:col-span-2">
          <Card>
            <h3 className="text-lg font-bold text-wati-text mb-4">Send Media Message</h3>

            {/* Media Type Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-custom">
              {mediaTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => {
                    setActiveTab(type.id)
                    setUploadedFile(null)
                    setFilePreview(null)
                  }}
                  className={clsx(
                    "flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 whitespace-nowrap",
                    activeTab === type.id
                      ? "bg-gradient-to-r from-orange-500 to-orange-700 text-white shadow-lg shadow-orange-500/30"
                      : "text-wati-text-light hover:text-orange-600 hover:bg-orange-50 border border-transparent hover:border-orange-200"
                  )}
                >
                  <type.icon className="h-5 w-5" />
                  {type.name}
                </button>
              ))}
            </div>

            {/* Upload Area */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-wati-text mb-2">
                Upload {activeMediaType.name}
              </label>

              {!uploadedFile ? (
                <label className="block cursor-pointer">
                  <div className="border-2 border-dashed border-wati-border/50 rounded-xl p-8 text-center hover:border-orange-500 hover:bg-orange-50/50 transition-all duration-200">
                    <CloudArrowUpIcon className="h-12 w-12 text-wati-text-light mx-auto mb-3" />
                    <p className="text-sm font-medium text-wati-text mb-1">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-wati-text-light">
                      {activeMediaType.formats} (Max {activeMediaType.maxSize})
                    </p>
                  </div>
                  <input
                    type="file"
                    accept={activeMediaType.accept}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="border border-wati-border/50 rounded-xl p-4">
                  <div className="flex items-start gap-4">
                    {/* Preview */}
                    {filePreview ? (
                      <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {activeTab === 'image' ? (
                          <img src={filePreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <video src={filePreview} className="w-full h-full object-cover" />
                        )}
                      </div>
                    ) : (
                      <div className="w-32 h-32 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <activeMediaType.icon className="h-12 w-12 text-gray-400" />
                      </div>
                    )}

                    {/* File Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-wati-text truncate">{uploadedFile.name}</h4>
                      <p className="text-sm text-wati-text-light mt-1">
                        {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <button
                        onClick={() => {
                          setUploadedFile(null)
                          setFilePreview(null)
                        }}
                        className="text-sm text-red-600 hover:text-red-700 font-semibold mt-2"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* OR */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 border-t border-wati-border/50" />
              <span className="text-sm text-wati-text-light font-semibold">OR</span>
              <div className="flex-1 border-t border-wati-border/50" />
            </div>

            {/* Media URL */}
            <div className="mb-6">
              <Input
                label="Media URL"
                value={formData.mediaUrl}
                onChange={(e) => setFormData({ ...formData, mediaUrl: e.target.value })}
                placeholder="https://example.com/media.jpg"
                helpText="Provide a publicly accessible URL to the media file"
              />
            </div>

            {/* Recipients */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-wati-text mb-2">
                Recipients <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.recipients}
                onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                rows={3}
                placeholder="+919876543210&#10;+918765432109&#10;+917654321098"
                className="block w-full rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 px-3 py-2 text-sm"
              />
              <p className="text-xs text-wati-text-light mt-1">
                Enter one phone number per line (include country code)
              </p>
            </div>

            {/* Caption */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-wati-text mb-2">
                Caption (Optional)
              </label>
              <textarea
                value={formData.caption}
                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                rows={3}
                placeholder="Add a caption to your media message..."
                maxLength={1024}
                className="block w-full rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 px-3 py-2 text-sm"
              />
              <p className="text-xs text-wati-text-light mt-1">
                {formData.caption.length}/1024 characters
              </p>
            </div>

            {/* Send Button */}
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setUploadedFile(null)
                  setFilePreview(null)
                  setFormData({ recipients: '', caption: '', mediaUrl: '' })
                }}
              >
                Reset
              </Button>
              <Button
                variant="primary"
                icon={<PaperAirplaneIcon className="h-5 w-5" />}
                onClick={handleSend}
              >
                Send Media
              </Button>
            </div>
          </Card>
        </div>

        {/* Info & Recent Messages */}
        <div className="space-y-6">
          {/* Media Guidelines */}
          <Card>
            <h3 className="text-lg font-bold text-wati-text mb-4">Media Guidelines</h3>
            <div className="space-y-3">
              {mediaTypes.map((type) => (
                <div key={type.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <type.icon className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-sm text-wati-text">{type.name}</h4>
                    <p className="text-xs text-wati-text-light mt-1">
                      {type.formats} • Max {type.maxSize}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-800">
                💡 <strong>Tip:</strong> Compress large files before sending to reduce delivery time and costs.
              </p>
            </div>
          </Card>

          {/* Recent Sent */}
          <Card>
            <h3 className="text-lg font-bold text-wati-text mb-4">Recently Sent</h3>
            <div className="space-y-3">
              {sentMessages.map((msg) => (
                <div key={msg.id} className="p-3 border border-wati-border/50 rounded-lg hover:bg-wati-green/5 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    {msg.type === 'image' && <PhotoIcon className="h-4 w-4 text-blue-500" />}
                    {msg.type === 'video' && <VideoCameraIcon className="h-4 w-4 text-purple-500" />}
                    {msg.type === 'document' && <DocumentIcon className="h-4 w-4 text-orange-500" />}
                    {msg.type === 'audio' && <MusicalNoteIcon className="h-4 w-4 text-green-500" />}
                    <span className="text-xs font-semibold text-wati-text uppercase">{msg.type}</span>
                  </div>
                  <p className="text-sm text-wati-text truncate mb-1">{msg.recipient}</p>
                  <p className="text-xs text-wati-text-light truncate mb-2">{msg.caption || msg.fileName}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-wati-text-light">{msg.sentAt}</span>
                    <span className={clsx(
                      "text-xs px-2 py-0.5 rounded-full font-semibold",
                      msg.status === 'delivered' ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"
                    )}>
                      {msg.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default MediaMessages
