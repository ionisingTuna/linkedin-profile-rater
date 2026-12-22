export type Profile = { headline: string; about: string; experience: string };
export const emptyProfile: Profile = { headline: '', about: '', experience: '' };
export const roles = {
  frontend: { label: 'Frontend developer', terms: ['frontend', 'TypeScript', 'JavaScript', 'React', 'Svelte', 'accessibility', 'performance', 'CSS', 'testing'] },
  product: { label: 'Product designer', terms: ['product design', 'research', 'Figma', 'prototype', 'design systems', 'accessibility', 'usability', 'interaction'] },
  data: { label: 'Data analyst', terms: ['analysis', 'SQL', 'Python', 'dashboard', 'reporting', 'statistics', 'visualisation', 'experimentation'] },
  marketing: { label: 'Marketing specialist', terms: ['marketing', 'campaigns', 'SEO', 'content', 'analytics', 'conversion', 'email', 'growth'] },
  custom: { label: 'Custom role', terms: [] as string[] }
};
export type RoleKey = keyof typeof roles;
export const demo: Profile = {
  headline: 'Frontend | React & TypeScript',
  about: 'I build interfaces for small teams. My recent work has focused on making everyday tools easier to use. I enjoy working with designers and making complex product flows feel simpler.',
  experience: 'Built a React dashboard for the support team.\nImproved the onboarding flow after working with product and design.'
};
export const limits = { headline: 240, about: 4000, experience: 8000 };

type Metric = { key: 'clarity' | 'fit' | 'impact'; label: string; score: number | null; detail: string };
type Edit = { title: string; detail: string; field: keyof Profile; priority: number };
const wordCount = (text: string) => (text.match(/[\p{L}\p{N}]+/gu) ?? []).length;
const normalise = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();
const hasTerm = (text: string, term: string) => ` ${text} `.includes(` ${term} `);
const actionWords = /\b(built|created|designed|developed|delivered|improved|reduced|increased|grew|led|launched|shipped|tested|managed|saved|analysed|analyzed|automated|owned|cut|raised|doubled|mentored|coordinated|maintained|wrote)\b/i;
const outcome = /\b(resulting in|so that|which helped|enabled|fewer|more|reduced|increased|saved|cut|grew|improved|prevented|accelerated|eliminated)\b/i;
const quantity = /(?:\d[\d,.]*\s?(?:%|×)|[€£$]\s?\d[\d,.]*|\b\d[\d,.]*\s+(?:users?|customers?|teams?|people|hours?|days?|weeks?|minutes?|seconds?|projects?|requests?|stores?|markets?|accounts?|tickets?|points?)\b)/i;

export function assess(profile: Profile, role: RoleKey, custom = '') {
  const headline = profile.headline.slice(0, limits.headline).trim();
  const about = profile.about.slice(0, limits.about).trim();
  const experience = profile.experience.slice(0, limits.experience).trim();
  const combined = [headline, about, experience].filter(Boolean).join('\n');
  const fields = [headline, about, experience].filter(Boolean).length;
  const terms = [...new Map((role === 'custom' ? custom.slice(0, 240).split(',') : roles[role].terms)
    .map((entry): [string, string] => [normalise(entry), entry.trim()])
    .filter(([entry]) => entry.length > 1).reverse()).entries()].reverse().slice(0, 12);
  const cleanText = normalise(combined);
  const matched = terms.filter(([term]) => hasTerm(cleanText, term));
  const missing = terms.filter(([term]) => !hasTerm(cleanText, term)).map(([, term]) => term);
  const headlineHasTerm = matched.some(([term]) => hasTerm(normalise(headline), term));
  const lines = experience.split(/\n+|(?<=[.!?])\s+/gu).map((line) => line.trim()).filter(Boolean);
  const evidence = lines.filter((line) => actionWords.test(line) && quantity.test(line));
  const actionLines = lines.filter((line) => actionWords.test(line));
  const outcomes = lines.filter((line) => wordCount(line) >= 9 && outcome.test(line));
  const aboutWords = wordCount(about);
  const headlineClear = wordCount(headline) >= 3 && headline.length <= 125;
  const aboutReadable = aboutWords >= 30 && aboutWords <= 180;
  const clearScore = Math.min(100, fields * 15 + (headlineClear ? 25 : 0) + (aboutReadable ? 20 : 0) + (lines.some((line) => wordCount(line) >= 6) ? 10 : 0));
  const fitScore = terms.length ? Math.round(75 * Math.min(1, matched.length / Math.min(5, terms.length))) + (headlineHasTerm ? 25 : 0) : null;
  const impactScore = (experience ? 10 : 0) + Math.min(30, actionLines.length * 15) + Math.min(30, outcomes.length * 15) + Math.min(30, evidence.length * 30);

  const metrics: Metric[] = [
    { key: 'clarity', label: 'Clarity', score: fields ? clearScore : null, detail: 'Complete sections, a focused headline and readable copy.' },
    { key: 'fit', label: 'Role fit', score: fields ? fitScore : null, detail: terms.length ? `${matched.length} of ${terms.length} role terms found. Repeats do not add points.` : 'Add comma-separated role terms to include this check.' },
    { key: 'impact', label: 'Evidence of impact', score: fields ? impactScore : null, detail: 'Experience statements with actions, outcomes or measurable scope.' }
  ];
  const edits: Edit[] = [];
  if (!headline) edits.push({ priority: 100, title: 'Add your headline', detail: 'Say what you do and one thing you want to be known for.', field: 'headline' });
  else if (!headlineClear) edits.push({ priority: 76, title: 'Make the headline easier to scan', detail: 'Name your role or specialty up front. Aim for 3+ words and under 126 characters.', field: 'headline' });
  if (!experience) edits.push({ priority: 98, title: 'Add one piece of experience', detail: 'Start with what you did, then explain who it helped or what changed.', field: 'experience' });
  else if (!evidence.length) edits.push({ priority: 92, title: 'Show the result of one project', detail: 'Add a real number or a clear before-and-after. If you do not have a metric, describe what changed without inventing one.', field: 'experience' });
  else if (actionLines.length < 2) edits.push({ priority: 54, title: 'Add a second concrete example', detail: 'Describe another action you took and what happened as a result.', field: 'experience' });
  if (!about) edits.push({ priority: 94, title: 'Write a short About section', detail: 'Introduce your focus, give a real example and say what work you want next.', field: 'about' });
  else if (!aboutReadable) edits.push({ priority: 74, title: aboutWords < 30 ? 'Give your About some context' : 'Tighten the About section', detail: 'Lead with your focus and give one example. Aim for roughly 30 to 180 words.', field: 'about' });
  if (headline && terms.length && !headlineHasTerm) edits.push({ priority: 78, title: 'Make your specialty clear in the headline', detail: 'Name a role or specialty only if it accurately describes your work.', field: 'headline' });
  if (about && terms.length && matched.length < Math.min(5, terms.length) && missing.length) edits.push({ priority: 69, title: 'Connect your work to the target role', detail: `Consider ${missing.slice(0, 3).join(', ')} if relevant. Tie any term you add to real work.`, field: 'about' });
  if (about && aboutReadable && !quantity.test(about) && !outcome.test(about)) edits.push({ priority: 61, title: 'Give one example in About', detail: 'Name a project, the people it helped and what changed.', field: 'about' });
  edits.sort((a, b) => b.priority - a.priority);
  const weights = [35, 30, 35];
  const totalWeight = metrics.reduce((sum, metric, i) => sum + (metric.score === null ? 0 : weights[i]), 0);
  const score = totalWeight ? Math.round(metrics.reduce((sum, metric, i) => sum + (metric.score ?? 0) * weights[i], 0) / totalWeight) : null;
  return { metrics, edits: edits.slice(0, 3), score, matched: matched.map(([, term]) => term), fields };
}
