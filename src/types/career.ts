/**
 * Strict TypeScript domain interfaces and union types for CareerOS.
 */
import type { EDUCATION_STAGES } from '../constants/appConfig';

export type PresetPersonaKey = 'abhilash' | 'class10' | 'final';
export type PersonaKey = PresetPersonaKey | `custom_${string}`;
export type TabName = 'agent' | 'discover' | 'roadmap' | 'projects' | 'opportunities';
export type TaskTag = 'LEARN' | 'BUILD' | 'APPLY';
export type RoadmapStatus = 'Completed' | 'In Progress' | 'Upcoming' | 'Locked';
export type EducationStage = (typeof EDUCATION_STAGES)[number];

export interface CareerTrackOption {
  id: string;
  title: string;
  tagline: string;
  idealStages: readonly string[];
  coreSkills: readonly string[];
  growthOutlook: string;
  starterTask: string;
  roadmapPhaseTitle: string;
}

export interface DemoJourneyStep {
  stepNumber: number;
  stageLabel: string;
  blockLabel: string;
  personaKey: PresetPersonaKey;
  targetTab: TabName;
  headline: string;
  narrative: string;
}

export interface TaskItem {
  id: number;
  tag: TaskTag;
  title: string;
  time: string;
  done: boolean;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  status: RoadmapStatus;
  skills: string[];
}

export interface ProjectBlueprint {
  title: string;
  difficulty: string;
  stack: string[];
  impact: string;
  readme: string;
}

export interface OpportunityItem {
  title: string;
  type: string;
  match: number;
  deadline: string;
  gap: string;
}

export interface PersonaProfile {
  name: string;
  stage: string;
  goal: string;
  hours: string;
  readiness: number;
  skills: string[];
  tasks: TaskItem[];
  roadmap: RoadmapPhase[];
  projects: ProjectBlueprint[];
  opportunities: OpportunityItem[];
  isCustom?: boolean;
}

export interface PersonaOption {
  key: PersonaKey;
  label: string;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'agent' | 'error';
  text: string;
  highlight?: string;
}

export interface CustomProfileInput {
  name: string;
  stage: EducationStage;
  skills: string[];
  goal: string;
  hours: string;
}

export interface NavItemConfig {
  id: TabName;
  icon: string;
  label: string;
  block: string;
}

export interface HealthResponse {
  ok: boolean;
  aiConfigured: boolean;
}

export interface AgentQueryRequest {
  prompt: string;
  studentName: string;
  studentStage: string;
  studentGoal: string;
  skills: string[];
  completedCount: number;
  totalTasks: number;
}
