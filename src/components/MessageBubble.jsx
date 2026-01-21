import { formatDistanceToNow } from '../utils/helpers'
import MessageStatusBadge from './MessageStatusBadge'

const MessageBubble = ({ message, isSent }) => {
  return (
    <div className={`flex ${isSent ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] ${isSent ? 'order-2' : 'order-1'}`}>
        <div
          className={`rounded-2xl px-4 py-2 ${
            isSent
              ? 'bg-blue-500 text-white rounded-br-none'
              : 'bg-gray-100 text-gray-900 rounded-bl-none'
          }`}
        >
          <p className="text-sm whitespace-pre-wrap break-words">{message.content || message.body}</p>
        </div>
        <div className={`flex items-center gap-2 mt-1 px-2 ${isSent ? 'justify-end' : 'justify-start'}`}>
          <span className="text-xs text-gray-500">
            {formatDistanceToNow(message.createdAt || message.timestamp)}
          </span>
          {isSent && message.status && (
            <MessageStatusBadge status={message.status} />
          )}
        </div>
      </div>
    </div>
  )
}

export default MessageBubble
