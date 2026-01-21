import { CheckIcon } from '@heroicons/react/24/solid'
import clsx from 'clsx'

const Stepper = ({ steps, currentStep }) => {
  return (
    <nav aria-label="Progress">
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep
          const isUpcoming = stepNumber > currentStep

          return (
            <li
              key={step.id}
              className={clsx(
                'relative',
                index !== steps.length - 1 && 'pr-8 sm:pr-20 flex-1'
              )}
            >
              {index !== steps.length - 1 && (
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div
                    className={clsx(
                      'h-0.5 w-full',
                      isCompleted ? 'bg-primary-600' : 'bg-gray-200'
                    )}
                  />
                </div>
              )}

              <div className="relative flex items-center group">
                <span
                  className={clsx(
                    'h-9 flex items-center',
                    isCurrent && 'font-semibold'
                  )}
                >
                  <span
                    className={clsx(
                      'relative z-10 w-8 h-8 flex items-center justify-center rounded-full text-sm font-semibold transition-colors',
                      isCompleted && 'bg-primary-600 text-white',
                      isCurrent && 'border-2 border-primary-600 bg-white text-primary-600',
                      isUpcoming && 'border-2 border-gray-300 bg-white text-gray-500'
                    )}
                  >
                    {isCompleted ? (
                      <CheckIcon className="w-5 h-5" />
                    ) : (
                      stepNumber
                    )}
                  </span>
                  <span
                    className={clsx(
                      'ml-3 text-sm font-medium hidden sm:block',
                      isCurrent && 'text-primary-600',
                      isCompleted && 'text-gray-900',
                      isUpcoming && 'text-gray-500'
                    )}
                  >
                    {step.name}
                  </span>
                </span>
              </div>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default Stepper
