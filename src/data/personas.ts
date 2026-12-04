/**
 * Preset student profiles and deep-clone utilities for CareerOS.
 * Default active profile is personalized for Abhilash Reddy (B.Tech CSE — ACE Engineering College).
 */
import type {
  PersonaOption,
  PersonaProfile,
  PresetPersonaKey,
} from '../types/career';

export const DEFAULT_PERSONA_KEY: PresetPersonaKey = 'abhilash';

export const PERSONA_OPTIONS: readonly PersonaOption[] = [
  { key: 'abhilash', label: 'Abhilash Reddy (B.Tech CSE — ACE Engineering College)' },
  { key: 'class10', label: 'Diya Verma (Class 10 Explorer)' },
  { key: 'final', label: 'Rohan Nair (Final Yr Placement Sprint)' },
];

export const PERSONAS: Record<PresetPersonaKey, PersonaProfile> = {
  abhilash: {
    name: 'Abhilash Reddy',
    stage: 'B.Tech CSE Student — ACE Engineering College',
    goal: 'Build AI & Full-Stack Projects, Win Hackathons, and Land a Top Software Engineering Internship',
    hours: '14 hrs/week',
    readiness: 48,
    skills: [
      'C Programming',
      'Python',
      'HTML/CSS',
      'JavaScript',
      'Git & GitHub',
      'Linear Algebra',
    ],
    tasks: [
      {
        id: 1,
        tag: 'LEARN',
        title: 'Master Async JavaScript, REST APIs & Matrix Operations for ML Pipelines',
        time: '3 hrs',
        done: true,
      },
      {
        id: 2,
        tag: 'BUILD',
        title: 'Ship Full-Stack Gemini AI Backend + Glassmorphism Dashboard for CareerOS',
        time: '4.5 hrs',
        done: true,
      },
      {
        id: 3,
        tag: 'BUILD',
        title: 'Publish Production GitHub README, Architecture Diagram & Live Demo URL',
        time: '2 hrs',
        done: false,
      },
      {
        id: 4,
        tag: 'APPLY',
        title: 'Submit Final Prototype for PromptWars & Smart India Hackathon Internal Round',
        time: '2 hrs',
        done: false,
      },
      {
        id: 5,
        tag: 'LEARN',
        title: 'Solve 6 C/Python DSA Problems (Arrays, Sliding Window & HashMaps)',
        time: '2.5 hrs',
        done: false,
      },
    ],
    roadmap: [
      {
        phase: 'Phase 1 • Weeks 1–4',
        title: 'Core CS, C/Python & Modern Web Foundations',
        status: 'Completed',
        skills: ['C Programming', 'Python', 'HTML/CSS & JS ES6+', 'Git & GitHub', 'Linear Algebra'],
      },
      {
        phase: 'Phase 2 • Weeks 5–10',
        title: 'AI & Full-Stack Engineering',
        status: 'In Progress',
        skills: ['React & TypeScript', 'Node.js / FastAPI', 'Gemini API', 'Vector Math & Embeddings'],
      },
      {
        phase: 'Phase 3 • Weeks 11–16',
        title: 'Hackathon Wins & Open-Source Impact',
        status: 'Upcoming',
        skills: ['Rapid MVP Architecture', 'Live Pitching', 'System Design Basics', 'Open-Source PRs'],
      },
      {
        phase: 'Phase 4 • Weeks 17–24',
        title: 'Top SWE Internship Conversion Sprint',
        status: 'Locked',
        skills: ['DSA Patterns', 'Quantified Tech Resume', 'Mock Coding Interviews', 'Cold Outreach'],
      },
    ],
    projects: [
      {
        title: 'VectorLens AI — Linear Algebra & RAG Study Visualizer',
        difficulty: 'Intermediate • 9 Days',
        stack: ['Python', 'JavaScript', 'HTML/CSS', 'Linear Algebra', 'Gemini API'],
        impact:
          'Bridges your Linear Algebra foundation with real AI embeddings and interactive full-stack visualizations—instant standout for SWE & AI internship recruiters.',
        readme:
          '# VectorLens AI\nAn interactive full-stack AI studio that visualizes cosine similarity, matrix projections, and RAG document retrieval for CS students.\n\n## Tech Stack\n- Frontend: HTML/CSS + JavaScript\n- AI & Math Core: Python + Linear Algebra + Gemini API\n- Version Control: Git & GitHub CI\n\n## Key Features\n- Live 2D/3D vector embedding explorer\n- Concept-to-quiz synthesizer powered by Gemini\n- Exportable hackathon pitch & architecture summary',
      },
      {
        title: 'HackPulse — AI Full-Stack Hackathon Boilerplate & Pitch Co-Pilot',
        difficulty: 'Intermediate • 7 Days',
        stack: ['JavaScript', 'Python', 'REST APIs', 'Git & GitHub', 'Gemini API'],
        impact:
          'Shows product engineering speed, clean API design, and real hackathon execution readiness—directly aligned with winning national buildathons.',
        readme:
          '# HackPulse\nRapid full-stack scaffolding and AI pitch evaluator built for college hackathon teams.\n\n## Architecture\n- Automated repo health & README scoring via GitHub API\n- Real-time judge rubric feedback powered by Gemini\n- 1-click sprint breakdown for 24-hour & 36-hour hackathons',
      },
    ],
    opportunities: [
      {
        title: 'PromptWars • CareerOS Challenge (ACE Engineering College)',
        type: 'Flagship Hackathon',
        match: 95,
        deadline: 'Active Sprint',
        gap: 'High-impact match! Highlight live custom profile generation and full-stack Gemini integration during judging.',
      },
      {
        title: 'Smart India Hackathon (SIH) — Software Edition',
        type: 'National Hackathon',
        match: 89,
        deadline: 'Closes in 9 days',
        gap: 'Strong fit with your Python, C & JS stack. Pair with 1 UI/UX teammate and ship a working live prototype.',
      },
      {
        title: 'Google Solution Challenge & AI/SWE Summer Internships',
        type: 'Global Buildathon & Internship Track',
        match: 82,
        deadline: 'Closes in 21 days',
        gap: 'Deploy 2 live full-stack AI repos with clean READMEs and maintain a 14 hrs/week DSA + build cadence.',
      },
    ],
  },
  class10: {
    name: 'Diya Verma',
    stage: 'Class 10 Student — Stream Explorer',
    goal: 'Choose Stream & Build Tech Foundation',
    hours: '6 hrs/week',
    readiness: 35,
    skills: ['Logic & Math', 'Scratch / Basic Python', 'Canva Design'],
    tasks: [
      {
        id: 1,
        tag: 'LEARN',
        title: 'Complete Interactive Stream Explorer Quiz (MPC vs BiPC vs Commerce)',
        time: '1 hr',
        done: true,
      },
      {
        id: 2,
        tag: 'BUILD',
        title: 'Create Your First Personal Webpage in HTML & CSS',
        time: '2 hrs',
        done: false,
      },
      {
        id: 3,
        tag: 'APPLY',
        title: 'Explore Junior Science & Robotics Olympiad Tracks',
        time: '1 hr',
        done: false,
      },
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
    stage: 'B.Tech Final Year — Placement Sprint',
    goal: 'Full-Time SDE Offer (Campus & Off-Campus)',
    hours: '18 hrs/week',
    readiness: 74,
    skills: ['Java / C++', 'React', 'Node.js', 'SQL', 'System Design'],
    tasks: [
      {
        id: 1,
        tag: 'BUILD',
        title: 'Deploy Full-Stack AI SaaS Capstone with Live Metrics',
        time: '5 hrs',
        done: true,
      },
      {
        id: 2,
        tag: 'LEARN',
        title: 'Complete 10 Blind-75 Graph & DP Problems',
        time: '6 hrs',
        done: true,
      },
      {
        id: 3,
        tag: 'APPLY',
        title: 'Submit Tailored Resume to 8 Product Companies',
        time: '3 hrs',
        done: false,
      },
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

/**
 * Creates a deep, mutation-safe clone of a PersonaProfile.
 *
 * @param profile - Source PersonaProfile object.
 * @returns Independent deep copy of the profile.
 */
export function clonePersonaProfile(profile: PersonaProfile): PersonaProfile {
  return {
    ...profile,
    skills: [...profile.skills],
    tasks: profile.tasks.map((task) => ({ ...task })),
    roadmap: profile.roadmap.map((phase) => ({
      ...phase,
      skills: [...phase.skills],
    })),
    projects: profile.projects.map((project) => ({
      ...project,
      stack: [...project.stack],
    })),
    opportunities: profile.opportunities.map((op) => ({ ...op })),
  };
}

/**
 * Returns a fresh deep clone of one of the built-in preset personas.
 *
 * @param key - Preset persona identifier.
 * @returns Cloned PersonaProfile.
 */
export function clonePersona(key: PresetPersonaKey): PersonaProfile {
  return clonePersonaProfile(PERSONAS[key]);
}
