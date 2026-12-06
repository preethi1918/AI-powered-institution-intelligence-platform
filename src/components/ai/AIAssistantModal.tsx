import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { askInstitutionalAI } from '../../services/aiService';
import { ChatMessage } from '../../types';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  RefreshCw,
  Award,
  FileCheck2,
  ShieldAlert,
  Brain
} from 'lucide-react';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose }) => {
  const { institution, activities, evidence, criteriaMetrics, complianceItems, departments, currentUser } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: `Hello! I am your AI Institutional Intelligence Assistant for Nova Institute of Technology. How can I assist with your NAAC, NBA, NIRF accreditation, evidence verification, or compliance reporting today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  if (!isOpen) return null;

  const handleSend = async (customPrompt?: string) => {
    const promptToUse = customPrompt || input;
    if (!promptToUse.trim() || isThinking) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: promptToUse,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setIsThinking(true);

    try {
      const responseText = await askInstitutionalAI({
        prompt: promptToUse,
        currentUser,
        contextData: {
          readinessScore: institution.readinessScore,
          activitiesCount: activities.length,
          pendingEvidenceCount: evidence.filter((e) => e.verificationStatus === 'Pending').length,
          criteriaMetrics,
          complianceItems,
          departmentsCount: departments.length
        }
      });

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: 'An error occurred while communicating with the AI server. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const quickPrompts = [
    {
      label: 'NAAC Readiness Audit',
      prompt: 'Provide an executive summary of our NAAC readiness score, criterion deficits, and recommended IQAC action plan.'
    },
    {
      label: 'Pending Evidence Review',
      prompt: 'Summarize all unverified evidence documents and identify critical document gaps in research or extension activities.'
    },
    {
      label: 'Compliance Deadlines',
      prompt: 'What compliance deadlines are approaching risk status for NAAC AQAR, AICTE, and UGC?'
    },
    {
      label: 'Department Benchmark',
      prompt: 'Compare departmental performance scores and highlight which departments require immediate data drive support.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-2xl h-[85vh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-gradient-to-r from-sky-600 to-indigo-600 rounded-xl text-white shadow-xs">
              <Brain className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                AI Institutional Intelligence Assistant
                <span className="text-[10px] font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                  Gemini 2.5
                </span>
              </h2>
              <p className="text-[11px] text-slate-500">Contextual intelligence for NAAC, NBA, NIRF, & IQAC Governance</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[11px] font-semibold text-slate-600 whitespace-nowrap shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-sky-600" /> Suggested:
          </span>
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qp.prompt)}
              className="text-[11px] font-medium text-slate-700 hover:text-sky-700 bg-white hover:bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 transition-all whitespace-nowrap shrink-0 shadow-xs"
            >
              {qp.label}
            </button>
          ))}
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-indigo-600" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 space-y-1 ${
                  msg.sender === 'user'
                    ? 'bg-sky-600 text-white rounded-br-none shadow-xs'
                    : 'bg-slate-100 border border-slate-200 text-slate-900 rounded-bl-none shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap leading-relaxed font-normal">
                  {msg.text}
                </div>
                <div
                  className={`text-[10px] text-right ${
                    msg.sender === 'user' ? 'text-sky-100' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-sky-600" />
                </div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                <RefreshCw className="w-4 h-4 text-indigo-600 animate-spin" />
              </div>
              <div className="bg-slate-100 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-600 flex items-center gap-2">
                <span>Analyzing institutional dataset & computing response...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-slate-50 border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask AI about NAAC readiness, evidence gaps, NIRF rankings..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isThinking}
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className="p-2.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white rounded-xl transition-all shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
