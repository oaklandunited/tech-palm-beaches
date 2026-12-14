// Frequently asked questions. Answers are trusted HTML written by the site owner.
// Keep the copy rules in AGENTS.md: no em dashes, never "attorney" for Gregg, no guaranteed results.

export type Faq = { id: string; q: string; a: string; home?: boolean };
export type FaqGroup = { id: string; title: string; items: Faq[] };

export const faqGroups: FaqGroup[] = [
  {
    id: 'working-together',
    title: 'Working together',
    items: [
      {
        id: 'what-do-you-build',
        q: 'What exactly does Tech Palm Beaches build?',
        a: '<p>Custom AI that does real work inside your business: <strong>agents</strong> that take a goal and use your tools, <strong>skills</strong> that teach Claude, ChatGPT and other assistants your processes, <strong>connectors</strong> (MCP servers) that link AI to systems it cannot reach today, and focused <strong>tools</strong> for jobs like document extraction or review replies. Browse examples in the <a href="/marketplace/">marketplace</a>.</p>',
        home: true,
      },
      {
        id: 'how-does-it-start',
        q: 'How does a project start?',
        a: '<ol><li>A free 30-minute scoping call to find the work worth automating.</li><li>A written, fixed quote with scope, timeline and what success looks like.</li><li>Short build sprints in your accounts, tested on your real data.</li><li>Launch with human review first, then more autonomy as trust is earned.</li><li>An optional care plan to keep it tuned.</li></ol><p><a href="/contact/">Start with a scoping call</a>.</p>',
        home: true,
      },
      {
        id: 'how-long',
        q: 'How long does a typical build take?',
        a: '<p>Most marketplace builds go live in one to five weeks; each listing shows its delivery time. Custom work gets a timeline in your quote before anything starts.</p>',
      },
      {
        id: 'technical-staff',
        q: 'Do we need technical staff to use what you build?',
        a: '<p>No. Builds connect to the tools you already pay for, and every handoff includes a plain-English runbook, a recorded walkthrough and team training.</p>',
      },
      {
        id: 'who-builds',
        q: 'Will I work with the person who builds it?',
        a: '<p>Yes. Tech Palm Beaches is builder-led: you talk directly with the person designing and building your project, from scoping call to launch.</p>',
      },
    ],
  },
  {
    id: 'pricing',
    title: 'Pricing and payment',
    items: [
      {
        id: 'how-priced',
        q: 'How is pricing set?',
        a: '<p>Every build gets a fixed quote before work starts. Marketplace listings show a starting price; your final price depends on the systems involved and how much is tailored. Ongoing support is a simple monthly care plan or retainer.</p>',
        home: true,
      },
      {
        id: 'how-pay',
        q: 'How do I pay?',
        a: '<p>Listings marked <strong>Buy now</strong> use secure Stripe checkout. Custom builds are invoiced on the schedule in your quote.</p>',
      },
      {
        id: 'ongoing-costs',
        q: 'What ongoing costs should I expect?',
        a: '<p>AI services charge for usage, and some builds rely on software subscriptions you may already have. We estimate those costs in your quote so there are no surprises. Care plans are optional.</p>',
      },
      {
        id: 'not-working',
        q: 'What if it does not work as expected after launch?',
        a: '<p>Builds include a tuning period after launch, and your quote spells out what "done" means. We test against your real examples before go-live so problems surface early.</p>',
      },
    ],
  },
  {
    id: 'data-security',
    title: 'Ownership, data and security',
    items: [
      {
        id: 'who-owns',
        q: 'Who owns what you build?',
        a: '<p>You do. Code lives in your GitHub account, skills and agents run in your accounts, and documentation is written so you or any developer can maintain it.</p>',
      },
      {
        id: 'data',
        q: 'What happens to our data?',
        a: '<p>Data stays in your systems wherever possible. We use business-grade AI services and settings that do not use your data to train models, give every build only the access it needs, and document where data flows so you can review it. Access can be revoked at any time.</p>',
        home: true,
      },
      {
        id: 'agent-safety',
        q: 'How do you keep AI agents safe?',
        a: '<p>Least-privilege access, human approval for sensitive actions, logs of what each agent did, and testing against prompt injection, where hidden instructions in emails or documents try to steer an agent. Already running AI tools? <a href="/contact/">Ask about a security review</a>.</p>',
      },
      {
        id: 'which-models',
        q: 'Which AI models and platforms do you use?',
        a: '<p>The right one for the job, including Claude and ChatGPT. Builds use open standards such as the Model Context Protocol and Agent Skills, so you can switch providers later without starting over.</p>',
      },
    ],
  },
  {
    id: 'regulated',
    title: 'Law firms and regulated work',
    items: [
      {
        id: 'legal-advice',
        q: 'Do you give legal advice?',
        a: '<p>No. Tech Palm Beaches builds technology. Tools for law firms support the firm\'s licensed lawyers, who review the output and remain responsible for the work. Our background of 30 years in technology and the legal field shapes how we build, not what we advise.</p>',
      },
      {
        id: 'ethics-rules',
        q: 'Can AI tools for law firms fit professional ethics rules?',
        a: '<p>They can be designed for it. Builds for firms include attorney review steps, confidentiality controls, client-consent language for the firm to review, and audit logs, in line with published bar guidance on generative AI. Each firm decides how the rules apply to its practice.</p>',
      },
      {
        id: 'healthcare-finance',
        q: 'Do you work with healthcare, finance or other regulated businesses?',
        a: '<p>Yes. At scoping we identify your obligations and choose vendors and settings to match, for example services that will sign the agreements your rules require. Your compliance advisors make the final call.</p>',
      },
    ],
  },
  {
    id: 'location',
    title: 'Locations and partners',
    items: [
      {
        id: 'in-person',
        q: 'Do you work in person or remotely?',
        a: '<p>Both. In person in South Florida and Northern California by appointment, and remotely for clients anywhere. See <a href="/locations/">where we work</a>.</p>',
      },
      {
        id: 'agencies',
        q: 'Do you work with agencies and consultancies?',
        a: '<p>Yes. Web, marketing and IT firms can bring us in behind the scenes, white-label or by referral. Details are on the <a href="/services/">services page</a>.</p>',
      },
      {
        id: 'sister-brands',
        q: 'How is Tech Palm Beaches related to Web Palm Beaches and Grand Strand Digital?',
        a: '<p>They are sister studios in the <a href="https://capitolcodesign.com" rel="noopener">Capitol CoDesign</a> family, not the same company. <a href="https://webpalmbeaches.com" rel="noopener">Web Palm Beaches</a> covers web design, SEO and AI consulting for Palm Beach County cities. <a href="https://grandstranddigital.com" rel="noopener">Grand Strand Digital</a> covers web, SEO and AI for the Myrtle Beach / Grand Strand market. Tech Palm Beaches is the specialist for custom AI agents, Claude skills, MCP connectors and productized builds.</p>',
      },
    ],
  },
  {
    id: 'post-quantum',
    title: 'Post-quantum security',
    items: [
      {
        id: 'harvest-now-decrypt-later',
        q: 'What is "harvest now, decrypt later"?',
        a: '<p>Attackers can copy encrypted data today, from a breach or by intercepting traffic, and store it until a quantum computer can unlock it. Data that only needs to stay private for a few months is not at much risk. Client files, health records, contracts and trade secrets that must stay confidential for ten years or more are. See our <a href="/quantum/">Quantum Ready</a> hub.</p>',
      },
      {
        id: 'when-quantum',
        q: 'When will quantum computers break today\'s encryption?',
        a: '<p>Nobody knows, and estimates differ. What is fixed are the deadlines. <a href="https://www.federalregister.gov/documents/2026/06/25/2026-12909/securing-the-nation-against-advanced-cryptographic-attacks" rel="noopener">Executive Order 14412</a> (June 2026) gives federal agencies until December 31, 2030 to move their most sensitive systems to post-quantum encryption, and until December 31, 2031 for post-quantum authentication. We plan against several dates rather than betting on one prediction.</p>',
      },
      {
        id: 'not-a-contractor',
        q: 'Does this matter if we don\'t work with the federal government?',
        a: '<p>It matters most if you hold data that must stay private for years. Federal rules also spread outward: the same order directs federal contractors to meet the post-quantum standards by the end of 2030, and large clients, insurers and auditors tend to pass those expectations on to their vendors.</p>',
      },
      {
        id: 'what-is-cbom',
        q: 'What is a cryptographic bill of materials (CBOM)?',
        a: '<p>A structured list of every algorithm, key, certificate and protocol your systems use, and where each one lives. It is the starting point for any migration plan. We deliver it in the CycloneDX 1.6 standard, so auditors and security tools can read it. Our <a href="/marketplace/cryptographic-inventory-agent/">Cryptographic Inventory Agent</a> builds and updates it for you.</p>',
      },
      {
        id: 'replace-everything',
        q: 'Do we have to replace all our encryption at once?',
        a: '<p>No. The usual order is:</p><ol><li>Find what you use.</li><li>Protect data in transit first, with hybrid key exchange that pairs a proven algorithm with the new ML-KEM standard.</li><li>Move signatures and certificates as your vendors support the new standards.</li></ol><p>Symmetric encryption such as AES-256 is not the main concern.</p>',
      },
      {
        id: 'pqc-legal-advice',
        q: 'Is your post-quantum work legal advice?',
        a: '<p>No. We assess and build the technology. Where contracts, retention rules or regulations are involved, we prepare the facts and checklists for your counsel to review.</p>',
      },
    ],
  },
];

export const homeFaqs = faqGroups.flatMap((g) => g.items).filter((f) => f.home);

export const faqSchema = (items: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() },
  })),
});

export const postQuantumFaqs = faqGroups.find((g) => g.id === 'post-quantum')!.items;
