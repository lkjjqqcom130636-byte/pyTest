import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Sparkles, Loader2, X } from 'lucide-react';
import { ChatMessage } from '../types';
import { chatWithAI } from '../services/geminiService';

interface AIAssistantProps {
  onClose: () => void;
  initialPrompt?: string;
  onApplyCode: (code: string) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onClose, initialPrompt, onApplyCode }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', content: 'Hello! I am your Python coding assistant. How can I help you today?', timestamp: Date.now() }
  ]);
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (initialPrompt) {
        handleSend(initialPrompt);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: textToSend,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    // Prepare history for API
    const history = messages.map(m => ({ role: m.role, content: m.content }));
    
    const response = await chatWithAI(history, textToSend);

    const modelMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'model',
      content: response,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, modelMsg]);
    setIsThinking(false);
  };

  const extractCodeBlock = (text: string): string | null => {
    const match = text.match(/```python([\s\S]*?)```/);
    return match ? match[1].trim() : null;
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2 text-blue-400">
          <Sparkles size={18} />
          <span className="font-semibold text-sm">Gemini Assistant</span>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg p-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-200 border border-slate-700'
              }`}
            >
              <div className="whitespace-pre-wrap mb-2">{msg.content}</div>
              {msg.role === 'model' && extractCodeBlock(msg.content) && (
                <button
                    onClick={() => onApplyCode(extractCodeBlock(msg.content)!)}
                    className="mt-2 w-full py-1.5 px-3 bg-slate-950 hover:bg-slate-900 text-xs text-blue-400 font-mono border border-slate-700 rounded flex items-center justify-center gap-2 transition-colors"
                >
                    <span>Insert Code</span>
                </button>
              )}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-lg p-3 flex items-center gap-2 text-slate-400 text-sm">
              <Loader2 size={14} className="animate-spin" />
              <span>Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask Gemini..."
            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg pl-4 pr-10 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder:text-slate-600"
          />
          <button
            onClick={() => handleSend()}
            disabled={isThinking || !input.trim()}
            className="absolute right-2 top-2 p-1.5 text-blue-500 hover:text-blue-400 disabled:opacity-50 rounded-md transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
