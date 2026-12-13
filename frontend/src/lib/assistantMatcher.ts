/**
 * Local FAQ matcher ported from codeon-assistant-chatbox.html + 162 CodeOn FAQs.
 * Provides instant answers offline / during cold starts and injects live CMS numbers.
 */
import faqData from '../data/assistant-faq.json';
import type { SiteData } from './types';

interface Topic {
  id: string;
  keywords: string[];
  phrases: string[];
  reply: string;
  link?: { label: string; url: string };
}

export interface FaqQuestion {
  q: string;
  topic: string;
}

const SLANG: Record<string, string> = faqData.slang;
const TOPICS: Topic[] = faqData.topics as Topic[];
export const STARTERS: { label: string; q: string }[] = faqData.starters;
export const FAQ_QUESTIONS: FaqQuestion[] = faqData.questions;
export const FALLBACK_REPLY: string = faqData.fallback;

function normalize(s: string): string {
  const cleaned = s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((w) => SLANG[w] || w)
    .join(' ');
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = old;
    }
  }
  return row[b.length];
}

const KNOWN_WORDS = new Set<string>();
for (const t of TOPICS) {
  for (const term of [...(t.keywords || []), ...(t.phrases || [])]) {
    for (const w of normalize(term).split(' ')) {
      if (w.length >= 4) KNOWN_WORDS.add(w);
    }
  }
}

function correctTypos(text: string): string {
  return text
    .split(' ')
    .map((word) => {
      if (word.length < 4 || KNOWN_WORDS.has(word)) return word;
      let closest = word;
      let best = Infinity;
      const limit = word.length >= 8 ? 2 : 1;
      for (const candidate of KNOWN_WORDS) {
        if (Math.abs(candidate.length - word.length) > 2 || candidate[0] !== word[0]) continue;
        const d = editDistance(word, candidate);
        if (d <= limit && d < best) {
          best = d;
          closest = candidate;
        }
      }
      return closest;
    })
    .join(' ');
}

function formatLiveTopic(topic: Topic, data?: SiteData): string {
  if (!data) return topic.reply;
  if (topic.id === 'impact') {
    const i = data.impact;
    return (
      `CodeOn has reached (company-reported, non-overlapping figures, updated ${i.last_updated || 'recently'}):\n` +
      `• ${i.schools.toLocaleString()} schools\n` +
      `• ${i.universities.toLocaleString()} universities\n` +
      `• ${i.pupils.toLocaleString()}+ primary & secondary pupils\n` +
      `• ${i.students.toLocaleString()}+ university students`
    );
  }
  if (topic.id === 'partners') {
    const ps = data.partners.items;
    return `CodeOn has ${data.partners.total} past partnerships: ${ps.map((p) => p.name).join(', ')}. These are past partnerships and don't imply ongoing endorsement.`;
  }
  if (topic.id === 'upcoming_events') {
    const upcoming = data.events.filter((e) => e.status === 'Upcoming');
    if (upcoming.length > 0) {
      return `Here are CodeOn's upcoming events:\n` + upcoming.map((e) => `• ${e.title} — ${e.date_str} (${e.location})`).join('\n');
    }
    return 'There are no upcoming events announced right now — new dates are being scoped. Follow CodeOn on X (@CodeOn_UG) or email chapter@codeondigital.com to get notified.';
  }
  return topic.reply;
}

export function matchLocalFaq(message: string, data?: SiteData): { reply: string; links: { label: string; url: string }[] } {
  const q = correctTypos(normalize(message));
  if (!q) return { reply: FALLBACK_REPLY, links: [{ label: 'Contact CodeOn', url: '/contact' }] };
  const qWords = new Set(q.split(' '));
  let bestTopic: Topic | null = null;
  let bestScore = 0;

  for (const topic of TOPICS) {
    let score = 0;
    for (const phrase of topic.phrases || []) {
      const p = correctTypos(normalize(phrase));
      if (p && q.includes(p)) score += 6;
      if (p) {
        const matches = p.split(' ').filter((w) => w.length > 3 && qWords.has(w)).length;
        if (matches >= 2) score += matches;
      }
    }
    for (const kw of topic.keywords || []) {
      const k = correctTypos(normalize(kw));
      if (!k) continue;
      const hit = k.includes(' ')
        ? q.includes(k)
        : new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(q);
      if (hit) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  if (bestScore >= 2 && bestTopic) {
    return {
      reply: formatLiveTopic(bestTopic, data),
      links: bestTopic.link ? [bestTopic.link] : [{ label: 'Contact CodeOn', url: '/contact' }],
    };
  }
  return { reply: FALLBACK_REPLY, links: [{ label: 'Contact CodeOn', url: '/contact' }] };
}
