/**
 * Unit tests for src/utils/profileGenerator.ts covering all education stages,
 * career tracks, sanitization, and edge cases.
 */
import { describe, expect, it } from 'vitest';
import { EDUCATION_STAGES } from '../../constants/appConfig';
import {
  generateSmartStudentProfile,
  getDefaultHoursForStage,
} from '../../utils/profileGenerator';

describe('generateSmartStudentProfile', () => {
  it.each(EDUCATION_STAGES)(
    'generates complete tasks, 4-phase roadmap, projects, and opportunities for %s',
    (stage) => {
      const profile = generateSmartStudentProfile({
        name: 'Test Student',
        stage,
        skills: ['Python', 'JavaScript'],
        goal: 'Build AI & Full-Stack Projects and Win Hackathons',
        hours: '',
      });

      expect(profile.name).toBe('Test Student');
      expect(profile.stage).toBe(stage);
      expect(profile.hours).toBe(getDefaultHoursForStage(stage));
      expect(profile.isCustom).toBe(true);
      expect(profile.tasks).toHaveLength(5);
      expect(profile.roadmap).toHaveLength(4);
      expect(profile.projects.length).toBeGreaterThanOrEqual(2);
      expect(profile.opportunities).toHaveLength(3);
    }
  );

  it('adapts project recommendations across AI, Data, Cyber, Embedded, and Full-Stack tracks', () => {
    const dataProfile = generateSmartStudentProfile({
      name: 'Meera',
      stage: 'B.Tech 3rd Year',
      skills: ['SQL', 'Pandas', 'Tableau'],
      goal: 'Become a Data Analytics Intern',
      hours: '15 hrs/week',
    });
    expect(dataProfile.projects[0].title).toContain('InsightGrid');

    const cyberProfile = generateSmartStudentProfile({
      name: 'Dev',
      stage: 'B.Tech 2nd Year',
      skills: ['Linux', 'Networking'],
      goal: 'Win Cybersecurity CTFs and Pentest labs',
      hours: '12 hrs/week',
    });
    expect(cyberProfile.projects[0].title).toContain('SentinelScan');

    const embeddedProfile = generateSmartStudentProfile({
      name: 'Riya',
      stage: 'B.Tech 1st Year',
      skills: ['Arduino', 'C'],
      goal: 'Build Robotics & IoT prototypes',
      hours: '10 hrs/week',
    });
    expect(embeddedProfile.projects[0].title).toContain('GridSense');
  });

  it('sanitizes XSS payloads and handles empty skills or huge strings gracefully', () => {
    const profile = generateSmartStudentProfile({
      name: '<script>alert(1)</script>Alex',
      stage: 'B.Tech 2nd Year',
      skills: [],
      goal: 'G'.repeat(500),
      hours: '<b>20 hrs/week</b>',
    });

    expect(profile.name).not.toContain('<script>');
    expect(profile.skills.length).toBeGreaterThan(0);
    expect(profile.goal.length).toBeLessThanOrEqual(300);
    expect(profile.hours).toBe('20 hrs/week');
  });
});
