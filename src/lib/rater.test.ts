import { describe, expect, it } from 'vitest';
import { assess, emptyProfile, demo } from './rater';

describe('profile writing checks', () => {
  it('does not score blank or whitespace text', () => {
    const result = assess({ ...emptyProfile, headline: '   ' }, 'frontend');
    expect(result.score).toBeNull();
    expect(result.edits.map(({ field }) => field)).toEqual(['headline', 'experience', 'about']);
  });
  it('raises impact when real action and scope are added', () => {
    const before = assess(demo, 'frontend');
    const after = assess({ ...demo, experience: 'Built a dashboard used by 30 people and reduced response time by 24%.\nDesigned and shipped a shorter onboarding flow, which helped reduce drop-off.' }, 'frontend');
    expect(after.score!).toBeGreaterThan(before.score!);
    expect(after.metrics[2].score).toBe(100);
  });
  it('uses word boundaries rather than substring or repetition', () => {
    const result = assess({ ...emptyProfile, headline: 'MySQL React React unrelated' }, 'custom', 'SQL, React, react, SQL');
    expect(result.matched).toEqual(['React']);
    expect(result.metrics[1].score).toBe(63);
  });
  it('changes the fit score with the target role', () => {
    expect(assess(demo, 'frontend').metrics[1].score!).toBeGreaterThan(assess(demo, 'data').metrics[1].score!);
  });
  it('omits fit and reweights when no custom terms are given', () => {
    const result = assess(demo, 'custom', ', ,');
    expect(result.metrics[1].score).toBeNull();
    expect(result.score).toBe(Math.round((result.metrics[0].score! + result.metrics[2].score!) / 2));
  });
  it('does not treat a calendar year or standalone repetition as evidence', () => {
    const result = assess({ ...emptyProfile, experience: 'Built a dashboard in 2025. 15%\n2024 to 2025.' }, 'frontend');
    expect(result.metrics[2].score).toBe(25);
  });
  it('caps weighted score, limits edits to three, and handles long input', () => {
    const result = assess({ ...demo, experience: 'Built an app and improved efficiency by 80% for 25 users.\n'.repeat(5000) }, 'frontend');
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.edits.length).toBeLessThanOrEqual(3);
  });
});
