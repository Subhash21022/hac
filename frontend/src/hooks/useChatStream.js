import { useState, useRef } from 'react';

export function useChatStream(onSSEEvent) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const abortControllerRef = useRef(null);

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    // Add user message to state
    const userMsg = { role: 'user', content: text };
    const currentHistory = [...messages, userMsg];
    setMessages(currentHistory);
    setIsTyping(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          // Exclude assistant responses that are just empty or status for now
          // Actually, we should send the raw string content history to Claude,
          // but we might need to be careful with tool use histories.
          // For simplicity in this demo frontend state:
          history: messages.map(m => ({ role: m.role, content: m.content }))
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.body) throw new Error("ReadableStream not yet supported in this browser.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      
      // We'll build up the assistant's response
      let assistantMsg = { role: 'assistant', content: '' };
      setMessages(prev => [...prev, assistantMsg]);

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        
        // Parse SSE
        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep the last incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr === '[DONE]') {
              setIsTyping(false);
              continue;
            }
            if (!dataStr) continue;

            try {
              const event = JSON.parse(dataStr);
              if (event.type === 'text') {
                assistantMsg.content += event.content;
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[newMsgs.length - 1] = { ...assistantMsg };
                  return newMsgs;
                });
              } else if (event.type === 'error') {
                console.error("Agent Error:", event.content);
                setIsTyping(false);
              } else {
                // Pass DB events up to update ideas
                onSSEEvent(event);
              }
            } catch (err) {
              console.error("Failed to parse SSE JSON", err, dataStr);
            }
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error("Fetch error:", err);
      }
    } finally {
      setIsTyping(false);
    }
  };

  return { messages, sendMessage, isTyping };
}
