import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, CheckCircle2, RotateCcw } from 'lucide-react';
import { apiRequest } from '../api';

const QUICK_TOPICS = ['Garbage', 'Pothole / Road', 'Water Leakage', 'Street Light'];

export default function AIChatbot({ token, onUnauthorized, onCreateComplaint }) {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am the Mumbai Smart City AI Copilot. Tell me the civic issue you want to report — I will collect the location, time, and details so you can submit it right here.',
    },
  ]);
  const [input, setInput] = useState('');
  const [draft, setDraft] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async (rawText) => {
    const messageText = rawText.trim();
    if (!messageText || isTyping) return;

    const updatedHistory = [...messages, { sender: 'user', text: messageText }];
    setMessages(updatedHistory);
    setInput('');
    setIsTyping(true);

    try {
      const data = await apiRequest('/ai/chatbot', {
        method: 'POST',
        token,
        body: {
          message: messageText,
          history: messages.slice(-8),
          draft: draft || {},
        },
      });
      if (data.draft) {
        setDraft(Object.keys(data.draft).length ? data.draft : null);
      }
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

  const handleSend = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setDraft(null);
    setMessages((prev) => [
      ...prev,
      {
        sender: 'ai',
        text: 'Cleared the previous draft. Which civic issue would you like to report next?',
      },
    ]);
    inputRef.current?.focus();
  };

  const handleSubmitDraft = async () => {
    if (!draft?.ready || !onCreateComplaint || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onCreateComplaint({
        title: draft.title || `${draft.category} issue near ${draft.location}`,
        description: `${draft.details} (Observed since: ${draft.time})`,
        category: draft.category || 'others',
        priority: draft.priority || 'medium',
        location: {
          address: draft.location,
          latitude: 19.076,
          longitude: 72.8777,
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Your complaint has been submitted! You can track its status anytime in the Complaints tab.',
        },
      ]);
      setDraft(null);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `Couldn't submit the complaint right now (${err.message}). Please try again from the Complaints tab.`,
        },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl glass-dark flex flex-col flex-1 min-h-0 justify-between overflow-hidden shadow-lg">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
          <div>
            <h4 className="font-display font-semibold text-white">AI Virtual Assistant</h4>
            <span className="text-xs text-slate-450">Guided intake & SLA assistant</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {draft && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white py-1 px-2.5 rounded-full bg-white/[0.05] border border-white/10 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              New Issue
            </button>
          )}
          <div className="text-[10px] text-emerald-450 font-bold uppercase tracking-wider py-1 px-3 bg-emerald-950/40 border border-emerald-900/30 rounded-full shadow-sm">
            AI Copilot Online
          </div>
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto py-4 space-y-4 px-2 no-scrollbar">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-lg p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                m.sender === 'user'
                  ? 'bg-orange-600/80 backdrop-blur-sm text-white rounded-br-none border border-orange-500/20 shadow-md shadow-orange-600/10'
                  : 'bg-white/[0.03] border border-white/5 text-slate-200 rounded-bl-none shadow-sm'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {messages.length === 1 && !draft && (
          <div className="flex flex-wrap gap-2 pt-1">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => sendMessage(topic)}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-orange-500/20 text-slate-200 hover:text-orange-300 border border-white/10 hover:border-orange-500/30 transition-all"
              >
                {topic}
              </button>
            ))}
          </div>
        )}

        {draft?.ready && (
          <div className="flex justify-start">
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-wrap items-center gap-3">
              <span className="text-xs text-emerald-200 font-medium">
                Ready to file this complaint with your details?
              </span>
              <button
                type="button"
                onClick={handleSubmitDraft}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all disabled:opacity-60"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </div>
          </div>
        )}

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
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isTyping}
          placeholder={
            draft?.step === 'location'
              ? 'Enter exact location or nearest landmark...'
              : draft?.step === 'time'
              ? 'Since when? (e.g., today 8 AM, 2 days ago)'
              : draft?.step === 'details'
              ? 'Describe severity or safety risk...'
              : "Describe an issue (e.g., 'garbage overflowing near Andheri station')"
          }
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
