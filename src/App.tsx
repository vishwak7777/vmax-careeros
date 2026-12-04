/**
 * Root CareerOS application orchestrator.
 * Connects Block 8 (Personal AI Career Agent) with Block 1 (Discover Career),
 * Block 2 (Dynamic Roadmap), Block 4 (Project Studio), Block 5 (Opportunity Radar),
 * and the 1-click "Class 10 -> First Job Live Demo" journey — with zero login wall.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AgentCommandPanel } from './components/AgentCommandPanel';
import { CreateProfileModal } from './components/CreateProfileModal';
import { DiscoverCareerPanel } from './components/DiscoverCareerPanel';
import { FooterBadge } from './components/FooterBadge';
import { Header } from './components/Header';
import { JourneyDemoBanner } from './components/JourneyDemoBanner';
import { OpportunityRadarPanel } from './components/OpportunityRadarPanel';
import { ProjectStudioPanel } from './components/ProjectStudioPanel';
import { RoadmapPanel } from './components/RoadmapPanel';
import { Sidebar } from './components/Sidebar';
import { ToastNotification } from './components/ToastNotification';
import {
  ALT_ROADMAP_PHASE,
  FRESH_PROJECT_TEMPLATE,
  REOPTIMIZED_TASK_TEMPLATE,
  REQUEST_CONFIG,
} from './constants/appConfig';
import { DEMO_JOURNEY_STEPS } from './data/careerTracks';
import {
  DEFAULT_PERSONA_KEY,
  PERSONA_OPTIONS,
  PERSONAS,
  clonePersona,
  clonePersonaProfile,
} from './data/personas';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useToast } from './hooks/useToast';
import {
  CareerApiError,
  fetchHealthStatus,
  queryCareerAgent,
} from './services/careerApi';
import type {
  CareerTrackOption,
  ChatMessage,
  PersonaKey,
  PersonaOption,
  PersonaProfile,
  PresetPersonaKey,
  TabName,
} from './types/career';
import { calculateReadinessMetrics } from './utils/readiness';
import { filterAgentPrompt } from './utils/security';
import { loadStoredCustomProfiles, saveStoredCustomProfiles } from './utils/storage';

/**
 * Builds the contextual welcome message shown in the CareerOS Co-Pilot chat feed.
 *
 * @param profile - Active student profile.
 * @returns Initial agent ChatMessage.
 */
function buildWelcomeMessage(profile: PersonaProfile): ChatMessage {
  const firstName = profile.name.split(' ')[0] || 'Student';
  const topProject = profile.projects[0]?.title ?? 'your next AI full-stack build';
  const topOpportunity = profile.opportunities[0]?.title ?? 'upcoming hackathons & internships';
  return {
    id: Date.now(),
    role: 'agent',
    text: `Welcome, ${firstName}! Based on your ${profile.stage} stack (${profile.skills.slice(0, 3).join(', ')}), shipping ${topProject} this week will boost your readiness for ${topOpportunity}. Check off tasks as you go!`,
    highlight: topProject,
  };
}

/**
 * Builds a deterministic, context-aware Co-Pilot reply when operating in Smart Demo Mode.
 *
 * @param promptText - Sanitized student prompt text.
 * @param profile - Active student profile.
 * @returns Agent reply text and optional highlighted phrase.
 */
function buildSmartDemoReply(
  promptText: string,
  profile: PersonaProfile
): { text: string; highlight?: string } {
  const lower = promptText.toLowerCase();
  const firstName = profile.name.split(' ')[0] || 'Student';
  const leadSkills = profile.skills.slice(0, 2).join(' & ') || 'your current stack';

  if (lower.includes('behind')) {
    return {
      text: `No stress, ${firstName}. I've compressed your ${profile.hours} plan to focus strictly on 1 high-leverage build task (2 hrs) and 1 application. Finish those two and you stay right on schedule.`,
    };
  }
  if (lower.includes('hackathon')) {
    const topOp = profile.opportunities[0];
    return {
      text: `You're at a ${topOp?.match ?? 88}% match for ${topOp?.title ?? 'upcoming hackathons'}! Focus on shipping a clean, working demo leveraging ${leadSkills} rather than over-engineering auth.`,
    };
  }

  const topProj = profile.projects[0]?.title ?? 'your top Project Studio blueprint';
  return {
    text: `Build ${topProj} next. It leverages your ${leadSkills} stack, fits your ${profile.hours} pace, and gives you a live URL + GitHub repo to impress judges and recruiters.`,
    highlight: topProj,
  };
}

/**
 * Root CareerOS React component.
 *
 * @returns Complete CareerOS workspace UI immediately accessible with zero login wall.
 */
export default function App() {
  const [customProfiles, setCustomProfiles] = useState<Record<string, PersonaProfile>>(() =>
    loadStoredCustomProfiles()
  );
  const [currentKey, setCurrentKey] = useState<PersonaKey>(DEFAULT_PERSONA_KEY);
  const [profile, setProfile] = useState<PersonaProfile>(() => clonePersona(DEFAULT_PERSONA_KEY));
  const [activeTab, setActiveTab] = useState<TabName>('agent');
  const [isAltTrack, setIsAltTrack] = useState(false);
  const [selectedReadmeIdx, setSelectedReadmeIdx] = useState(0);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [demoStepIndex, setDemoStepIndex] = useState<number | null>(null);
  const [isDemoAutoPlaying, setIsDemoAutoPlaying] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildWelcomeMessage(PERSONAS[DEFAULT_PERSONA_KEY]),
  ]);
  const [isThinking, setIsThinking] = useState(false);
  const [liveAiMode, setLiveAiMode] = useState(false);

  const isOnline = useOnlineStatus();
  const toast = useToast();
  const agentAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchHealthStatus(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted && data.aiConfigured) {
          setLiveAiMode(true);
        }
      })
      .catch(() => {
        // Gracefully remain in Smart Demo Mode if health probe fails
      });

    return () => {
      controller.abort();
      agentAbortRef.current?.abort();
    };
  }, []);

  const allProfileOptions = useMemo<PersonaOption[]>(
    () => [
      ...PERSONA_OPTIONS,
      ...Object.entries(customProfiles).map(([key, item]) => ({
        key: key as PersonaKey,
        label: `${item.name} (${item.stage})`,
      })),
    ],
    [customProfiles]
  );

  const getBaseProfile = useCallback(
    (key: PersonaKey): PersonaProfile => {
      if (key in PERSONAS) {
        return PERSONAS[key as PresetPersonaKey];
      }
      return customProfiles[key] ?? PERSONAS[DEFAULT_PERSONA_KEY];
    },
    [customProfiles]
  );

  const { totalTasks, doneTasks, readinessPct, ringOffset } = useMemo(
    () => calculateReadinessMetrics(profile.readiness, profile.tasks),
    [profile.readiness, profile.tasks]
  );

  const activeReadme =
    profile.projects[selectedReadmeIdx]?.readme ?? profile.projects[0]?.readme ?? '';

  const cancelPendingAgentRequest = useCallback(() => {
    agentAbortRef.current?.abort();
    agentAbortRef.current = null;
    setIsThinking(false);
  }, []);

  const applyDemoStep = useCallback(
    (stepIdx: number) => {
      const clamped = Math.max(0, Math.min(DEMO_JOURNEY_STEPS.length - 1, stepIdx));
      const step = DEMO_JOURNEY_STEPS[clamped];
      cancelPendingAgentRequest();
      const nextProfile = clonePersona(step.personaKey);
      setDemoStepIndex(clamped);
      setCurrentKey(step.personaKey);
      setProfile(nextProfile);
      setActiveTab(step.targetTab);
      setIsAltTrack(false);
      setSelectedReadmeIdx(0);
      setMessages([buildWelcomeMessage(nextProfile)]);
    },
    [cancelPendingAgentRequest]
  );

  useEffect(() => {
    if (!isDemoAutoPlaying || demoStepIndex === null) {
      return;
    }
    if (demoStepIndex >= DEMO_JOURNEY_STEPS.length - 1) {
      setIsDemoAutoPlaying(false);
      return;
    }

    const timerId = window.setTimeout(() => {
      applyDemoStep(demoStepIndex + 1);
    }, REQUEST_CONFIG.DEMO_AUTOPLAY_STEP_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [applyDemoStep, demoStepIndex, isDemoAutoPlaying]);

  const handleStartOrExitLiveDemo = useCallback(() => {
    if (demoStepIndex !== null) {
      setDemoStepIndex(null);
      setIsDemoAutoPlaying(false);
      const defaultProfile = clonePersona(DEFAULT_PERSONA_KEY);
      setCurrentKey(DEFAULT_PERSONA_KEY);
      setProfile(defaultProfile);
      setActiveTab('agent');
      setMessages([buildWelcomeMessage(defaultProfile)]);
      toast.showToast('Exited Live Demo — restored Abhilash Reddy profile');
      return;
    }

    applyDemoStep(0);
    setIsDemoAutoPlaying(false);
    toast.showToast('Launched Class 10 → First Job Live Demo!');
  }, [applyDemoStep, demoStepIndex, toast]);

  const handleSelectDemoStep = useCallback(
    (idx: number) => {
      setIsDemoAutoPlaying(false);
      applyDemoStep(idx);
    },
    [applyDemoStep]
  );

  const handleToggleDemoAutoPlay = useCallback(() => {
    if (demoStepIndex === null) {
      applyDemoStep(0);
      setIsDemoAutoPlaying(true);
      return;
    }
    if (demoStepIndex >= DEMO_JOURNEY_STEPS.length - 1) {
      applyDemoStep(0);
      setIsDemoAutoPlaying(true);
      return;
    }
    setIsDemoAutoPlaying((prev) => !prev);
  }, [applyDemoStep, demoStepIndex]);

  const handleSwitchPersona = useCallback(
    (key: PersonaKey) => {
      cancelPendingAgentRequest();
      setDemoStepIndex(null);
      setIsDemoAutoPlaying(false);
      const next = clonePersonaProfile(getBaseProfile(key));
      setCurrentKey(key);
      setProfile(next);
      setIsAltTrack(false);
      setSelectedReadmeIdx(0);
      setMessages([buildWelcomeMessage(next)]);
      toast.showToast(`Loaded ${next.name}'s CareerOS profile`);
    },
    [cancelPendingAgentRequest, getBaseProfile, toast]
  );

  const handleCustomProfileCreated = useCallback(
    (newProfile: PersonaProfile, generatedWithLiveAi: boolean) => {
      cancelPendingAgentRequest();
      setDemoStepIndex(null);
      setIsDemoAutoPlaying(false);
      const newKey = `custom_${Date.now()}` as PersonaKey;
      const updated = { ...customProfiles, [newKey]: newProfile };
      setCustomProfiles(updated);
      saveStoredCustomProfiles(updated);

      const cloned = clonePersonaProfile(newProfile);
      setCurrentKey(newKey);
      setProfile(cloned);
      setIsAltTrack(false);
      setSelectedReadmeIdx(0);
      setActiveTab('agent');
      setMessages([buildWelcomeMessage(cloned)]);
      setIsCreateModalOpen(false);
      toast.showToast(
        generatedWithLiveAi
          ? `Gemini AI generated ${cloned.name}'s personalized CareerOS!`
          : `Generated personalized CareerOS plan for ${cloned.name}!`
      );
    },
    [cancelPendingAgentRequest, customProfiles, toast]
  );

  const handleToggleAiMode = useCallback(() => {
    cancelPendingAgentRequest();
    setLiveAiMode((prev) => {
      const next = !prev;
      toast.showToast(next ? 'Live Gemini AI mode active' : 'Switched to Smart Demo Mode');
      return next;
    });
  }, [cancelPendingAgentRequest, toast]);

  const handleAdoptCareerTrack = useCallback(
    (track: CareerTrackOption) => {
      setProfile((prev) => ({
        ...prev,
        goal: `${track.title} — ${track.tagline}`,
        tasks: [
          {
            id: Date.now(),
            tag: 'BUILD',
            title: `${track.title}: ${track.starterTask}`,
            time: '3 hrs',
            done: false,
          },
          ...prev.tasks,
        ],
        roadmap: prev.roadmap.map((phase, idx) =>
          idx === 1
            ? {
                ...phase,
                title: track.roadmapPhaseTitle,
                skills: [...track.coreSkills].slice(0, 4),
              }
            : phase
        ),
      }));
      setActiveTab('roadmap');
      toast.showToast(`Locked "${track.title}" into Block 2 Roadmap & Block 8 Weekly Plan!`);
    },
    [toast]
  );

  const handleToggleTask = useCallback(
    (id: number) => {
      let completedTitle: string | null = null;
      setProfile((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) => {
          if (task.id !== id) {
            return task;
          }
          const nextDone = !task.done;
          if (nextDone) {
            completedTitle = task.title;
          }
          return { ...task, done: nextDone };
        }),
      }));
      if (completedTitle) {
        toast.showToast(`Completed "${completedTitle}" — Readiness Score boosted!`);
      }
    },
    [toast]
  );

  const handleRegenerateWeeklyPlan = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      tasks: [...prev.tasks, { id: Date.now(), ...REOPTIMIZED_TASK_TEMPLATE }],
    }));
    toast.showToast('AI Agent re-optimized your weekly execution queue!');
  }, [toast]);

  const handleToggleAlternativePath = useCallback(() => {
    setIsAltTrack((prevAlt) => {
      const nextAlt = !prevAlt;
      if (nextAlt) {
        setProfile((prev) => ({
          ...prev,
          roadmap: prev.roadmap.map((phase, idx) =>
            idx === ALT_ROADMAP_PHASE.INDEX
              ? {
                  ...phase,
                  title: ALT_ROADMAP_PHASE.TITLE,
                  skills: [...ALT_ROADMAP_PHASE.SKILLS],
                }
              : phase
          ),
        }));
        toast.showToast('Switched Roadmap to Applied AI & Data Track!');
      } else {
        const baseRoadmap = clonePersonaProfile(getBaseProfile(currentKey)).roadmap;
        setProfile((prev) => ({ ...prev, roadmap: baseRoadmap }));
        toast.showToast('Restored primary CareerOS Roadmap');
      }
      return nextAlt;
    });
  }, [currentKey, getBaseProfile, toast]);

  const handleGenerateNewProjectIdea = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      projects: [
        {
          ...FRESH_PROJECT_TEMPLATE,
          stack: [...FRESH_PROJECT_TEMPLATE.stack],
        },
        ...prev.projects,
      ],
    }));
    setSelectedReadmeIdx(0);
    toast.showToast('Generated new recruiter-ready project blueprint!');
  }, [toast]);

  const handleSelectReadme = useCallback(
    (idx: number) => {
      setSelectedReadmeIdx(idx);
      const selected = profile.projects[idx];
      if (selected) {
        toast.showToast(`Loaded README blueprint for ${selected.title}`);
      }
    },
    [profile.projects, toast]
  );

  const handleCopyReadme = useCallback(async () => {
    if (!activeReadme) {
      return;
    }
    try {
      await navigator.clipboard.writeText(activeReadme);
      toast.showToast('GitHub README.md copied to clipboard!');
    } catch {
      toast.showToast('Could not copy automatically — select the text to copy.');
    }
  }, [activeReadme, toast]);

  const handlePushProjectToPlan = useCallback(
    (idx: number) => {
      const proj = profile.projects[idx];
      if (!proj) {
        return;
      }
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
      toast.showToast(`Added "${proj.title}" to Block 8 Weekly Action Plan!`);
    },
    [profile.projects, toast]
  );

  const handlePrepOpportunity = useCallback(
    (idx: number) => {
      const op = profile.opportunities[idx];
      if (!op) {
        return;
      }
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
      toast.showToast('5-Day Prep Sprint injected into Agent Command Center!');
    },
    [profile.opportunities, toast]
  );

  const handleAskAgent = useCallback(
    async (rawPrompt: string) => {
      const { sanitized: prompt, blocked } = filterAgentPrompt(rawPrompt);
      if (!prompt || isThinking) {
        return;
      }

      setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: prompt }]);

      if (blocked) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: 'agent',
            text: 'I can only help with your career roadmap, skills, projects, and internship preparation. Ask me about your weekly tasks, next build, or hackathon readiness!',
          },
        ]);
        return;
      }

      if (!liveAiMode || !isOnline) {
        const smartReply = buildSmartDemoReply(prompt, profile);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: 'agent',
            text: smartReply.text,
            highlight: smartReply.highlight,
          },
        ]);
        return;
      }

      agentAbortRef.current?.abort();
      const controller = new AbortController();
      agentAbortRef.current = controller;

      setIsThinking(true);
      try {
        const reply = await queryCareerAgent(
          {
            prompt,
            studentName: profile.name,
            studentStage: profile.stage,
            studentGoal: profile.goal,
            skills: profile.skills,
            completedCount: doneTasks,
            totalTasks,
          },
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'agent', text: reply }]);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }
        const errorText =
          error instanceof CareerApiError
            ? error.message
            : 'Unable to reach Live Gemini AI right now. Try switching to Smart Demo Mode.';
        setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'error', text: errorText }]);
      } finally {
        if (agentAbortRef.current === controller) {
          agentAbortRef.current = null;
          setIsThinking(false);
        }
      }
    },
    [doneTasks, isOnline, isThinking, liveAiMode, profile, totalTasks]
  );

  return (
    <div className="min-h-screen">
      <ToastNotification message={toast.message} visible={toast.visible} />

      <Header
        currentKey={currentKey}
        profileOptions={allProfileOptions}
        liveAiMode={liveAiMode}
        isOnline={isOnline}
        isDemoActive={demoStepIndex !== null}
        onSwitchPersona={handleSwitchPersona}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onStartLiveDemo={handleStartOrExitLiveDemo}
        onToggleAiMode={handleToggleAiMode}
      />

      <JourneyDemoBanner
        activeStepIndex={demoStepIndex}
        isAutoPlaying={isDemoAutoPlaying}
        onSelectStep={handleSelectDemoStep}
        onToggleAutoPlay={handleToggleDemoAutoPlay}
        onExitDemo={handleStartOrExitLiveDemo}
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Sidebar
          profile={profile}
          activeTab={activeTab}
          readinessPct={readinessPct}
          ringOffset={ringOffset}
          onSelectTab={setActiveTab}
        />

        <main id="main-content" tabIndex={-1} className="lg:col-span-9 space-y-6 focus:outline-none">
          {activeTab === 'agent' && (
            <AgentCommandPanel
              tasks={profile.tasks}
              doneTasks={doneTasks}
              totalTasks={totalTasks}
              messages={messages}
              isThinking={isThinking}
              isOnline={isOnline}
              liveAiMode={liveAiMode}
              onToggleTask={handleToggleTask}
              onRegenerateWeeklyPlan={handleRegenerateWeeklyPlan}
              onAskAgent={(text) => void handleAskAgent(text)}
            />
          )}

          {activeTab === 'discover' && (
            <DiscoverCareerPanel
              studentName={profile.name}
              studentStage={profile.stage}
              studentSkills={profile.skills}
              onAdoptTrack={handleAdoptCareerTrack}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapPanel
              roadmap={profile.roadmap}
              isAltTrack={isAltTrack}
              onToggleAlternativePath={handleToggleAlternativePath}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectStudioPanel
              projects={profile.projects}
              activeReadme={activeReadme}
              onGenerateNewProjectIdea={handleGenerateNewProjectIdea}
              onSelectReadme={handleSelectReadme}
              onPushProjectToPlan={handlePushProjectToPlan}
              onCopyReadme={() => void handleCopyReadme()}
            />
          )}

          {activeTab === 'opportunities' && (
            <OpportunityRadarPanel
              opportunities={profile.opportunities}
              onPrepOpportunity={handlePrepOpportunity}
            />
          )}
        </main>
      </div>

      <FooterBadge />

      <CreateProfileModal
        isOpen={isCreateModalOpen}
        liveAiMode={liveAiMode}
        isOnline={isOnline}
        onClose={() => setIsCreateModalOpen(false)}
        onProfileCreated={handleCustomProfileCreated}
      />
    </div>
  );
}
