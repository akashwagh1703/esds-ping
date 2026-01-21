import { useState, useCallback } from 'react'
import Button from './Button'
import { XMarkIcon, ArrowUpTrayIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { contactsAPI } from '../services/api'

const ContactImporter = ({ onClose, onSuccess }) => {
  const [step, setStep] = useState(1) // 1: Upload, 2: Map, 3: Preview, 4: Import
  const [file, setFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [parsedData, setParsedData] = useState([])
  const [headers, setHeaders] = useState([])
  const [mapping, setMapping] = useState({})
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState(null)

  const fieldOptions = [
    { value: 'name', label: 'Name *', required: true },
    { value: 'phone', label: 'Phone *', required: true },
    { value: 'email', label: 'Email', required: false },
    { value: 'company', label: 'Company', required: false },
    { value: 'designation', label: 'Designation', required: false },
    { value: 'skip', label: '-- Skip Column --', required: false }
  ]

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [])

  const handleDownloadSample = () => {
    const sampleData = [
      ['Name', 'Phone', 'Email'],
      ['John Doe', '+1234567890', 'john@example.com'],
      ['Jane Smith', '+0987654321', 'jane@example.com']
    ]
    const csv = sampleData.map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'contacts-sample.csv'
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file) => {
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    if (!validTypes.includes(file.type) && !file.name.endsWith('.csv')) {
      alert('Please upload a CSV or Excel file')
      return
    }

    setFile(file)
    parseFile(file)
  }

  const parseFile = (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target.result
      const lines = text.split('\n').filter(line => line.trim())
      
      if (lines.length === 0) {
        alert('File is empty')
        return
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
      const data = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim().replace(/"/g, ''))
        return headers.reduce((obj, header, index) => {
          obj[header] = values[index] || ''
          return obj
        }, {})
      })

      setHeaders(headers)
      setParsedData(data)
      
      // Auto-map columns
      const autoMapping = {}
      headers.forEach(header => {
        const lowerHeader = header.toLowerCase()
        if (lowerHeader.includes('name')) autoMapping[header] = 'name'
        else if (lowerHeader.includes('phone') || lowerHeader.includes('mobile')) autoMapping[header] = 'phone'
        else if (lowerHeader.includes('email')) autoMapping[header] = 'email'
        else if (lowerHeader.includes('company')) autoMapping[header] = 'company'
        else if (lowerHeader.includes('designation') || lowerHeader.includes('title')) autoMapping[header] = 'designation'
        else autoMapping[header] = 'skip'
      })
      setMapping(autoMapping)
      setStep(2)
    }
    reader.readAsText(file)
  }

  const handleImport = async () => {
    // Validate mapping
    const hasName = Object.values(mapping).includes('name')
    const hasPhone = Object.values(mapping).includes('phone')
    
    if (!hasName || !hasPhone) {
      alert('Please map both Name and Phone columns')
      return
    }

    setImporting(true)
    try {
      const contacts = parsedData.map(row => {
        const contact = { tags: ['imported'], customFields: {} }
        Object.keys(mapping).forEach(header => {
          const field = mapping[header]
          if (field !== 'skip') {
            contact[field] = row[header]
          }
        })
        return contact
      })

      const results = await Promise.allSettled(
        contacts.map(contact => contactsAPI.create(contact))
      )

      const successful = results.filter(r => r.status === 'fulfilled').length
      const failed = results.filter(r => r.status === 'rejected').length

      setImportResult({ successful, failed, total: contacts.length })
      setStep(4)
    } catch (error) {
      alert('Import failed: ' + error.message)
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-wati-green to-wati-green-dark p-6 text-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Import Contacts</h2>
              <p className="text-white/90 text-sm">Upload CSV or Excel file to import contacts</p>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Progress */}
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            {['Upload', 'Map Fields', 'Preview', 'Complete'].map((label, idx) => (
              <div key={idx} className="flex items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  step > idx + 1 ? 'bg-green-500 text-white' :
                  step === idx + 1 ? 'bg-wati-green text-white' :
                  'bg-gray-200 text-gray-500'
                }`}>
                  {step > idx + 1 ? '✓' : idx + 1}
                </div>
                <span className={`ml-2 text-sm ${step >= idx + 1 ? 'text-gray-900' : 'text-gray-400'}`}>
                  {label}
                </span>
                {idx < 3 && <div className={`h-1 flex-1 mx-2 ${step > idx + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                dragActive ? 'border-wati-green bg-green-50' : 'border-gray-300'
              }`}
            >
              <ArrowUpTrayIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Drag & drop your file here
              </h3>
              <p className="text-gray-600 mb-4">or</p>
              <label className="cursor-pointer">
                <span className="px-6 py-3 bg-wati-green text-white rounded-lg hover:bg-wati-green-dark transition-colors inline-block">
                  Browse Files
                </span>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </label>
              <p className="text-sm text-gray-500 mt-4">
                Supported formats: CSV, Excel (.xlsx, .xls)
              </p>
              <button
                onClick={handleDownloadSample}
                className="mt-4 text-sm text-wati-green hover:underline"
              >
                📥 Download Sample CSV
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Found {parsedData.length} contacts</strong> in your file. Map the columns below:
                </p>
              </div>
              
              {headers.map((header, idx) => (
                <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{header}</p>
                    <p className="text-sm text-gray-500">
                      Sample: {parsedData[0]?.[header] || 'N/A'}
                    </p>
                  </div>
                  <div className="w-48">
                    <select
                      value={mapping[header] || 'skip'}
                      onChange={(e) => setMapping({ ...mapping, [header]: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wati-green"
                    >
                      {fieldOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-900">
                  Review the first 5 contacts before importing all {parsedData.length} contacts
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {Object.values(mapping).filter(v => v !== 'skip').map((field, idx) => (
                        <th key={idx} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          {field}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {parsedData.slice(0, 5).map((row, idx) => (
                      <tr key={idx}>
                        {Object.keys(mapping).filter(h => mapping[h] !== 'skip').map((header, i) => (
                          <td key={i} className="px-4 py-3 text-sm text-gray-900">
                            {row[header]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {step === 4 && importResult && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircleIcon className="h-12 w-12 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Import Complete!</h3>
              <div className="space-y-2 mb-6">
                <p className="text-lg text-gray-600">
                  ✓ {importResult.successful} contacts imported successfully
                </p>
                {importResult.failed > 0 && (
                  <p className="text-sm text-red-600">
                    ✗ {importResult.failed} contacts failed to import
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t rounded-b-2xl flex justify-between">
          <Button variant="ghost" onClick={onClose}>
            {step === 4 ? 'Close' : 'Cancel'}
          </Button>
          <div className="flex gap-3">
            {step > 1 && step < 4 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {step === 2 && (
              <Button variant="primary" onClick={() => setStep(3)}>
                Continue
              </Button>
            )}
            {step === 3 && (
              <Button variant="primary" onClick={handleImport} loading={importing}>
                Import {parsedData.length} Contacts
              </Button>
            )}
            {step === 4 && (
              <Button variant="primary" onClick={() => { onSuccess(); onClose(); }}>
                Done
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactImporter
