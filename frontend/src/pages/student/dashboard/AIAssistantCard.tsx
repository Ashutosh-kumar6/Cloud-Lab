import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bot, Send } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { api } from '../../../api/client';

interface HealthResponse {
  status: string;
}

/**
 * AI Study Assistant card.
 * The backend only supports /api/v1/ai/explain/{submission_id} — no free-text chat endpoint exists.
 * The "Online" badge dynamically checks /health to verify AI backend availability.
 * Direct chat is disabled with a helpful tooltip pointing users to failed submission explanations.
 */
export const AIAssistantCard: React.FC = () => {
  const { data: health, isLoading } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<HealthResponse>('/health').then((r) => r.data),
    staleTime: 30_000,
    retry: 1,
  });

  const isOnline = !isLoading && health?.status === 'ok';

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-3">
        <SectionHeader title="AI Study Assistant" icon={Bot} />
        {isOnline ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent-green/15 text-accent-green border border-accent-green/30">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" aria-hidden="true" />
            Online
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent-rose/15 text-accent-rose border border-accent-rose/30">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-rose" aria-hidden="true" />
            Offline
          </span>
        )}
      </div>

      {/* Chat bubble */}
      <div className="glass rounded-xl p-3 mb-3 bg-primary/5 border-primary/15">
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent-cyan flex items-center justify-center flex-shrink-0 shadow-sm">
            <Bot className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-primary-light mb-0.5">AI Study Tutor</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Hello! I'm here to analyze your code errors, review edge cases, and guide your Python practice.
              AI explanations are active on your exercise submissions!
            </p>
          </div>
        </div>
      </div>

      {/* Input area (disabled with tooltip per specification) */}
      <div
        className="relative"
        title="Direct chat coming soon. AI error analysis is automatically available on failed exercise submissions."
      >
        <label htmlFor="ai-chat-input" className="sr-only">Ask AI study question (coming soon)</label>
        <input
          id="ai-chat-input"
          type="text"
          disabled
          placeholder="Ask a question about Python… (direct chat soon)"
          className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-white/5 border border-white/8 text-xs sm:text-sm
                     text-slate-400 cursor-not-allowed placeholder-slate-500 focus:outline-none"
          aria-disabled="true"
        />
        <button
          disabled
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg
                     bg-primary/20 text-primary-light opacity-40 cursor-not-allowed"
          aria-disabled="true"
          aria-label="Send message (disabled)"
          title="Direct chat coming soon"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <p className="text-[10px] text-slate-500 mt-2 text-center">
        Powered by Gemini &amp; Rule-based sandbox diagnostics
      </p>
    </GlassCard>
  );
};
