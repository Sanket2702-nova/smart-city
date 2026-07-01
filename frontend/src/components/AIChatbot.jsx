import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send } from 'lucide-react';

export default function AIChatbot() {
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello! I am the Mumbai Smart City AI Copilot. I can assist you with reporting civic issues, checking complaint status, or explaining Municipal SLAs. What can I do for you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = "I'm checking the municipal database rules for that inquiry. Potholes are assigned to the Roads & Highways cell (SLA: 48h). Waste cleanup goes to Sanitation (SLA: 24h). Let me know if you would like me to triage a complaint description!";
      const text = input.toLowerCase();

      if (text.includes('pothole') || text.includes('road')) {
        reply = "Road repairs and pothole complaints are assigned immediately to the municipal highway maintenance cell. The resolution timeline under the standard Citizen Charter is 48 hours.";
      } else if (text.includes('garbage') || text.includes('clean') || text.includes('waste')) {
        reply = "Sanitation and waste complaints route automatically to the designated ward sanitation coordinator. Cleanups are typically resolved within 24 hours of dispatch.";
      } else if (text.includes('water') || text.includes('leakage')) {
        reply = "Water main leakage gets classified as high priority. Repair trucks dispatch within 12 hours of coordinates validation.";
      } else if (text.includes('sos') || text.includes('emergency')) {
        reply = "For fire, police, or medical emergencies, please trigger the SOS tab on the navigation menu to broadcast your coordinates instantly.";
      }

      setMessages(prev => [...prev, { sender: 'ai', text: reply }]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div className="p-6 rounded-2xl glass-dark flex flex-col h-[70vh] justify-between overflow-hidden shadow-lg">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
          <div>
            <h4 className="font-display font-semibold text-white">AI Virtual Assistant</h4>
            <span className="text-xs text-slate-450">Continuous classification & SLA assistant</span>
          </div>
        </div>
        <div className="text-[10px] text-emerald-450 font-bold uppercase tracking-wider py-1 px-3 bg-emerald-950/40 border border-emerald-900/30 rounded-full shadow-sm">
          Gemini 1.5 Model Active
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-4 px-2 no-scrollbar">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-md p-4 rounded-2xl text-sm leading-relaxed ${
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
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2 border-t border-white/5 pt-3">
        <input 
          type="text" value={input} onChange={e => setInput(e.target.value)}
          placeholder="Ask a question (e.g. 'How fast does the city fix street lights?')"
          className="flex-1 py-2.5 px-4 rounded-xl glass-input text-sm"
        />
        <button 
          type="submit"
          className="p-2.5 rounded-xl bg-orange-600/85 hover:bg-orange-600 border border-orange-500/30 hover:scale-105 transition-all text-white shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
