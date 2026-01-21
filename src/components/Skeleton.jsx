import clsx from 'clsx'

const Skeleton = ({ className = '', variant = 'rectangular', animation = true }) => {
  const baseStyles = 'bg-gray-200'
  const animationStyles = animation ? 'animate-pulse' : ''

  const variants = {
    rectangular: 'rounded',
    circular: 'rounded-full',
    text: 'rounded h-4'
  }

  return (
    <div
      className={clsx(
        baseStyles,
        animationStyles,
        variants[variant],
        className
      )}
    />
  )
}

export const TableSkeleton = ({ rows = 5, columns = 5 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-8 flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}

export const CardSkeleton = () => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  )
}

export default Skeleton
