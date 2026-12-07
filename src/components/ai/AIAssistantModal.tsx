import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { askInstitutionalAI, buildAuthorizedAIContext } from '../../services/aiService';
import { ChatMessage } from '../../types';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  RefreshCw,
  Brain,
  ShieldCheck,
} from 'lucide-react';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose }) => {
  const {
    institution,
    students,
    faculty,
    departments,
    activities,
    evidence,
    verificationRequests,
    criteriaMetrics,
    complianceItems,
    currentUser,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: `Hello ${currentUser?.name.split(' ')[0] || ''}! I am the AI Institutional Intelligence Assistant for ${institution.name}. Ask natural language questions about student participation, department comparisons, accreditation readiness, or actionable recommendations.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [activeScopeLabel, setActiveScopeLabel] = useState<string>(
    currentUser?.role === 'hod' || currentUser?.role === 'faculty'
      ? `Department-Scoped (${currentUser.departmentName || 'Assigned Dept'})`
      : 'Institutional Authorized Aggregate (PII Redacted)'
  );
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
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setIsThinking(true);

    try {
      const authorizedContext = buildAuthorizedAIContext({
        currentUser,
        institutionName: institution.name,
        academicYear: institution.academicYear,
        students,
        faculty,
        departments,
        activities,
        evidence,
        verificationRequests,
        criteriaMetrics,
        complianceItems,
      });

      const result = await askInstitutionalAI({
        prompt: promptToUse,
        currentUser,
        contextData: authorizedContext,
      });

      setActiveScopeLabel(result.scopeLabel);

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: result.text,
        timestamp: `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ${
          result.source === 'gemini' ? 'Gemini' : 'Live Engine'
        }`,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: 'An error occurred while communicating with the AI server. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const quickPrompts = [
    {
      label: 'Student Participation Analysis',
      prompt:
        'Analyze student participation across certifications, internships, hackathons, and co-curricular activities.',
    },
    {
      label: 'Department Comparison',
      prompt:
        'Compare departmental performance scores, activity counts, and evidence verification rates.',
    },
    {
      label: 'Institutional Summary',
      prompt:
        'Provide an executive institutional summary with key metrics and actionable recommendations.',
    },
    {
      label: 'Accreditation Insights',
      prompt:
        'Summarize our NAAC, NBA, and NIRF readiness gaps and recommend priority IQAC actions.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-2xl h-[86vh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-2 bg-gradient-to-r from-sky-600 to-indigo-600 rounded-xl text-white shadow-xs shrink-0">
              <Brain className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 flex flex-wrap items-center gap-2">
                AI Institutional Assistant
                <span className="text-[10px] font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                  Gemini Powered
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                {activeScopeLabel}
              </p>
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
        <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] font-semibold text-slate-600 whitespace-nowrap shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-sky-600" /> Prompts:
          </span>
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qp.prompt)}
              className="text-[11px] font-medium text-slate-700 hover:text-blue-700 bg-white hover:bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 transition-all whitespace-nowrap shrink-0 shadow-xs"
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
                    ? 'bg-blue-700 text-white rounded-br-none shadow-xs'
                    : 'bg-slate-100 border border-slate-200 text-slate-900 rounded-bl-none shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap leading-relaxed font-normal">{msg.text}</div>
                <div
                  className={`text-[10px] text-right ${
                    msg.sender === 'user' ? 'text-blue-100' : 'text-slate-400'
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
              <div className="bg-slate-100 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-600">
                Querying authorized institutional dataset...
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
            placeholder="Ask about student participation, department comparisons, or accreditation..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isThinking}
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className="p-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white rounded-xl transition-all shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
