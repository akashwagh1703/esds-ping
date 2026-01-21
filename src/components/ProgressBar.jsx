const ProgressBar = ({ value, max = 100, color = 'green', showLabel = true, size = 'md' }) => {
  const percentage = Math.min(Math.round((value / max) * 100), 100)
  
  const colors = {
    green: 'bg-esds-green',
    blue: 'bg-esds-blue',
    purple: 'bg-esds-blue',
    red: 'bg-esds-error',
    yellow: 'bg-yellow-500',
    indigo: 'bg-esds-blue'
  }

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  }

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-wati-text">{percentage}%</span>
        </div>
      )}
      <div className={`w-full bg-esds-cloud-light rounded-full overflow-hidden ${sizes[size]}`}>
        <div
          className={`${colors[color]} ${sizes[size]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
