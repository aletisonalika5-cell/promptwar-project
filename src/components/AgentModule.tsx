import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Bot, Loader2, RotateCcw, Send, User } from 'lucide-react';
import { sendAgentMessage } from '../services/api';
import type { CareerOSState, ChatMessage } from '../types/career';
import { calculateRoadmapProgress } from '../utils/careerLogic';

interface AgentModuleProps {
  state: CareerOSState;
  onAppendMessage: (msg: ChatMessage) => void;
  onClearChat: () => void;
}

const QUICK_PROMPTS = [
  'Which skill from my roadmap should I prioritize this month and why?',
  'Explain how I can turn my coursework into strong internship resume bullets.',
  'Suggest a 2-week portfolio project aligned with my target career.',
  'Give me a 30-day technical interview prep plan for student internships.',
];

export function AgentModule({ state, onAppendMessage, onClearChat }: AgentModuleProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const roadmapProgress = calculateRoadmapProgress(state.roadmap, state.completedStepIds);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatMessages.length, loading]);

  const submitPrompt = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    onAppendMessage(userMsg);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = [...state.chatMessages, userMsg].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const data = await sendAgentMessage({
        messages: historyPayload,
        studentContext: {
          name: state.profile.name,
          education: state.profile.education,
          branch: state.profile.branch,
          year: state.profile.year,
          targetCareer: state.profile.targetCareer,
          skills: state.profile.skills,
          completedSteps: roadmapProgress.completedCount,
          totalSteps: roadmapProgress.totalCount,
          projectCount: state.portfolioProjects.length,
          applicationCount: state.applications.length,
        },
      });

      onAppendMessage({
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Gemini Career Agent.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPrompt(input);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            AI Career Agent
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Ask career questions, clarify roadmap steps, and get tailored project or interview guidance powered by Google Gemini.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearChat}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] px-3.5 py-2 text-xs font-medium text-slate-200 self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Conversation</span>
        </button>
      </div>

      {/* Student Context Strip */}
      <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
        <span>
          Context synced: <strong className="text-white">{state.profile.targetCareer}</strong> ·{' '}
          {state.profile.branch} · {state.profile.year}
        </span>
        <span className="font-mono tabular-nums text-violet-300">
          {roadmapProgress.completedCount}/{roadmapProgress.totalCount} roadmap steps ·{' '}
          {state.portfolioProjects.length} projects
        </span>
      </div>

      {/* Chat Shell */}
      <div className="rounded-xl bg-[#0F172A] border border-white/[0.08] flex flex-col min-h-[460px] h-[64vh] max-h-[640px]">
        {/* Quick Prompts */}
        <div className="px-5 py-3 border-b border-white/[0.06] flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Try asking:</span>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => void submitPrompt(prompt)}
              className="rounded-md bg-[#080D1A] hover:bg-violet-600/25 border border-white/[0.08] hover:border-violet-500/40 px-2.5 py-1 text-xs text-slate-200 transition-colors text-left"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.chatMessages.map((msg) => {
            const isUser = msg.role === 'user';
            const segments = msg.text.split(/(\*\*[^*]+\*\*)/g);
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-violet-600 text-white'
                      : 'bg-[#080D1A] border border-white/[0.08] text-slate-200'
                  }`}
                >
                  {segments.map((part, idx) =>
                    part.startsWith('**') && part.endsWith('**') ? (
                      <strong key={idx} className="font-semibold text-white">
                        {part.slice(2, -2)}
                      </strong>
                    ) : (
                      <span key={idx}>{part}</span>
                    )
                  )}
                </div>

                {isUser && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-200">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="rounded-xl bg-[#080D1A] border border-white/[0.08] px-4 py-3 text-sm text-slate-300 inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-violet-400" aria-hidden="true" />
                <span>Thinking through your career question...</span>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleFormSubmit}
          className="p-4 border-t border-white/[0.08] flex items-center gap-3 bg-[#0B1120] rounded-b-xl"
        >
          <label htmlFor="agent-chat-input" className="sr-only">
            Ask CareerOS AI Agent a question
          </label>
          <input
            id="agent-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about career paths, skills, roadmaps, or interview prep..."
            className="flex-1 rounded-lg bg-[#080D1A] border border-white/[0.1] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 px-4 py-2.5 text-sm font-medium text-white transition-all whitespace-nowrap"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
