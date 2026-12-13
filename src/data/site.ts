// Central site settings. Edit here; every page reads from this file.
// NAP contact (email, phone) comes from data/business-profile.json so the
// marketing dashboard Publish flow stays the single source for those facts.

import { businessProfile, phoneTelHref } from './businessProfile';

export const site = {
  name: businessProfile.legalName || 'Tech Palm Beaches',
  domain: 'techpalmbeaches.com',
  url: 'https://techpalmbeaches.com',
  // Homepage <title>: leads with the search phrase "AI consultant" (8,100 US searches a month, Dec 2026).
  homeTitle: 'AI Consultant and Custom AI Agents | Tech Palm Beaches',
  tagline: 'Custom AI agents, skills and tools, built for the way your business actually works.',
  // Short version for search result snippets (keep under ~155 characters).
  metaDescription:
    'Custom AI agents, Claude and ChatGPT skills, MCP connectors and AI tools for small businesses and law firms. South Florida, Northern California and remote.',
  alternateName: ['TechPalmBeaches.com'],
    description:
    'Tech Palm Beaches designs and builds custom AI agents, Claude and ChatGPT skills, MCP connectors and automation tools for South Florida and Northern California teams, delivered remotely worldwide.',
  founder: 'Gregg Maynard',
  founderCredential: '30 years in technology and the legal field',
  email: businessProfile.email?.trim() ?? '',
  // Display phone from the profile; `phoneE164` is used for tel: links and structured data. Both may be empty.
  phone: businessProfile.phone?.trim() ?? '',
  phoneE164: phoneTelHref(businessProfile.phone),
  bookingUrl: '', // e.g. a Calendly or Cal.com link. Empty = use the contact form.
  social: {
    linkedin: '',
    github: 'https://github.com/oaklandunited',
  },
};

export const nav = [
  { label: 'Marketplace', href: '/marketplace/' },
  { label: 'Services', href: '/services/' },
  { label: 'Law firms', href: '/for/law-firms/' },
  { label: 'Where we work', href: '/locations/' },
  { label: 'Build log', href: '/build-log/' },
  { label: 'About', href: '/about/' },
  { label: 'FAQ', href: '/faq/' },
];

export const family = [
  { name: 'Capitol CoDesign', url: 'https://capitolcodesign.com', role: 'Parent studio' },
  { name: 'Web Palm Beaches', url: 'https://webpalmbeaches.com', role: 'Web, SEO and AI for Palm Beach County' },
  { name: 'Grand Strand Digital', url: 'https://grandstranddigital.com', role: 'Web, SEO and AI for the Grand Strand' },
];

export type Region = {
  slug: string;
  name: string;
  short: string;
  mode: 'In person + remote' | 'Remote';
  headline: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  areas: string[];
  points: string[];
  lat?: number;
  lng?: number;
};

export const regions: Region[] = [
  {
    slug: 'south-florida',
    name: 'South Florida',
    short: 'Palm Beach, Broward and Miami-Dade',
    mode: 'In person + remote',
    headline: 'Custom AI agents and MCP builds in South Florida',
    seoTitle: 'Custom AI Agents in South Florida',
    metaDescription:
      'Custom AI agents, Claude skills and MCP connectors for South Florida teams, with on-site discovery and build sessions in Palm Beach, Boca Raton and Fort Lauderdale.',
    intro:
      'Home base for specialist AI builds. On-site discovery, agent and MCP workshops, team training and launch support in West Palm Beach, Boca Raton, Fort Lauderdale and across South Florida.',
    areas: ['West Palm Beach', 'Boca Raton', 'Delray Beach', 'Jupiter', 'Lake Worth Beach', 'Fort Lauderdale', 'Miami'],
    points: [
      'In-person discovery workshop at your office',
      'Hands-on team training for the agents and skills we build',
      'Same-week support visits during rollout',
    ],
  },
  {
    slug: 'northern-california',
    name: 'Northern California',
    short: 'Bay Area and beyond',
    mode: 'In person + remote',
    headline: 'Custom AI development in Northern California',
    seoTitle: 'AI Development in Northern California',
    metaDescription: 'Custom AI agents, skills and connectors for Northern California teams: on-site kickoffs by appointment and remote build sprints between visits.',
    intro:
      'Scheduled on-site engagements in Northern California for teams that want a builder in the room for kickoff, workshops and launch.',
    areas: ['San Francisco Bay Area', 'Oakland and the East Bay', 'Silicon Valley', 'Sacramento'],
    points: [
      'On-site kickoff and process mapping, by appointment',
      'Remote build sprints between visits',
      'Pacific-time working hours available',
    ],
  },
  {
    slug: 'remote',
    name: 'Remote, worldwide',
    short: 'Anywhere with a good connection',
    mode: 'Remote',
    headline: 'Remote AI agent and tool development, worldwide',
    seoTitle: 'Remote AI Agent Development, Worldwide',
    metaDescription: 'Custom AI agents, skills and MCP connectors built remotely for clients worldwide, with the same process, documentation and handoff as on-site work.',
    intro:
      'Most of the build happens in code and in your accounts, so location is optional. Remote clients get the same process, the same documentation and the same handoff.',
    areas: ['United States', 'Canada', 'UK and Europe', 'Caribbean', 'Latin America', 'Asia-Pacific'],
    points: [
      'Async-first collaboration with recorded walkthroughs',
      'Secure, scoped access to your systems',
      'Overlap hours agreed at kickoff',
    ],
  },
];

export const categories = {
  agent: { label: 'AI Agents', blurb: 'Autonomous workers that take a goal, use your tools and report back.' },
  skill: { label: 'Skills', blurb: 'Packaged know-how for Claude and other assistants: your SOPs, your voice, your rules.' },
  tool: { label: 'Tools', blurb: 'Focused apps that do one job well, from drafting to extraction.' },
  integration: { label: 'Connectors', blurb: 'MCP servers and APIs that plug AI into the systems you already use.' },
  service: { label: 'Fixed-fee services', blurb: 'Audits, workshops and sprints with a clear scope and price.' },
} as const;

export type CategoryKey = keyof typeof categories;
