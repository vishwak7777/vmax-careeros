/**
 * Curated Block 1 (Discover Career) track catalog and 4-step "Class 10 -> First Job"
 * live guided demo journey steps for evaluators and students.
 */
import type { CareerTrackOption, DemoJourneyStep } from '../types/career';

export const CAREER_TRACKS: readonly CareerTrackOption[] = [
  {
    id: 'ai-fullstack',
    title: 'AI & Full-Stack Software Engineer',
    tagline: 'Build intelligent web products combining modern UI, APIs, and applied LLMs.',
    idealStages: ['Class 10', 'Class 12', 'B.Tech 1st Year', 'B.Tech 2nd Year', 'B.Tech 3rd Year', 'B.Tech Final Year'],
    coreSkills: ['Python', 'JavaScript', 'HTML/CSS', 'Git & GitHub', 'REST APIs', 'Linear Algebra'],
    growthOutlook: 'High Demand • Internships & Product Roles',
    starterTask: 'Build a Gemini-powered micro-tool with clean TypeScript + Tailwind UI',
    roadmapPhaseTitle: 'AI-Powered Full-Stack Product Engineering',
  },
  {
    id: 'data-ml',
    title: 'Data Science & Machine Learning Engineer',
    tagline: 'Transform raw data and linear algebra into predictive models and RAG pipelines.',
    idealStages: ['Class 12', 'B.Tech 2nd Year', 'B.Tech 3rd Year', 'B.Tech Final Year'],
    coreSkills: ['Python', 'Linear Algebra', 'SQL', 'Pandas & NumPy', 'Scikit-Learn'],
    growthOutlook: 'Fastest Growing • AI Research & Analytics',
    starterTask: 'Publish an end-to-end exploratory data + ML benchmark notebook on GitHub',
    roadmapPhaseTitle: 'Applied Machine Learning & Data Pipelines',
  },
  {
    id: 'systems-swe',
    title: 'Core Systems & Backend Software Engineer',
    tagline: 'Design low-latency distributed APIs, compilers, and high-scale backend engines.',
    idealStages: ['B.Tech 1st Year', 'B.Tech 2nd Year', 'B.Tech 3rd Year', 'B.Tech Final Year'],
    coreSkills: ['C Programming', 'Java / C++', 'SQL', 'System Design', 'Git & GitHub'],
    growthOutlook: 'Top Product Tiers • Core Engineering Offers',
    starterTask: 'Implement a sliding-window rate limiter with latency benchmarks',
    roadmapPhaseTitle: 'Distributed Systems & Core CS Mastery',
  },
  {
    id: 'cyber-cloud',
    title: 'Cybersecurity & Cloud Security Architect',
    tagline: 'Defend web apps, APIs, and cloud workloads through proactive threat modeling.',
    idealStages: ['Class 12', 'B.Tech 1st Year', 'B.Tech 2nd Year', 'B.Tech 3rd Year'],
    coreSkills: ['Python', 'C Programming', 'Linux', 'Networking', 'OWASP Security'],
    growthOutlook: 'Critical Shortage • Global Cloud Teams',
    starterTask: 'Complete 3 OWASP Top-10 defensive security labs and write a hardening report',
    roadmapPhaseTitle: 'Application Security, Cloud Hardening & CTFs',
  },
  {
    id: 'student-explorer',
    title: 'Early Tech Innovator & STEM Explorer',
    tagline: 'Explore MPC/CS streams, build interactive mini-apps, and compete in junior olympiads.',
    idealStages: ['Class 10', 'Class 12'],
    coreSkills: ['Logic & Math', 'Scratch / Basic Python', 'HTML/CSS', 'Canva Design'],
    growthOutlook: 'Strong Foundation • Early Olympiad Advantage',
    starterTask: 'Build an interactive school science or math calculator webpage',
    roadmapPhaseTitle: 'Stream Discovery & First Coding Portfolio',
  },
];

export const DEMO_JOURNEY_STEPS: readonly DemoJourneyStep[] = [
  {
    stepNumber: 1,
    stageLabel: 'Stage 1: Class 10',
    blockLabel: 'Block 1 • Discover Career',
    personaKey: 'class10',
    targetTab: 'discover',
    headline: 'Class 10 Student Discovers Stream & Tech Tracks',
    narrative:
      'Diya Verma explores career paths matched to her current skills and locks her STEM direction with zero confusion.',
  },
  {
    stepNumber: 2,
    stageLabel: 'Stage 2: B.Tech CSE',
    blockLabel: 'Block 2 • Dynamic Roadmap',
    personaKey: 'abhilash',
    targetTab: 'roadmap',
    headline: 'B.Tech CSE Student Follows Adaptive 4-Phase Roadmap',
    narrative:
      'Abhilash Reddy (ACE Engineering College) advances through a personalized AI & Full-Stack milestone trajectory.',
  },
  {
    stepNumber: 3,
    stageLabel: 'Stage 3: Build & Showcase',
    blockLabel: 'Block 4 • Project Studio',
    personaKey: 'abhilash',
    targetTab: 'projects',
    headline: 'Ships Recruiter-Ready AI Projects & GitHub READMEs',
    narrative:
      'Generates non-generic builds like VectorLens AI with instant README blueprints and pushes MVP tasks to Block 8.',
  },
  {
    stepNumber: 4,
    stageLabel: 'Stage 4: First Job Offer',
    blockLabel: 'Block 8 • AI Career Agent',
    personaKey: 'final',
    targetTab: 'agent',
    headline: 'Final Year Student Converts to First SDE Job Offer',
    narrative:
      'Rohan Nair executes his weekly placement sprint with real-time readiness tracking and CareerOS Co-Pilot mentoring.',
  },
];
