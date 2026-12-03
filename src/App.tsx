import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  PERSONA_OPTIONS,
  PERSONAS,
  clonePersona,
  type PersonaKey,
  type PersonaProfile,
  type TabName,
  type TaskTag,
} from './data/personas';

interface ChatMessage {
  id: number;
  role: 'user' | 'agent' | 'error';
  text: string;
  highlight?: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    role: 'agent',
    text: 'Welcome back! Based on your current stack, completing your REST API + Gemini wrapper project this week will boost your internship match score from 64% to 82%. Check off tasks as you go!',
    highlight: 'REST API + Gemini wrapper project',
  },
];

const TAG_COLORS: Record<TaskTag, string> = {
  LEARN: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  BUILD: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  APPLY: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

const NAV_ITEMS: { id: TabName; icon: string; label: string; block: string }[] = [
  { id: 'agent', icon: '🧠', label: 'Agent Command', block: 'BLOCK 8' },
  { id: 'roadmap', icon: '🗺️', label: 'Dynamic Roadmap', block: 'BLOCK 2' },
  { id: 'projects', icon: '🚀', label: 'Project Studio', block: 'BLOCK 4' },
  { id: 'opportunities', icon: '🎯', label: 'Opportunity Radar', block: 'BLOCK 5' },
];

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

export default function App() {
  const [currentKey, setCurrentKey] = useState<PersonaKey>('aarav');
  const [profile, setProfile] = useState<PersonaProfile>(() => clonePersona('aarav'));
  const [activeTab, setActiveTab] = useState<TabName>('agent');
  const [isAltTrack, setIsAltTrack] = useState(false);
  const [selectedReadmeIdx, setSelectedReadmeIdx] = useState(0);

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [liveAiMode, setLiveAiMode] = useState(false);

  const [toastMsg, setToastMsg] = useState('Action synced to CareerOS Agent');
  const [toastVisible, setToastVisible] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const chatFeedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { aiConfigured?: boolean } | null) => {
        if (active && data?.aiConfigured) {
          setLiveAiMode(true);
        }
      })
      .catch(() => {
        // Keep Smart Demo Mode if health check is unavailable
      });

    return () => {
      active = false;
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (chatFeedRef.current) {
      chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 3000);
  };

  const totalTasks = profile.tasks.length;
  const doneTasks = profile.tasks.filter((t) => t.done).length;
  const baseReadiness = currentKey === 'final' ? 62 : currentKey === 'aarav' ? 32 : 25;
  const readinessPct = Math.min(98, Math.round(baseReadiness + (doneTasks / Math.max(1, totalTasks)) * 28));
  const ringOffset = 163.36 - (163.36 * readinessPct) / 100;

  const activeReadme =
    profile.projects[selectedReadmeIdx]?.readme ?? profile.projects[0]?.readme ?? '';

  const handleSwitchPersona = (key: PersonaKey) => {
    const next = clonePersona(key);
    setCurrentKey(key);
    setProfile(next);
    setIsAltTrack(false);
    setSelectedReadmeIdx(0);
    showToast(`Loaded ${next.name}'s CareerOS profile`);
  };

  const handleToggleAiMode = () => {
    const nextMode = !liveAiMode;
    setLiveAiMode(nextMode);
    showToast(nextMode ? 'Live Gemini AI mode active' : 'Switched to Smart Demo Mode');
  };

  const handleToggleTask = (id: number) => {
    let completedTitle: string | null = null;
    setProfile((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== id) return task;
        const nextDone = !task.done;
        if (nextDone) completedTitle = task.title;
        return { ...task, done: nextDone };
      }),
    }));
    if (completedTitle) {
      showToast(`Completed "${completedTitle}" — Readiness Score boosted!`);
    }
  };

  const handleRegenerateWeeklyPlan = () => {
    setProfile((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: Date.now(),
          tag: 'BUILD',
          title: 'Record 60-Second Loom Video Demo of Your Latest GitHub Project',
          time: '1 hr',
          done: false,
        },
      ],
    }));
    showToast('AI Agent re-optimized your weekly execution queue!');
  };

  const handleToggleAlternativePath = () => {
    const nextAlt = !isAltTrack;
    setIsAltTrack(nextAlt);
    if (nextAlt) {
      setProfile((prev) => ({
        ...prev,
        roadmap: prev.roadmap.map((phase, idx) =>
          idx === 1
            ? {
                ...phase,
                title: 'Alternative Track: Data Science & Applied ML',
                skills: ['Pandas & NumPy', 'Scikit-Learn', 'RAG Pipelines', 'Kaggle'],
              }
            : phase
        ),
      }));
      showToast('Switched Roadmap to Applied AI & Data Track!');
    } else {
      setProfile((prev) => ({
        ...prev,
        roadmap: JSON.parse(JSON.stringify(PERSONAS[currentKey].roadmap)),
      }));
      showToast('Restored primary Full-Stack Engineering Roadmap');
    }
  };

  const handleGenerateNewProjectIdea = () => {
    setProfile((prev) => ({
      ...prev,
      projects: [
        {
          title: 'PlacementPulse — Live JD Skill Gap Analyzer',
          difficulty: 'Intermediate • 8 Days',
          stack: ['JavaScript', 'Tailwind CSS', 'Gemini Structured JSON'],
          impact: 'Parses any internship description and outputs a 7-day study checklist.',
          readme:
            '# PlacementPulse\nPaste any internship job description to extract missing skills and generate a custom prep sprint.',
        },
        ...prev.projects,
      ],
    }));
    setSelectedReadmeIdx(0);
    showToast('Generated new recruiter-ready project blueprint!');
  };

  const handleSelectReadme = (idx: number) => {
    setSelectedReadmeIdx(idx);
    const project = profile.projects[idx];
    if (project) {
      showToast(`Loaded README blueprint for ${project.title}`);
    }
  };

  const handleCopyReadme = async () => {
    try {
      await navigator.clipboard.writeText(activeReadme);
      showToast('GitHub README.md copied to clipboard!');
    } catch {
      showToast('Could not copy automatically — select the text to copy.');
    }
  };

  const handlePushProjectToPlan = (idx: number) => {
    const proj = profile.projects[idx];
    if (!proj) return;
    setProfile((prev) => ({
      ...prev,
      tasks: [
        {
          id: Date.now(),
          tag: 'BUILD',
          title: `Architect & Ship MVP: ${proj.title}`,
          time: '4 hrs',
          done: false,
        },
        ...prev.tasks,
      ],
    }));
    setActiveTab('agent');
    showToast(`Added "${proj.title}" to Block 8 Weekly Action Plan!`);
  };

  const handlePrepOpportunity = (idx: number) => {
    const op = profile.opportunities[idx];
    if (!op) return;
    setProfile((prev) => ({
      ...prev,
      tasks: [
        {
          id: Date.now(),
          tag: 'APPLY',
          title: `5-Day Prep Sprint: Pitch & Prototype for ${op.title}`,
          time: '3 hrs',
          done: false,
        },
        ...prev.tasks,
      ],
    }));
    setActiveTab('agent');
    showToast('5-Day Prep Sprint injected into Agent Command Center!');
  };

  const askAgent = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = {
      id: Date.now(),
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);

    if (!liveAiMode) {
      const lower = trimmed.toLowerCase();
      let replyText = '';
      let highlight: string | undefined;

      if (lower.includes('behind')) {
        replyText = `No stress, ${profile.name.split(' ')[0]}. I've compressed your week to focus strictly on 1 high-leverage build task (2 hrs) and 1 application. Finish those two and you stay right on schedule.`;
      } else if (lower.includes('hackathon')) {
        replyText = `You're at an 86% match for Smart India Hackathon! Focus on building a clean, working frontend + Gemini API demo rather than complex auth. You're ready to register.`;
      } else {
        replyText =
          'Build ScholarSync AI next. It uses your current stack, takes under 10 days, and gives you a live URL + GitHub repo to show recruiters.';
        highlight = 'ScholarSync AI';
      }

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'agent', text: replyText, highlight },
      ]);
      return;
    }

    setIsThinking(true);
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          studentName: profile.name,
          studentGoal: profile.goal,
          skills: profile.skills,
          completedCount: doneTasks,
          totalTasks,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: 'error',
            text: data.error || 'Unable to reach Live Gemini AI right now. Try switching to Smart Demo Mode.',
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: Date.now() + 1, role: 'agent', text: data.reply as string },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'error',
          text: 'Network error contacting the CareerOS AI server. You can switch to Smart Demo Mode in the header.',
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    void askAgent(text);
  };

  return (
    <div className="min-h-screen">
      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 right-5 z-50 transform transition-all duration-300 glass px-5 py-3 rounded-xl border-emerald-500/40 flex items-center gap-3 shadow-2xl ${
          toastVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'
        }`}
      >
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-sm font-medium text-emerald-200">{toastMsg}</span>
      </div>

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 glass border-b border-slate-800/80 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-emerald-400 p-[1px] shadow-lg shadow-indigo-500/25">
              <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400 text-lg">
                OS
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg tracking-tight text-white">
                  Career<span className="text-indigo-400">OS</span>
                </h1>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  Agent v2.6
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Autonomous Student Career Navigation System
              </p>
            </div>
          </div>

          {/* Student Persona Switcher & AI Mode Pill */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs text-slate-400 hidden md:inline">Active Profile:</span>
              <select
                aria-label="Active Student Profile"
                value={currentKey}
                onChange={(e) => handleSwitchPersona(e.target.value as PersonaKey)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                {PERSONA_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key} className="bg-slate-900">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleToggleAiMode}
              title="Click to toggle between Live Gemini AI and Smart Demo Mode"
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  liveAiMode ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>{liveAiMode ? 'Live Gemini Connected' : 'Smart Demo Mode'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-5">
          {/* Readiness Score Card */}
          <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl" />
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Career Readiness
              </span>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                +12% this wk
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="url(#grad)"
                    strokeWidth="6"
                    strokeDasharray="163.36"
                    strokeDashoffset={ringOffset}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-700"
                  />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="absolute font-extrabold text-sm text-white">{readinessPct}%</span>
              </div>
              <div>
                <h2 className="font-bold text-base text-white">{profile.name}</h2>
                <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">{profile.goal}</p>
              </div>
            </div>
          </div>

          {/* 4 Building Blocks Menu */}
          <nav className="glass rounded-2xl p-2.5 space-y-1.5" aria-label="CareerOS Modules">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={
                    isActive
                      ? 'w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-sm font-semibold bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 transition cursor-pointer'
                      : 'w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/50 transition cursor-pointer'
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.block}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Current Skill Stack */}
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Verified Skills
              </span>
              <span className="text-xs text-indigo-400 font-mono">{profile.hours}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-900 text-slate-200 border border-slate-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Dynamic Content Area */}
        <main className="lg:col-span-9 space-y-6">
          {/* TAB 1: BLOCK 8 - AGENT COMMAND CENTER */}
          {activeTab === 'agent' && (
            <section className="space-y-6">
              {/* Hero Banner */}
              <div className="glass-card rounded-2xl p-6 bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-emerald-950/50 border-indigo-500/30">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 mb-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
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
                    onClick={handleRegenerateWeeklyPlan}
                    className="shrink-0 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer"
                  >
                    <span>✨</span> Re-Optimize Week with AI
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Weekly Tasks Checklist */}
                <div className="xl:col-span-7 glass rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <span>⚡</span> Priority Action Queue
                    </h3>
                    <span className="text-xs font-mono text-slate-400">
                      {doneTasks}/{totalTasks} Completed
                    </span>
                  </div>
                  <div className="space-y-3">
                    {profile.tasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => handleToggleTask(task.id)}
                        className={`cursor-pointer p-3.5 rounded-xl border ${
                          task.done
                            ? 'bg-slate-900/40 border-slate-800/60 opacity-65'
                            : 'bg-slate-900/90 border-slate-700/80 hover:border-indigo-500/50'
                        } flex items-start gap-3 transition`}
                      >
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => handleToggleTask(task.id)}
                          onClick={(e) => e.stopPropagation()}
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
                            <span className="text-[11px] font-mono text-slate-400">
                              ⏱ {task.time}
                            </span>
                          </div>
                          <p
                            className={`text-xs sm:text-sm font-medium ${
                              task.done ? 'line-through text-slate-500' : 'text-slate-100'
                            }`}
                          >
                            {task.title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Personal AI Career Co-Pilot */}
                <div className="xl:col-span-5 glass rounded-2xl p-5 flex flex-col justify-between min-h-[420px]">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-sm">
                          🤖
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-white">CareerOS Co-Pilot</h3>
                          <p className="text-[11px] text-slate-400">Context-aware agentic mentor</p>
                        </div>
                      </div>
                    </div>

                    {/* Quick Agent Prompts */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <button
                        type="button"
                        disabled={isThinking}
                        onClick={() => void askAgent('I fell behind this week. Rebalance my schedule.')}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-indigo-600/30 text-slate-300 border border-slate-700 transition cursor-pointer disabled:opacity-50"
                      >
                        ⏳ I fell behind
                      </button>
                      <button
                        type="button"
                        disabled={isThinking}
                        onClick={() => void askAgent('Am I ready for a hackathon right now?')}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-indigo-600/30 text-slate-300 border border-slate-700 transition cursor-pointer disabled:opacity-50"
                      >
                        🏆 Hackathon ready?
                      </button>
                      <button
                        type="button"
                        disabled={isThinking}
                        onClick={() => void askAgent('What project should I build next?')}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-indigo-600/30 text-slate-300 border border-slate-700 transition cursor-pointer disabled:opacity-50"
                      >
                        💡 Next project
                      </button>
                    </div>

                    {/* Chat Output */}
                    <div
                      ref={chatFeedRef}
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

                  {/* Chat Input */}
                  <form
                    onSubmit={handleChatSubmit}
                    className="mt-3 pt-3 border-t border-slate-800 flex gap-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask your career agent anything..."
                      className="flex-1 bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={isThinking}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                    >
                      Send
                    </button>
                  </form>
                </div>
              </div>
            </section>
          )}

          {/* TAB 2: BLOCK 2 - DYNAMIC ROADMAP */}
          {activeTab === 'roadmap' && (
            <section className="space-y-6">
              <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-mono text-indigo-400 uppercase">
                    Block 2 • Adaptive Milestone Engine
                  </span>
                  <h2 className="text-2xl font-extrabold text-white mt-1">
                    Your 4-Phase Career Trajectory
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Every completed milestone automatically unlocks higher-tier internships in
                    Opportunity Radar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAlternativePath}
                  className="px-4 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-bold transition cursor-pointer"
                >
                  🔀 Pivot / Alternative Track
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {profile.roadmap.map((item, idx) => {
                  const badge =
                    item.status === 'Completed'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : item.status === 'In Progress'
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700';

                  return (
                    <div key={`${item.phase}-${idx}`} className="glass-card rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-slate-400">{item.phase}</span>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg text-white">
                        {idx + 1}. {item.title}
                      </h3>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.skills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs px-2.5 py-1 rounded-lg bg-slate-900/90 text-slate-300 border border-slate-800"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 3: BLOCK 4 - PROJECT STUDIO */}
          {activeTab === 'projects' && (
            <section className="space-y-6">
              <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-mono text-emerald-400 uppercase">
                    Block 4 • Build & Showcase
                  </span>
                  <h2 className="text-2xl font-extrabold text-white mt-1">AI Project Architect</h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Stop building generic clones. Generate recruiter-magnet builds with instant
                    GitHub READMEs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateNewProjectIdea}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition cursor-pointer"
                >
                  ⚡ Generate Fresh Build Idea
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {profile.projects.map((project, idx) => (
                  <div
                    key={`${project.title}-${idx}`}
                    className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-emerald-400">
                          {project.difficulty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectReadme(idx)}
                          className="text-xs text-indigo-400 hover:underline cursor-pointer"
                        >
                          View README
                        </button>
                      </div>
                      <h3 className="font-bold text-lg text-white">{project.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        <strong className="text-slate-100">Why Recruiters Care:</strong>{' '}
                        {project.impact}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePushProjectToPlan(idx)}
                      className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white text-xs font-bold border border-slate-700 hover:border-indigo-500 transition cursor-pointer"
                    >
                      ➕ Push MVP Build Tasks to Weekly Plan
                    </button>
                  </div>
                ))}
              </div>

              {/* Generated README Preview Box */}
              <div className="glass rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white font-mono">
                    📄 Auto-Generated GitHub README.md Blueprint
                  </h3>
                  <button
                    type="button"
                    onClick={() => void handleCopyReadme()}
                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 border border-slate-700 cursor-pointer"
                  >
                    Copy Markdown
                  </button>
                </div>
                <pre className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed whitespace-pre-wrap">
                  {activeReadme}
                </pre>
              </div>
            </section>
          )}

          {/* TAB 4: BLOCK 5 - OPPORTUNITY RADAR */}
          {activeTab === 'opportunities' && (
            <section className="space-y-6">
              <div className="glass-card rounded-2xl p-6">
                <span className="text-xs font-mono text-amber-400 uppercase">
                  Block 5 • Live Opportunity Matching
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  Matched Hackathons & Internships
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Ranked by your real-time skill match score with 1-click 5-day preparation sprints.
                </p>
              </div>

              <div className="space-y-4">
                {profile.opportunities.map((op, idx) => (
                  <div
                    key={`${op.title}-${idx}`}
                    className="glass-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {op.match}% Match
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {op.type} • {op.deadline}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg text-white">{op.title}</h3>
                      <p className="text-xs text-slate-300">
                        <strong className="text-amber-300">AI Gap Analysis:</strong> {op.gap}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePrepOpportunity(idx)}
                      className="shrink-0 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-xs font-bold transition cursor-pointer"
                    >
                      ⚡ 1-Click 5-Day Prep Sprint
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
