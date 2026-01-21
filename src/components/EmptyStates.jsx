import Button from './Button'
import { PlusIcon, SparklesIcon, ArrowDownTrayIcon, DocumentTextIcon } from '@heroicons/react/24/outline'

const EmptyState = ({ 
  icon, 
  title, 
  description, 
  actionLabel, 
  onAction, 
  secondaryActionLabel,
  onSecondaryAction,
  illustration = 'default'
}) => {
  const illustrations = {
    templates: <div className="text-8xl mb-4 animate-bounce">📝</div>,
    contacts: <div className="text-8xl mb-4 animate-bounce">👥</div>,
    campaigns: <div className="text-8xl mb-4 animate-bounce">📱</div>,
    messages: <div className="text-8xl mb-4 animate-bounce">💬</div>,
    groups: <div className="text-8xl mb-4 animate-bounce">👨‍👩‍👧‍👦</div>,
    approvals: <div className="text-8xl mb-4 animate-bounce">✅</div>,
    reports: <div className="text-8xl mb-4 animate-bounce">📊</div>,
    default: <div className="text-8xl mb-4 animate-bounce">📭</div>
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {icon || illustrations[illustration] || illustrations.default}
      <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">{title}</h3>
      <p className="text-gray-600 text-center max-w-md mb-8">{description}</p>
      <div className="flex flex-col sm:flex-row gap-3">
        {onAction && actionLabel && (
          <Button variant="primary" onClick={onAction} icon={<PlusIcon className="h-5 w-5" />}>
            {actionLabel}
          </Button>
        )}
        {onSecondaryAction && secondaryActionLabel && (
          <Button variant="outline" onClick={onSecondaryAction}>{secondaryActionLabel}</Button>
        )}
      </div>
    </div>
  )
}

export const EmptyTemplates = ({ onCreate, onBrowseLibrary, onAIGenerate }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4">
    <div className="text-8xl mb-4">📝</div>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">No templates yet</h3>
    <p className="text-gray-600 text-center max-w-md mb-8">
      Templates are pre-approved messages you can send to customers. Create your first one!
    </p>
    <div className="flex flex-col sm:flex-row gap-3">
      {onAIGenerate && (
        <Button variant="primary" onClick={onAIGenerate} icon={<SparklesIcon className="h-5 w-5" />}>
          AI Generate
        </Button>
      )}
      {onBrowseLibrary && (
        <Button variant="outline" onClick={onBrowseLibrary} icon={<DocumentTextIcon className="h-5 w-5" />}>
          Browse Library
        </Button>
      )}
      {onCreate && (
        <Button variant="outline" onClick={onCreate} icon={<PlusIcon className="h-5 w-5" />}>
          Create Template
        </Button>
      )}
    </div>
    <div className="mt-8 p-4 bg-blue-50 rounded-lg max-w-md">
      <p className="text-sm text-blue-800 text-center">
        💡 <strong>Tip:</strong> Use AI to generate compliant templates in seconds!
      </p>
    </div>
  </div>
)

export const EmptyContacts = ({ onAdd, onImport }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4">
    <div className="text-8xl mb-4">👥</div>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">No contacts yet</h3>
    <p className="text-gray-600 text-center max-w-md mb-8">
      Add contacts to start sending WhatsApp messages. Import from Excel or add manually.
    </p>
    <div className="flex flex-col sm:flex-row gap-3">
      {onImport && (
        <Button variant="primary" onClick={onImport} icon={<ArrowDownTrayIcon className="h-5 w-5" />}>
          Import from Excel
        </Button>
      )}
      {onAdd && (
        <Button variant="outline" onClick={onAdd} icon={<PlusIcon className="h-5 w-5" />}>
          Add Manually
        </Button>
      )}
    </div>
  </div>
)

export const EmptyCampaigns = ({ onCreate }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4">
    <div className="text-8xl mb-4">📱</div>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">No campaigns yet</h3>
    <p className="text-gray-600 text-center max-w-md mb-8">
      Create your first campaign to send bulk WhatsApp messages!
    </p>
    {onCreate && (
      <Button variant="primary" onClick={onCreate} icon={<PlusIcon className="h-5 w-5" />}>
        Create Campaign
      </Button>
    )}
  </div>
)

export default EmptyState
