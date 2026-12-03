export type PersonaKey = 'aarav' | 'class10' | 'final';
export type TabName = 'agent' | 'roadmap' | 'projects' | 'opportunities';
export type TaskTag = 'LEARN' | 'BUILD' | 'APPLY';
export type RoadmapStatus = 'Completed' | 'In Progress' | 'Upcoming' | 'Locked';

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
  goal: string;
  hours: string;
  readiness: number;
  skills: string[];
  tasks: TaskItem[];
  roadmap: RoadmapPhase[];
  projects: ProjectBlueprint[];
  opportunities: OpportunityItem[];
}

export const PERSONA_OPTIONS: { key: PersonaKey; label: string }[] = [
  { key: 'aarav', label: 'Aarav Sharma (2nd Yr B.Tech CSE)' },
  { key: 'class10', label: 'Diya Verma (Class 10 Explorer)' },
  { key: 'final', label: 'Rohan Nair (Final Yr Placement Sprint)' },
];

export const PERSONAS: Record<PersonaKey, PersonaProfile> = {
  aarav: {
    name: 'Aarav Sharma',
    goal: 'Goal: SWE / AI Internship in 6 Months',
    hours: '12 hrs/wk',
    readiness: 42,
    skills: ['Python', 'HTML/CSS', 'JavaScript', 'Git & GitHub', 'REST APIs'],
    tasks: [
      { id: 1, tag: 'LEARN', title: 'Master Async/Await & Fetch API in JavaScript', time: '2.5 hrs', done: true },
      { id: 2, tag: 'BUILD', title: 'Build Gemini API Backend Endpoint for Campus Notes AI', time: '4 hrs', done: true },
      { id: 3, tag: 'BUILD', title: 'Push Clean README.md & Live Demo to GitHub', time: '2 hrs', done: false },
      { id: 4, tag: 'APPLY', title: 'Register Team for Smart India Hackathon Internal Round', time: '1.5 hrs', done: false },
      { id: 5, tag: 'LEARN', title: 'Solve 5 Array & HashMap Problems on LeetCode', time: '2 hrs', done: false },
    ],
    roadmap: [
      {
        phase: 'Phase 1 • Weeks 1–4',
        title: 'Modern Web & API Foundations',
        status: 'Completed',
        skills: ['JS ES6+', 'Tailwind CSS', 'Git Workflows', 'JSON & REST'],
      },
      {
        phase: 'Phase 2 • Weeks 5–10',
        title: 'AI-Powered Full-Stack Building',
        status: 'In Progress',
        skills: ['React / Next.js', 'Gemini API', 'Prompt Engineering', 'Vercel Deploy'],
      },
      {
        phase: 'Phase 3 • Weeks 11–16',
        title: 'Hackathons & Open Source',
        status: 'Upcoming',
        skills: ['Rapid Prototyping', 'System Design Basics', 'PR Contributions'],
      },
      {
        phase: 'Phase 4 • Weeks 17–24',
        title: 'Internship Conversion Sprint',
        status: 'Locked',
        skills: ['DSA Patterns', 'Resume Quantifying', 'Mock Technical Interviews'],
      },
    ],
    projects: [
      {
        title: 'ScholarSync AI — Exam & Note Synthesizer',
        difficulty: 'Intermediate • 10 Days',
        stack: ['HTML/Tailwind', 'JavaScript', 'Gemini 2.5 Flash'],
        impact: 'Demonstrates real multimodal/text processing and structured JSON output—top skill sought by AI startups.',
        readme:
          '# ScholarSync AI\nAn AI-powered study companion built for engineering students to turn raw lecture notes into active recall quizzes.\n\n## Tech Stack\n- Frontend: Tailwind CSS + Vanilla JS\n- AI Engine: Google Gemini API\n\n## Key Features\n- Instant concept breakdown\n- Auto-generated 5-question mock tests',
      },
      {
        title: 'RepoPulse — Open Source Issue Matcher',
        difficulty: 'Beginner+ • 7 Days',
        stack: ['GitHub REST API', 'React', 'Gemini API'],
        impact: 'Shows recruiters you understand Git workflows, API rate-limiting, and developer tooling.',
        readme:
          "# RepoPulse\nMatches beginner developers with 'good-first-issue' tickets based on their exact GitHub language profile.\n\n## Architecture\n- Fetches live repo metadata via GitHub API\n- Uses Gemini to summarize issue difficulty",
      },
    ],
    opportunities: [
      {
        title: 'Smart India Hackathon (SIH) — Software Edition',
        type: 'National Hackathon',
        match: 86,
        deadline: 'Closes in 9 days',
        gap: 'Ready to enter! Pair your Python/JS stack with 1 UI designer and 1 backend teammate.',
      },
      {
        title: 'Google Solution Challenge',
        type: 'Global Buildathon',
        match: 79,
        deadline: 'Closes in 21 days',
        gap: 'Complete 1 deployed Gemini API prototype in Project Studio to hit 95% readiness.',
      },
      {
        title: 'Early-Stage AI Startup — Frontend/AI Intern',
        type: 'Paid Remote Internship',
        match: 68,
        deadline: 'Rolling Applications',
        gap: 'Add 2 deployed live project links to your GitHub profile before applying.',
      },
    ],
  },
  class10: {
    name: 'Diya Verma',
    goal: 'Goal: Choose Stream & Build Tech Foundation',
    hours: '6 hrs/wk',
    readiness: 35,
    skills: ['Logic & Math', 'Scratch / Basic Python', 'Canva Design'],
    tasks: [
      { id: 1, tag: 'LEARN', title: 'Complete Interactive Stream Explorer Quiz (MPC vs BiPC vs Commerce)', time: '1 hr', done: true },
      { id: 2, tag: 'BUILD', title: 'Create Your First Personal Webpage in HTML & CSS', time: '2 hrs', done: false },
      { id: 3, tag: 'APPLY', title: 'Explore Junior Science & Robotics Olympiad Tracks', time: '1 hr', done: false },
    ],
    roadmap: [
      {
        phase: 'Phase 1 • Month 1',
        title: 'Aptitude & Stream Discovery',
        status: 'In Progress',
        skills: ['Career Mapping', 'Analytical Reasoning', 'Subject Exploration'],
      },
      {
        phase: 'Phase 2 • Month 2',
        title: 'Digital & Coding Literacy',
        status: 'Upcoming',
        skills: ['Python Basics', 'Web Fundamentals', 'AI Prompting'],
      },
      {
        phase: 'Phase 3 • Month 3',
        title: 'Mini Capstone Creation',
        status: 'Locked',
        skills: ['Problem Solving', 'Presentation Skills'],
      },
      {
        phase: 'Phase 4 • Month 4',
        title: 'Junior Competitions & Clubs',
        status: 'Locked',
        skills: ['Olympiads', 'Science Fairs'],
      },
    ],
    projects: [
      {
        title: 'EcoTrack — School Carbon Footprint Calculator',
        difficulty: 'Beginner • 5 Days',
        stack: ['HTML', 'CSS', 'JavaScript'],
        impact: 'Turns basic math formulas into a visual interactive tool great for school exhibitions.',
        readme:
          '# EcoTrack Calculator\nA visual web app helping students calculate daily commute and electricity impact.',
      },
    ],
    opportunities: [
      {
        title: 'ATL Tinkering Marathon',
        type: 'School Innovation Challenge',
        match: 90,
        deadline: 'Open Now',
        gap: 'Strong match! Focus on building a clean working prototype demo.',
      },
    ],
  },
  final: {
    name: 'Rohan Nair',
    goal: 'Goal: Full-Time SDE Offer (Campus & Off-Campus)',
    hours: '18 hrs/wk',
    readiness: 74,
    skills: ['Java / C++', 'React', 'Node.js', 'SQL', 'System Design'],
    tasks: [
      { id: 1, tag: 'BUILD', title: 'Deploy Full-Stack AI SaaS Capstone with Live Metrics', time: '5 hrs', done: true },
      { id: 2, tag: 'LEARN', title: 'Complete 10 Blind-75 Graph & DP Problems', time: '6 hrs', done: true },
      { id: 3, tag: 'APPLY', title: 'Submit Tailored Resume to 8 Product Companies', time: '3 hrs', done: false },
    ],
    roadmap: [
      {
        phase: 'Phase 1 • Completed',
        title: 'Core CS & DSA Mastery',
        status: 'Completed',
        skills: ['OS', 'DBMS', 'CN', 'Data Structures'],
      },
      {
        phase: 'Phase 2 • Completed',
        title: 'Production Full-Stack Apps',
        status: 'Completed',
        skills: ['React', 'APIs', 'Cloud Deploy'],
      },
      {
        phase: 'Phase 3 • Active',
        title: 'Mock Interviews & Resume ATS Tuning',
        status: 'In Progress',
        skills: ['Behavioral STAR', 'Low-Level Design'],
      },
      {
        phase: 'Phase 4 • Target',
        title: 'Offer Negotiation & Onboarding',
        status: 'Upcoming',
        skills: ['Company Research', 'Tech Stack Prep'],
      },
    ],
    projects: [
      {
        title: 'Distributed Rate-Limiter & Analytics Dashboard',
        difficulty: 'Advanced • 12 Days',
        stack: ['Node.js', 'Redis', 'React', 'Tailwind'],
        impact: 'Directly answers backend system design interview questions with real benchmarks.',
        readme:
          '# Distributed API Rate Limiter\nImplements sliding-window rate limiting with real-time traffic visualization.',
      },
    ],
    opportunities: [
      {
        title: 'Product Engineering New Grad Drive 2026',
        type: 'Full-Time SDE Role',
        match: 88,
        deadline: 'Closes in 5 days',
        gap: 'Revise SQL indexing and your capstone architecture before the technical round.',
      },
    ],
  },
};

export function clonePersona(key: PersonaKey): PersonaProfile {
  return JSON.parse(JSON.stringify(PERSONAS[key])) as PersonaProfile;
}
