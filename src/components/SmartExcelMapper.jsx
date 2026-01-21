import { useState, useEffect } from 'react'
import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import Button from './Button'
import Select from './Select'
import aiService from '../services/aiService'

const SmartExcelMapper = ({ headers, previewData, onMappingComplete, onCancel }) => {
  const [mapping, setMapping] = useState({})
  const [aiSuggestions, setAiSuggestions] = useState(null)
  const [loading, setLoading] = useState(true)

  const fieldOptions = [
    { value: 'name', label: 'Name' },
    { value: 'phone', label: 'Phone Number' },
    { value: 'email', label: 'Email' },
    { value: 'tags', label: 'Tags' },
    { value: 'custom', label: 'Custom Field' },
    { value: 'ignore', label: 'Ignore' }
  ]

  useEffect(() => {
    const getSuggestions = async () => {
      setLoading(true)
      try {
        const result = await aiService.mapExcelColumns(headers)
        setAiSuggestions(result)
        setMapping(result.mapping || {})
      } catch (error) {
        console.error('Column mapping failed:', error)
        // Fallback to basic mapping
        const basicMapping = {}
        headers.forEach(h => basicMapping[h] = 'custom')
        setMapping(basicMapping)
      } finally {
        setLoading(false)
      }
    }

    if (headers.length > 0) {
      getSuggestions()
    }
  }, [headers])

  const handleMappingChange = (header, field) => {
    setMapping({ ...mapping, [header]: field })
  }

  const handleApply = () => {
    if (onMappingComplete) {
      onMappingComplete(mapping)
    }
  }

  const isValidMapping = () => {
    const values = Object.values(mapping)
    return values.includes('phone') // At least phone is required
  }

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-sm text-gray-600">AI is analyzing your columns...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* AI Confidence */}
      {aiSuggestions && (
        <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircleIcon className="h-5 w-5 text-green-600" />
          <div>
            <p className="text-sm font-medium text-green-900">
              AI Mapping Confidence: {Math.round((aiSuggestions.confidence || 0) * 100)}%
            </p>
            <p className="text-xs text-green-700">Review and adjust mappings below</p>
          </div>
        </div>
      )}

      {/* Column Mapping */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-900">Map Your Columns</h4>
        
        {headers.map((header, idx) => (
          <div key={idx} className="grid grid-cols-3 gap-4 items-center p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900">{header}</p>
              {previewData[0] && (
                <p className="text-xs text-gray-500 truncate">
                  e.g., {previewData[0][header]}
                </p>
              )}
            </div>
            
            <div className="col-span-2">
              <Select
                value={mapping[header] || 'custom'}
                onChange={(e) => handleMappingChange(header, e.target.value)}
                options={fieldOptions}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Validation Warning */}
      {!isValidMapping() && (
        <div className="flex items-start gap-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-900">Required Field Missing</p>
            <p className="text-xs text-yellow-700">At least one column must be mapped to "Phone Number"</p>
          </div>
        </div>
      )}

      {/* Preview */}
      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-gray-900">Preview (First 3 rows)</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-gray-50">
              <tr>
                {headers.map((header, idx) => (
                  <th key={idx} className="px-3 py-2 text-left font-medium text-gray-700">
                    {header}
                    <div className="text-xs font-normal text-primary-600">
                      → {mapping[header] || 'custom'}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {previewData.slice(0, 3).map((row, idx) => (
                <tr key={idx}>
                  {headers.map((header, hidx) => (
                    <td key={hidx} className="px-3 py-2 text-gray-900">
                      {row[header]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button variant="outline" onClick={onCancel} fullWidth>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleApply}
          disabled={!isValidMapping()}
          fullWidth
        >
          Apply Mapping & Import
        </Button>
      </div>
    </div>
  )
}

export default SmartExcelMapper
