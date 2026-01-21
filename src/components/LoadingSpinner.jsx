const LoadingSpinner = ({ message = 'Loading...', size = 'md' }) => {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-16 w-16',
    lg: 'h-24 w-24'
  }

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`${sizes[size]} border-4 border-wati-green border-t-transparent rounded-full animate-spin`} />
      {message && (
        <p className="mt-4 text-gray-600 text-center animate-pulse">{message}</p>
      )}
    </div>
  )
}

export default LoadingSpinner
