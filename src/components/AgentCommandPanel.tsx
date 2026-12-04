/**
 * Block 8: Agent Command Center panel featuring the Priority Action Queue checklist
 * and the context-aware CareerOS Co-Pilot chat interface.
 */
import { memo, useEffect, useRef, useState, type FormEvent } from 'react';
import { INPUT_LIMITS, QUICK_AGENT_PROMPTS } from '../constants/appConfig';
import type { ChatMessage, TaskItem, TaskTag } from '../types/career';

const TAG_COLORS: Record<TaskTag, string> = {
  LEARN: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  BUILD: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  APPLY: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export interface AgentCommandPanelProps {
  tasks: readonly TaskItem[];
  doneTasks: number;
  totalTasks: number;
  messages: readonly ChatMessage[];
  isThinking: boolean;
  isOnline: boolean;
  liveAiMode: boolean;
  onToggleTask: (id: number) => void;
  onRegenerateWeeklyPlan: () => void;
  onAskAgent: (promptText: string) => void;
}

/**
 * Safely renders plain text with an optional emphasized substring using React text nodes only.
 * Never injects raw HTML.
 *
 * @param text - Plain-text message content.
 * @param highlight - Optional substring to bold.
 * @returns Safe React node hierarchy.
 */
function renderHighlightedText(text: string, highlight?: string) {
  if (!highlight || !text.includes(highlight)) {
    return text;
  }
  const [before, ...rest] = text.split(highlight);
  return (
    <>
      {before}
      <strong className="text-white font-semibold">{highlight}</strong>
      {rest.join(highlight)}
    </>
  );
}

/**
 * Renders Block 8 (Agent Command Center) with weekly tasks and AI Co-Pilot chat.
 *
 * @param props - Task queue, chat messages, connectivity state, and action callbacks.
 * @returns Accessible tabpanel section element.
 */
export const AgentCommandPanel = memo(function AgentCommandPanel({
  tasks,
  doneTasks,
  totalTasks,
  messages,
  isThinking,
  isOnline,
  liveAiMode,
  onToggleTask,
  onRegenerateWeeklyPlan,
  onAskAgent,
}: AgentCommandPanelProps) {
  const [chatInput, setChatInput] = useState('');
  const chatFeedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatFeedRef.current) {
      chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isThinking) {
      return;
    }
    setChatInput('');
    onAskAgent(trimmed);
  };

  return (
    <section
      id="panel-agent"
      role="tabpanel"
      aria-labelledby="tab-agent"
      className="space-y-6"
    >
      <div className="glass-card rounded-2xl p-6 bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-emerald-950/50 border-indigo-500/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              CONNECTED CAREER OS LOOP ACTIVE
            </span>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              Your Weekly Execution Plan
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Synchronized across your Roadmap milestones, Project Studio MVP, and upcoming
              Hackathon deadlines.
            </p>
          </div>
          <button
            type="button"
            onClick={onRegenerateWeeklyPlan}
            className="shrink-0 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer"
          >
            <span aria-hidden="true">✨</span> Re-Optimize Week with AI
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 glass rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-white flex items-center gap-2">
              <span aria-hidden="true">⚡</span> Priority Action Queue
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {doneTasks}/{totalTasks} Completed
            </span>
          </div>

          {tasks.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-center space-y-2">
              <p className="text-sm text-slate-300 font-medium">No weekly tasks queued yet.</p>
              <p className="text-xs text-slate-400">
                Use Re-Optimize Week or push a build from Project Studio to populate your sprint.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <label
                  key={task.id}
                  className={`cursor-pointer p-3.5 rounded-xl border ${
                    task.done
                      ? 'bg-slate-900/40 border-slate-800/60 opacity-65'
                      : 'bg-slate-900/90 border-slate-700/80 hover:border-indigo-500/50'
                  } flex items-start gap-3 transition`}
                >
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => onToggleTask(task.id)}
                    aria-label={task.title}
                    className="mt-1 w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          TAG_COLORS[task.tag]
                        }`}
                      >
                        {task.tag}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">⏱ {task.time}</span>
                    </div>
                    <p
                      className={`text-xs sm:text-sm font-medium ${
                        task.done ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-5 glass rounded-2xl p-5 flex flex-col justify-between min-h-[420px]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-sm"
                  aria-hidden="true"
                >
                  🤖
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">CareerOS Co-Pilot</h3>
                  <p className="text-[11px] text-slate-400">Context-aware agentic mentor</p>
                </div>
              </div>
              {!isOnline && liveAiMode && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  Offline
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {QUICK_AGENT_PROMPTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={isThinking}
                  onClick={() => onAskAgent(item.prompt)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-indigo-600/30 text-slate-300 border border-slate-700 transition cursor-pointer disabled:opacity-50"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div
              ref={chatFeedRef}
              aria-live="polite"
              className="space-y-3 max-h-[240px] overflow-y-auto pr-1 text-xs"
            >
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div
                      key={msg.id}
                      className="p-2.5 rounded-xl bg-slate-800/90 text-white ml-6 border border-slate-700"
                    >
                      {msg.text}
                    </div>
                  );
                }
                if (msg.role === 'error') {
                  return (
                    <div
                      key={msg.id}
                      role="alert"
                      className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200 leading-relaxed"
                    >
                      <strong className="text-rose-300 block mb-1">CareerOS Notice:</strong>
                      {msg.text}
                    </div>
                  );
                }
                return (
                  <div
                    key={msg.id}
                    className="p-3 rounded-xl bg-indigo-950/50 border border-indigo-500/30 text-slate-200 leading-relaxed"
                  >
                    <strong className="text-indigo-300 block mb-1">CareerOS Agent:</strong>
                    {renderHighlightedText(msg.text, msg.highlight)}
                  </div>
                );
              })}
              {isThinking && (
                <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/25 text-indigo-300 font-mono text-[11px] animate-pulse">
                  CareerOS Agent is synthesizing your strategy...
                </div>
              )}
            </div>
          </div>

          <form
            onSubmit={handleChatSubmit}
            className="mt-3 pt-3 border-t border-slate-800 flex gap-2"
          >
            <input
              type="text"
              aria-label="Ask your career agent"
              maxLength={INPUT_LIMITS.MAX_PROMPT_LENGTH}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask your career agent anything..."
              className="flex-1 bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={isThinking || !chatInput.trim()}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </section>
  );
});
