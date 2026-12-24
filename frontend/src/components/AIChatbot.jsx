import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { apiRequest } from '../api';

export default function AIChatbot({ token, onUnauthorized }) {
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello! I am the Mumbai Smart City AI Copilot. I can assist you with reporting civic issues, checking complaint status, or explaining Municipal SLAs. What can I do for you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    const messageText = input.trim();
    if (!messageText || isTyping) return;

    setMessages((prev) => [...prev, { sender: 'user', text: messageText }]);
    setInput('');
    setIsTyping(true);

    try {
      const data = await apiRequest('/ai/chatbot', {
        method: 'POST',
        token,
        body: { message: messageText },
      });
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text:
            data.reply ||
            'I received your message, but could not generate a response right now. Please try again.',
        },
      ]);
    } catch (err) {
      if (err.status === 401 && onUnauthorized) {
        onUnauthorized();
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `Sorry, I couldn't reach the assistant service right now (${err.message}). Please try again in a moment.`,
        },
      ]);
    } finally {
      setIsTyping(false);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  return (
    <div className="p-6 rounded-2xl glass-dark flex flex-col flex-1 min-h-0 justify-between overflow-hidden shadow-lg">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
          <div>
            <h4 className="font-display font-semibold text-white">AI Virtual Assistant</h4>
            <span className="text-xs text-slate-450">Continuous classification & SLA assistant</span>
          </div>
        </div>
        <div className="text-[10px] text-emerald-450 font-bold uppercase tracking-wider py-1 px-3 bg-emerald-950/40 border border-emerald-900/30 rounded-full shadow-sm">
          AI Copilot Online
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto py-4 space-y-4 px-2 no-scrollbar">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-md p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
              m.sender === 'user' 
                ? 'bg-orange-600/80 backdrop-blur-sm text-white rounded-br-none border border-orange-500/20 shadow-md shadow-orange-600/10' 
                : 'bg-white/[0.03] border border-white/5 text-slate-200 rounded-bl-none shadow-sm'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white/[0.03] border border-white/5 p-4 rounded-2xl text-xs text-slate-400 rounded-bl-none flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2 border-t border-white/5 pt-3">
        <input 
          ref={inputRef}
          type="text" value={input} onChange={e => setInput(e.target.value)}
          disabled={isTyping}
          placeholder="Ask a question (e.g. 'How fast does the city fix street lights?')"
          className="flex-1 py-2.5 px-4 rounded-xl glass-input text-sm disabled:opacity-60"
        />
        <button 
          type="submit"
          disabled={isTyping}
          className="p-2.5 rounded-xl bg-orange-600/85 hover:bg-orange-600 border border-orange-500/30 hover:scale-105 transition-all text-white shadow-md disabled:opacity-60 disabled:hover:scale-100"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
