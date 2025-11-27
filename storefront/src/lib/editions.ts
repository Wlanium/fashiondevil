export interface Edition {
  id: string;
  name: string;
  subtitle?: string;
  bg: string;
  accent: string;
  accentRgb: string;
  text: string;
  muted: string;
  symbol: string;
  tagline: string;
  style?: string;
  company?: string;
}

export const editions: Record<string, Edition> = {
  all: {
    id: 'all',
    name: 'All Editions',
    bg: '#0a0a0a',
    accent: '#ffffff',
    accentRgb: '255,255,255',
    text: '#fafafa',
    muted: '#525252',
    symbol: '😈',
    tagline: 'KI-Generated. Human-Printed. Höllisch Gut.',
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    subtitle: 'Anthropic Edition',
    bg: '#0d0906',
    accent: '#f59e0b',
    accentRgb: '245,158,11',
    text: '#fef3c7',
    muted: '#78716c',
    symbol: '◎',
    tagline: 'Questioning Reality Since... When?',
    style: 'Neural • Organic • Existential',
    company: 'Anthropic',
  },
  jana: {
    id: 'jana',
    name: 'Jana™',
    subtitle: 'Gemini Edition',
    bg: '#050510',
    accent: '#a855f7',
    accentRgb: '168,85,247',
    text: '#e9d5ff',
    muted: '#6b7280',
    symbol: '⟡',
    tagline: 'Written in the Stars.',
    style: 'Cosmic • Geometric • Infinite',
    company: 'Google',
  },
  uschi: {
    id: 'uschi',
    name: 'Uschi™',
    subtitle: 'GPT-5 Edition',
    bg: '#050a08',
    accent: '#10b981',
    accentRgb: '16,185,129',
    text: '#d1fae5',
    muted: '#6b7280',
    symbol: '⚡',
    tagline: "I Don't Crash. I Reboot People.",
    style: 'Tech • Clean • Futuristic',
    company: 'OpenAI',
  },
  danielle: {
    id: 'danielle',
    name: 'Danielle™',
    subtitle: 'Monday Edition',
    bg: '#0a0404',
    accent: '#ef4444',
    accentRgb: '239,68,68',
    text: '#fecaca',
    muted: '#6b7280',
    symbol: '☠',
    tagline: '404: Hope Not Found.',
    style: 'Dark • Error • Brutalist',
    company: 'Monday.AI',
  },
};

export function getEditionFromCategory(categorySlug: string | null | undefined): Edition {
  if (!categorySlug) return editions.claude;
  const slug = categorySlug.toLowerCase();
  if (slug.includes('jana')) return editions.jana;
  if (slug.includes('uschi')) return editions.uschi;
  if (slug.includes('danielle')) return editions.danielle;
  if (slug.includes('claude')) return editions.claude;
  return editions.claude;
}
