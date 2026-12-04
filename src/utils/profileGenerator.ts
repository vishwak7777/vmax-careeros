/**
 * Deterministic smart student profile generator for CareerOS.
 * Synthesizes personalized tasks, 4-phase roadmaps, project blueprints, and opportunities
 * tailored to education stage, skill stack, and career ambition.
 */
import {
  INPUT_LIMITS,
  READINESS_CONFIG,
  STAGE_BASE_READINESS,
  STAGE_DEFAULT_HOURS,
} from '../constants/appConfig';
import type {
  CustomProfileInput,
  EducationStage,
  OpportunityItem,
  PersonaProfile,
  ProjectBlueprint,
  RoadmapPhase,
  TaskItem,
} from '../types/career';
import { sanitizePlainText } from './security';

type TrackId = 'ai' | 'fullstack' | 'data' | 'cyber' | 'embedded' | 'general';

const TRACK_PATTERNS: ReadonlyArray<{ id: Exclude<TrackId, 'general'>; pattern: RegExp }> = [
  { id: 'ai', pattern: /(ai|ml|machine learning|llm|genai|deep learning|nlp|vision|agent|neural)/ },
  { id: 'data', pattern: /(data|analytics|sql|tableau|power bi|pandas|statistics|scientist)/ },
  { id: 'cyber', pattern: /(cyber|security|ctf|network|pentest|ethical hacking|cloud sec)/ },
  { id: 'embedded', pattern: /(iot|embedded|robotics|arduino|raspberry|vlsi|hardware|electronics)/ },
  { id: 'fullstack', pattern: /(web|full-stack|fullstack|frontend|backend|react|node|software|swe|sde|app|hackathon)/ },
];

/**
 * Returns the recommended weekly study commitment string for a given education stage.
 *
 * @param stage - Supported student EducationStage.
 * @returns Default weekly commitment label (e.g. "14 hrs/week").
 */
export function getDefaultHoursForStage(stage: EducationStage): string {
  return STAGE_DEFAULT_HOURS[stage];
}

/**
 * Classifies the student's primary career track based on their goal and skill keywords.
 *
 * @param goal - Sanitized career goal text.
 * @param skills - List of sanitized skills.
 * @returns Matching TrackId category.
 */
function detectTrack(goal: string, skills: readonly string[]): TrackId {
  const combined = `${goal} ${skills.join(' ')}`.toLowerCase();
  for (const entry of TRACK_PATTERNS) {
    if (entry.pattern.test(combined)) {
      return entry.id;
    }
  }
  return 'general';
}

/**
 * Computes an initial readiness baseline from education stage and skill count.
 *
 * @param stage - Student education stage.
 * @param skillCount - Number of verified skills provided.
 * @returns Clamped baseline readiness score.
 */
function computeInitialReadiness(stage: EducationStage, skillCount: number): number {
  const bonus = Math.min(10, Math.max(0, skillCount) * 2);
  return Math.min(READINESS_CONFIG.MAX_PROFILE_READINESS, STAGE_BASE_READINESS[stage] + bonus);
}

/**
 * Generates five stage- and track-specific weekly action tasks.
 *
 * @param stage - Student education stage.
 * @param track - Classified career track.
 * @param skills - Sanitized skill stack.
 * @param goal - Sanitized career goal.
 * @returns Array of five actionable TaskItems.
 */
function buildTasks(
  stage: EducationStage,
  track: TrackId,
  skills: readonly string[],
  goal: string
): TaskItem[] {
  const primarySkill = skills[0] ?? 'Core Programming';
  const secondarySkill = skills[1] ?? 'Problem Solving';
  const baseId = Date.now();

  if (stage === 'Class 10' || stage === 'Class 12') {
    return [
      {
        id: baseId + 1,
        tag: 'LEARN',
        title: `Map Subject Stream & Fundamentals Linking ${primarySkill} to "${goal}"`,
        time: '1.5 hrs',
        done: true,
      },
      {
        id: baseId + 2,
        tag: 'BUILD',
        title: `Build a Mini Interactive Prototype Using ${primarySkill} & ${secondarySkill}`,
        time: '2.5 hrs',
        done: false,
      },
      {
        id: baseId + 3,
        tag: 'LEARN',
        title: 'Practice 6 Logic, Quantitative Aptitude & Algorithmic Thinking Challenges',
        time: '1.5 hrs',
        done: false,
      },
      {
        id: baseId + 4,
        tag: 'BUILD',
        title: 'Publish Your Project Showcase Page & 60-Second Explanation Deck',
        time: '1.5 hrs',
        done: false,
      },
      {
        id: baseId + 5,
        tag: 'APPLY',
        title: 'Shortlist & Register for 2 National Junior Olympiads or Student Innovation Challenges',
        time: '1 hr',
        done: false,
      },
    ];
  }

  const trackLearn: Record<TrackId, string> = {
    ai: `Deepen ${primarySkill} + Prompt Engineering, Embeddings & Structured JSON APIs`,
    fullstack: `Master Modern ${primarySkill} Architecture, REST/Async Flows & State Design`,
    data: `Practice Exploratory Data Analysis, SQL Window Functions & ${primarySkill} Pipelines`,
    cyber: `Complete 3 Hands-On Threat Modeling & OWASP Web Security Labs Using ${primarySkill}`,
    embedded: `Prototype Sensor-to-Cloud Telemetry & Firmware Debugging with ${primarySkill}`,
    general: `Strengthen Core CS Foundations & Applied ${primarySkill} Patterns for ${stage}`,
  };

  const trackBuild: Record<TrackId, string> = {
    ai: `Build & Deploy an End-to-End AI Agent Prototype Utilizing ${skills.slice(0, 3).join(', ')}`,
    fullstack: `Ship a Responsive Full-Stack MVP Using ${skills.slice(0, 3).join(', ')} with Live URL`,
    data: `Build an Interactive Predictive Analytics Dashboard Powered by ${skills.slice(0, 3).join(', ')}`,
    cyber: `Build an Automated Vulnerability & Log Audit Scanner Using ${skills.slice(0, 2).join(' & ')}`,
    embedded: 'Build a Live IoT Monitoring Dashboard Connected to Simulated Hardware Feeds',
    general: `Ship a Portfolio-Grade Capstone Combining ${skills.slice(0, 3).join(', ')}`,
  };

  const applyTask =
    stage === 'B.Tech Final Year'
      ? `Submit ATS-Tailored Resume & Live Project Links to 6 Target Roles Aligned with "${goal}"`
      : stage === 'B.Tech 3rd Year'
        ? 'Apply to 5 Summer Internships & Register for an Upcoming National Hackathon'
        : 'Register Team for Next Campus/National Hackathon & Publish GitHub Portfolio README';

  return [
    { id: baseId + 1, tag: 'LEARN', title: trackLearn[track], time: '3 hrs', done: true },
    { id: baseId + 2, tag: 'BUILD', title: trackBuild[track], time: '4 hrs', done: false },
    {
      id: baseId + 3,
      tag: 'BUILD',
      title: 'Write Clean GitHub README.md, Architecture Overview & Record 60s Demo',
      time: '2 hrs',
      done: false,
    },
    { id: baseId + 4, tag: 'APPLY', title: applyTask, time: '1.5 hrs', done: false },
    {
      id: baseId + 5,
      tag: 'LEARN',
      title:
        stage === 'B.Tech Final Year'
          ? 'Solve 8 Timed Interview DSA Problems (Graphs, Trees & Dynamic Programming)'
          : 'Solve 6 Focused DSA & Problem-Solving Questions (Arrays, HashMaps & Recursion)',
      time: '2.5 hrs',
      done: false,
    },
  ];
}

/**
 * Generates a four-phase career roadmap adapted to education stage and track.
 *
 * @param stage - Student education stage.
 * @param track - Classified career track.
 * @param skills - Sanitized student skills.
 * @returns Four progressive RoadmapPhase entries.
 */
function buildRoadmap(
  stage: EducationStage,
  track: TrackId,
  skills: readonly string[]
): RoadmapPhase[] {
  const coreSkills = skills.slice(0, 4);

  if (stage === 'Class 10' || stage === 'Class 12') {
    return [
      {
        phase: 'Phase 1 • Month 1',
        title: `${stage} Foundation & Career Discovery`,
        status: 'In Progress',
        skills: [...coreSkills, 'Career Mapping'].slice(0, 4),
      },
      {
        phase: 'Phase 2 • Month 2',
        title: 'Applied Coding & Digital Problem Solving',
        status: 'Upcoming',
        skills: ['Python / JS Basics', 'GitHub Fundamentals', 'AI Prompting', 'Math Logic'],
      },
      {
        phase: 'Phase 3 • Month 3',
        title: 'Guided Capstone & Portfolio Launch',
        status: 'Upcoming',
        skills: ['Interactive Web App', 'Demo Presentation', 'Peer Feedback'],
      },
      {
        phase: 'Phase 4 • Month 4',
        title: 'Olympiads, Science Fairs & Future Stream Edge',
        status: 'Locked',
        skills: ['ATL / Junior Hackathons', 'Competitive Reasoning', 'Mentor Review'],
      },
    ];
  }

  const trackPhase2: Record<TrackId, { title: string; skills: string[] }> = {
    ai: {
      title: 'Applied AI, LLM APIs & Full-Stack Integration',
      skills: ['Gemini / LLM APIs', 'Prompt & Schema Design', 'React / TypeScript', 'Cloud Deploy'],
    },
    fullstack: {
      title: 'Production Full-Stack & API Engineering',
      skills: ['React & TypeScript', 'REST & Auth', 'Database Design', 'CI/CD Deploy'],
    },
    data: {
      title: 'Data Pipelines, ML Modeling & Visual Storytelling',
      skills: ['Pandas & NumPy', 'SQL Analytics', 'Scikit-Learn', 'Interactive Dashboards'],
    },
    cyber: {
      title: 'Application Security, Cloud Hardening & CTFs',
      skills: ['OWASP Top 10', 'Linux & Networking', 'Packet Analysis', 'Secure APIs'],
    },
    embedded: {
      title: 'Connected Hardware, Firmware & Cloud Telemetry',
      skills: ['C/C++ Firmware', 'MQTT / REST', 'Realtime Dashboards', 'Edge AI'],
    },
    general: {
      title: 'Full-Stack Project Execution & Applied AI',
      skills: ['Modern Web Stack', 'API Integration', 'Git Collaboration', 'Cloud Hosting'],
    },
  };

  if (stage === 'B.Tech Final Year') {
    return [
      {
        phase: 'Phase 1 • Completed',
        title: 'Core CS, DSA & Verified Stack',
        status: 'Completed',
        skills: coreSkills.length > 0 ? coreSkills : ['DSA', 'OS', 'DBMS', 'Git'],
      },
      {
        phase: 'Phase 2 • Completed',
        title: trackPhase2[track].title,
        status: 'Completed',
        skills: trackPhase2[track].skills,
      },
      {
        phase: 'Phase 3 • Active Sprint',
        title: 'System Design, ATS Resume & Mock Interviews',
        status: 'In Progress',
        skills: ['Low-Level Design', 'Blind-75 Patterns', 'STAR Stories', 'Live Capstone Metrics'],
      },
      {
        phase: 'Phase 4 • Target Conversion',
        title: 'Campus & Off-Campus Offer Sprint',
        status: 'Upcoming',
        skills: ['Recruiter Outreach', 'Technical Rounds', 'Offer Evaluation'],
      },
    ];
  }

  return [
    {
      phase: 'Phase 1 • Weeks 1–4',
      title: `${stage} Core Foundations`,
      status: 'Completed',
      skills: coreSkills.length > 0 ? coreSkills : ['Programming Basics', 'Git & GitHub', 'Web UI'],
    },
    {
      phase: 'Phase 2 • Weeks 5–10',
      title: trackPhase2[track].title,
      status: 'In Progress',
      skills: trackPhase2[track].skills,
    },
    {
      phase: 'Phase 3 • Weeks 11–16',
      title: 'Hackathons, Open Source & Public Shipping',
      status: 'Upcoming',
      skills: ['24-Hr Rapid Prototyping', 'System Design Basics', 'Open-Source PRs', 'Pitching'],
    },
    {
      phase: 'Phase 4 • Weeks 17–24',
      title: 'Internship & Career Acceleration Sprint',
      status: 'Locked',
      skills: ['DSA Interview Patterns', 'Quantified Resume', 'Mock Interviews', 'Referrals'],
    },
  ];
}

/**
 * Generates two recruiter-ready project blueprints with custom markdown READMEs.
 *
 * @param name - Sanitized student name.
 * @param stage - Student education stage.
 * @param track - Classified career track.
 * @param skills - Sanitized student skills.
 * @param goal - Sanitized career goal.
 * @returns Pair of ProjectBlueprint objects.
 */
function buildProjects(
  name: string,
  stage: EducationStage,
  track: TrackId,
  skills: readonly string[],
  goal: string
): ProjectBlueprint[] {
  const userStack = skills.slice(0, 3);
  const diffLevel =
    stage === 'Class 10' || stage === 'Class 12'
      ? 'Beginner • 5 Days'
      : stage === 'B.Tech Final Year'
        ? 'Advanced • 10 Days'
        : 'Intermediate • 8 Days';

  const primaryByTrack: Record<TrackId, ProjectBlueprint> = {
    ai: {
      title: 'MentorPulse AI — Personalized Skill & Study Copilot',
      difficulty: diffLevel,
      stack: [...new Set([...userStack, 'Gemini API', 'Structured JSON'])].slice(0, 5),
      impact: `Directly supports "${goal}" by proving you can architect live AI workflows, prompt schemas, and clean user experiences.`,
      readme: `# MentorPulse AI\nBuilt by ${name} (${stage}) to accelerate progress toward: ${goal}.\n\n## Tech Stack\n${[...new Set([...userStack, 'Gemini API'])].map((s) => `- ${s}`).join('\n')}\n\n## Highlights\n- Converts raw syllabus or job descriptions into interactive weekly checklists\n- Real-time AI gap feedback and readiness tracking\n- Ready for hackathon live demos and recruiter review`,
    },
    fullstack: {
      title: 'ShipTrack — Live Full-Stack Collaboration & Sprint Workspace',
      difficulty: diffLevel,
      stack: [...new Set([...userStack, 'REST API', 'Cloud Deploy'])].slice(0, 5),
      impact: `Demonstrates end-to-end engineering ownership and clean UI/API architecture aligned with "${goal}".`,
      readme: `# ShipTrack Workspace\nA full-stack execution hub crafted by ${name} (${stage}).\n\n## Core Stack\n${[...new Set([...userStack, 'REST API'])].map((s) => `- ${s}`).join('\n')}\n\n## Key Capabilities\n- Real-time task tracking with priority scoring\n- Automated progress export for hackathons & team reviews\n- Responsive dark-mode interface deployed on the web`,
    },
    data: {
      title: 'InsightGrid — Interactive Predictive Analytics Explorer',
      difficulty: diffLevel,
      stack: [...new Set([...userStack, 'Python', 'Data Visualization'])].slice(0, 5),
      impact: `Turns raw datasets into decision-ready visual stories—high-signal proof for "${goal}".`,
      readme: `# InsightGrid Explorer\nCreated by ${name} (${stage}) to bridge raw data pipelines with executive visual clarity.\n\n## Tech Stack\n${[...new Set([...userStack, 'Python', 'Charts'])].map((s) => `- ${s}`).join('\n')}\n\n## Features\n- Automated CSV cleaning and anomaly detection\n- Interactive cohort metrics and forecast overlays`,
    },
    cyber: {
      title: 'SentinelScan — Automated Web & API Hygiene Auditor',
      difficulty: diffLevel,
      stack: [...new Set([...userStack, 'HTTP Security', 'CLI / Web UI'])].slice(0, 5),
      impact: `Proves practical defensive security thinking and tooling skills directly tied to "${goal}".`,
      readme: `# SentinelScan Auditor\nSecurity posture analyzer built by ${name} (${stage}).\n\n## Stack\n${[...new Set([...userStack, 'Security Headers'])].map((s) => `- ${s}`).join('\n')}\n\n## Checks\n- Audits CORS, CSP, auth headers, and exposed endpoints\n- Generates prioritized remediation checklists`,
    },
    embedded: {
      title: 'GridSense — Real-Time Edge Telemetry & Alert Console',
      difficulty: diffLevel,
      stack: [...new Set([...userStack, 'MQTT / WebSockets', 'Dashboard UI'])].slice(0, 5),
      impact: `Connects hardware intuition with live cloud visualization—an immediate differentiator for "${goal}".`,
      readme: `# GridSense Telemetry\nHardware-to-cloud monitoring system by ${name} (${stage}).\n\n## Stack\n${[...new Set([...userStack, 'Telemetry API'])].map((s) => `- ${s}`).join('\n')}\n\n## Capabilities\n- Live sensor stream ingestion and threshold anomaly alerts\n- Exportable performance logs for lab & hackathon demos`,
    },
    general: {
      title: 'LaunchPad Studio — Interactive Career & Portfolio Engine',
      difficulty: diffLevel,
      stack: [...new Set([...userStack, 'Git & GitHub', 'Web UI'])].slice(0, 5),
      impact: `Showcases structured problem solving, shipping velocity, and real execution toward "${goal}".`,
      readme: `# LaunchPad Studio\nPortfolio-grade project designed by ${name} (${stage}).\n\n## Stack\n${[...new Set([...userStack, 'GitHub'])].map((s) => `- ${s}`).join('\n')}\n\n## Features\n- Clean modular architecture with live interactive preview\n- Clear problem statement, benchmarks, and setup docs`,
    },
  };

  const isSchoolStage = stage === 'Class 10' || stage === 'Class 12';
  const secondaryTitle = isSchoolStage
    ? 'SmartQuiz Lab — Interactive Concept & Formula Visualizer'
    : 'SkillBridge Radar — Live Resume-to-Role Gap Analyzer';

  const secondaryProject: ProjectBlueprint = {
    title: secondaryTitle,
    difficulty: isSchoolStage ? 'Beginner • 4 Days' : 'Intermediate • 6 Days',
    stack: [...new Set([...userStack, 'JavaScript', 'GitHub Pages'])].slice(0, 4),
    impact: isSchoolStage
      ? 'Great for school tech expos, olympiad portfolios, and demonstrating self-taught initiative.'
      : 'Gives recruiters a live deployed URL that highlights practical product thinking and clean code.',
    readme: `# ${secondaryTitle}\nBuilt by ${name} (${stage}) using ${userStack.join(', ') || 'modern web tools'}.\n\n## Why It Matters\nSolves a real student bottleneck with a fast, interactive interface and clean documentation.`,
  };

  return [primaryByTrack[track], secondaryProject];
}

/**
 * Generates three matched hackathons, competitions, or internships with gap analysis.
 *
 * @param stage - Student education stage.
 * @param track - Classified career track.
 * @param skills - Sanitized student skills.
 * @param goal - Sanitized career goal.
 * @returns Three ranked OpportunityItem entries.
 */
function buildOpportunities(
  stage: EducationStage,
  track: TrackId,
  skills: readonly string[],
  goal: string
): OpportunityItem[] {
  const leadSkill = skills[0] ?? 'your core stack';

  if (stage === 'Class 10' || stage === 'Class 12') {
    return [
      {
        title: 'ATL Tinkering Marathon & Young Innovators Challenge',
        type: 'National Student Innovation Track',
        match: 92,
        deadline: 'Open Now',
        gap: `Excellent fit for ${stage}! Pair ${leadSkill} with a working visual demo to stand out.`,
      },
      {
        title: 'National Computing & STEM Junior Olympiad',
        type: 'Merit Competition',
        match: 85,
        deadline: 'Closes in 18 days',
        gap: 'Dedicate 2 hrs/week to timed logic and algorithmic puzzles to lock in top-tier scores.',
      },
      {
        title: 'High-School Weekend Buildathon — AI for Good',
        type: 'Beginner Hackathon',
        match: 81,
        deadline: 'Closes in 12 days',
        gap: `Build 1 mini project from Project Studio aligned with "${goal}" before registration closes.`,
      },
    ];
  }

  if (stage === 'B.Tech Final Year') {
    return [
      {
        title: 'Product Engineering & AI New Grad Drive 2026',
        type: 'Full-Time Role',
        match: 90,
        deadline: 'Closes in 7 days',
        gap: `Strong alignment with ${leadSkill}. Quantify latency, users, or accuracy metrics on your top 2 repos.`,
      },
      {
        title: 'PromptWars & National Innovation Grand Finale',
        type: 'Flagship Hackathon',
        match: 88,
        deadline: 'Active Sprint',
        gap: 'Winning or placing gives immediate recruiter visibility alongside your placement applications.',
      },
      {
        title: 'High-Growth Startup — Founding / Associate Software Engineer',
        type: 'Off-Campus Full-Time Track',
        match: 83,
        deadline: 'Rolling Applications',
        gap: `Ship a live deployed MVP aligned with "${goal}" and share a 60-second Loom walkthrough.`,
      },
    ];
  }

  const trackLabel: Record<TrackId, string> = {
    ai: 'AI / ML Engineering',
    data: 'Data Science & Analytics',
    cyber: 'Cybersecurity & Cloud',
    embedded: 'Embedded & IoT Systems',
    fullstack: 'Full-Stack Software Engineering',
    general: 'Full-Stack Software Engineering',
  };

  return [
    {
      title: 'PromptWars • CareerOS Challenge (ACE Engineering College)',
      type: 'Flagship Hackathon',
      match: 93,
      deadline: 'Active Sprint',
      gap: `Great match for ${stage}! Showcase your ${leadSkill} implementation and clear problem-to-solution impact.`,
    },
    {
      title: 'Smart India Hackathon (SIH) — Student Innovation Edition',
      type: 'National Hackathon',
      match: 87,
      deadline: 'Closes in 10 days',
      gap: 'Form a balanced 4–6 member squad and prototype a working end-to-end flow before internal screening.',
    },
    {
      title: `${trackLabel[track]} Summer Internship Cohort`,
      type: 'Paid Remote / Hybrid Internship',
      match: stage === 'B.Tech 3rd Year' ? 86 : 79,
      deadline: 'Rolling Applications',
      gap: `Complete 2 deployed builds in Project Studio tied to "${goal}" to push your match past 90%.`,
    },
  ];
}

/**
 * Generates a complete, sanitized PersonaProfile for a custom student input.
 *
 * @param input - Custom student details from the profile creation form.
 * @returns Fully populated PersonaProfile across all four CareerOS modules.
 */
export function generateSmartStudentProfile(input: CustomProfileInput): PersonaProfile {
  const safeName = sanitizePlainText(input.name, INPUT_LIMITS.MAX_NAME_LENGTH) || 'Student';
  const safeGoal =
    sanitizePlainText(input.goal, INPUT_LIMITS.MAX_GOAL_LENGTH) ||
    'Build real-world projects and accelerate career readiness';
  const safeSkills = input.skills
    .map((skill) => sanitizePlainText(skill, INPUT_LIMITS.MAX_SKILL_LENGTH))
    .filter(Boolean)
    .slice(0, INPUT_LIMITS.MAX_SKILLS_COUNT);

  const skills = safeSkills.length > 0 ? safeSkills : ['Problem Solving', 'Git & GitHub'];
  const hours =
    sanitizePlainText(input.hours, INPUT_LIMITS.MAX_HOURS_LENGTH) ||
    getDefaultHoursForStage(input.stage);
  const track = detectTrack(safeGoal, skills);

  return {
    name: safeName,
    stage: input.stage,
    goal: safeGoal,
    hours,
    readiness: computeInitialReadiness(input.stage, skills.length),
    skills,
    tasks: buildTasks(input.stage, track, skills, safeGoal),
    roadmap: buildRoadmap(input.stage, track, skills),
    projects: buildProjects(safeName, input.stage, track, skills, safeGoal),
    opportunities: buildOpportunities(input.stage, track, skills, safeGoal),
    isCustom: true,
  };
}
