import Avatar from '../common/Avatar'
import { fromNow } from '../../utils/formatters'

export default function MessageBubble({ message, isMe }) {
  return (
    <div className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
      <Avatar name={message.sender_name} size="sm" />
      <div className={`max-w-[70%] flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}>
        {!isMe && (
          <span className="text-xs text-gray-500 px-1">{message.sender_name}</span>
        )}
        <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isMe
            ? 'bg-indigo-600 text-white rounded-tr-sm'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-sm'
        }`}>
          {message.content}
          {message.attachment_url && (
            <a
              href={message.attachment_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-1 text-xs underline opacity-80"
            >
              {message.attachment_name || 'Attachment'}
            </a>
          )}
        </div>
        <span className="text-[11px] text-gray-400 px-1">{fromNow(message.created_at)}</span>
      </div>
    </div>
  )
}
