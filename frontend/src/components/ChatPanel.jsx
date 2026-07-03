import React, { useState, useRef, useEffect } from 'react';
import { useChatStream } from '../hooks/useChatStream';

export default function ChatPanel({ onSSEEvent }) {
  const { messages, sendMessage, isTyping } = useChatStream(onSSEEvent);
  const [input, setInput] = useState('');
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="chatpanel-container">
      <div className="chat-header" style={{ padding: '20px', borderBottom: '1px solid var(--card-border)' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>IdeaBox Agent</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Chat to capture and organize ideas</p>
      </div>
      
      <div className="chat-messages" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            background: msg.role === 'user' ? 'var(--accent)' : 'var(--card-bg)',
            padding: '12px 16px',
            borderRadius: '12px',
            maxWidth: '85%',
            lineHeight: '1.5',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            {msg.content}
          </div>
        ))}
        {isTyping && (
          <div style={{ alignSelf: 'flex-start', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.875rem' }}>
            Agent is thinking...
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '20px', borderTop: '1px solid var(--card-border)', display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask me to save an idea..."
          style={{
            flex: 1,
            background: 'rgba(0,0,0,0.2)',
            border: '1px solid var(--card-border)',
            color: 'white',
            padding: '12px',
            borderRadius: '8px',
            outline: 'none',
            fontFamily: 'inherit'
          }}
        />
        <button type="submit" disabled={isTyping} style={{
          background: 'var(--accent)',
          color: 'white',
          border: 'none',
          padding: '0 20px',
          borderRadius: '8px',
          cursor: isTyping ? 'not-allowed' : 'pointer',
          fontWeight: '600',
          transition: 'background 0.2s'
        }}>
          Send
        </button>
      </form>
    </div>
  );
}
