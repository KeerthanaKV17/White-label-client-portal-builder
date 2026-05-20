import { useState, useRef, useEffect } from 'react'
import { Send, Loader2 } from 'lucide-react'
import MessageBubble from './MessageBubble'

export default function ChatWindow({ messages = [], currentUserId, onSend, isSending }) {
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!text.trim() || isSending) return
    onSend(text)
    setText('')
  }

  return (
    <div className="card flex flex-col h-[500px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-gray-400 text-center mt-8">No messages yet. Say hello!</p>
        )}
        {messages.map(m => (
          <MessageBubble key={m.id} message={m} isMe={m.sender_id === currentUserId} />
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-gray-100 dark:border-gray-800 p-3 flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          className="input-base flex-1"
          placeholder="Type a message… (Enter to send)"
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || isSending}
          className="btn-primary px-3"
        >
          {isSending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        </button>
      </div>
    </div>
  )
}
