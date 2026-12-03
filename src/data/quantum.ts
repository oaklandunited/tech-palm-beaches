// Quantum Ready microsite (/quantum/): shared navigation, sources and content.
// Copy rules from AGENTS.md apply: no em dashes, no guaranteed results, never legal advice.
import type { Faq } from './faq';

export const qr = {
  name: 'Quantum Ready',
  byline: 'by Tech Palm Beaches',
  base: '/quantum/',
  cta: '/contact/?interest=quantum',
};

export const qrNav = [
  { href: '/quantum/', label: 'Overview' },
  { href: '/quantum/threat/', label: 'The threat' },
  { href: '/quantum/deadlines/', label: 'Deadlines' },
  { href: '/quantum/services/', label: 'Services' },
  { href: '/quantum/industries/', label: 'Industries' },
  { href: '/quantum/readiness-check/', label: 'Readiness check' },
  { href: '/quantum/faq/', label: 'FAQ' },
];

export const SRC = {
  eo: { label: 'Executive Order 14412, Federal Register (June 25, 2026)', url: 'https://www.federalregister.gov/documents/2026/06/25/2026-12909/securing-the-nation-against-advanced-cryptographic-attacks' },
  nist: { label: 'NIST Post-Quantum Cryptography Standardization (FIPS 203, 204, 205)', url: 'https://csrc.nist.gov/pqc-standardization' },
  fips203: { label: 'NIST FIPS 203, Module-Lattice-Based Key-Encapsulation Mechanism Standard', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
  cnsa: { label: 'NSA, Announcing the Commercial National Security Algorithm Suite 2.0 (CNSA 2.0)', url: 'https://media.defense.gov/2022/Sep/07/2003071834/-1/-1/0/CSA_CNSA_2.0_ALGORITHMS_.PDF' },
  cnsaFaq: { label: 'NSA, CNSA 2.0 and Quantum Computing FAQ', url: 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF' },
  cdx: { label: 'CycloneDX, cryptographic asset use cases (CBOM)', url: 'https://cyclonedx.org/use-cases/cryptographic-algorithm/' },
};

export const milestones = [
  { when: 'Aug 2024', what: 'NIST publishes the first post-quantum standards: FIPS 203, 204 and 205.', src: SRC.nist.url, tone: 'palm' },
  { when: '2030', what: 'NSA CNSA 2.0: software signing and network equipment move exclusively to quantum-resistant algorithms.', src: SRC.cnsa.url, tone: 'lagoon' },
  { when: 'Dec 31, 2030', what: 'Executive Order 14412: federal agencies’ most sensitive systems on post-quantum encryption. Federal contractors meet the standards by the end of 2030.', src: SRC.eo.url, tone: 'sun' },
  { when: 'Dec 31, 2031', what: 'Executive Order 14412: post-quantum authentication across those systems.', src: SRC.eo.url, tone: 'sun' },
  { when: '2033', what: 'NSA CNSA 2.0: web browsers, servers, cloud services and operating systems.', src: SRC.cnsa.url, tone: 'lagoon' },
];

export const cnsaTable = [
  { cat: 'Software and firmware signing', prefer: '2025', only: '2030' },
  { cat: 'Web browsers, servers and cloud services', prefer: '2025', only: '2033' },
  { cat: 'Traditional networking (VPNs, routers)', prefer: '2026', only: '2030' },
  { cat: 'Operating systems', prefer: '2027', only: '2033' },
];

export const algorithms = [
  { today: 'RSA, Diffie-Hellman and elliptic-curve key exchange (ECDH, X25519)', use: 'Setting up encrypted connections: websites, VPNs, email, APIs', impact: 'Broken by a large enough quantum computer', status: 'broken', next: 'ML-KEM (FIPS 203), usually paired with X25519 as a hybrid' },
  { today: 'RSA and elliptic-curve signatures (ECDSA, Ed25519)', use: 'Certificates, code signing, logins, document signing', impact: 'Broken by a large enough quantum computer', status: 'broken', next: 'ML-DSA (FIPS 204), or SLH-DSA (FIPS 205) as a conservative backup' },
  { today: 'AES-128', use: 'Encrypting stored files and data in transit', impact: 'Weakened, but not broken', status: 'weakened', next: 'AES-256' },
  { today: 'AES-256, SHA-384, SHA-512', use: 'Encrypting and fingerprinting data', impact: 'Considered safe', status: 'safe', next: 'No change needed' },
];

export const industries = [
  {
    id: 'law',
    icon: 'scale',
    name: 'Law firms',
    data: 'Privileged communications, estate plans, settlement terms, deal documents and client files.',
    why: 'Much of it has to stay confidential long after a matter closes, and clients increasingly ask how their files are protected.',
    first: ['Map where client files live: practice management, document storage, email and file sharing', 'Ask those vendors for their post-quantum plans', 'Protect remote access and file-sharing connections with hybrid key exchange'],
    offer: 'pqc-readiness-audit',
  },
  {
    id: 'healthcare',
    icon: 'shield',
    name: 'Healthcare practices',
    data: 'Patient records, imaging, billing and insurance data.',
    why: 'Health records stay sensitive for a lifetime, and they flow between many systems and vendors.',
    first: ['List every system and vendor that stores or moves patient data', 'Check the EHR and billing vendors’ post-quantum roadmaps', 'Harden the connectors and APIs your own staff and AI tools use'],
    offer: 'cryptographic-inventory-agent',
  },
  {
    id: 'finance',
    icon: 'layers',
    name: 'Financial and insurance firms',
    data: 'Account data, underwriting files, long-term contracts and transaction records.',
    why: 'Long-lived contracts and customer data, plus regulators and partners who expect a documented plan.',
    first: ['Build a cryptographic inventory of client-facing systems', 'Score vendors with a standard post-quantum questionnaire', 'Prioritize systems that hold long-lived customer data'],
    offer: 'pqc-policy-vendor-skill-pack',
  },
  {
    id: 'contractors',
    icon: 'globe',
    name: 'Government contractors',
    data: 'Controlled information, contract data and systems that connect to federal agencies.',
    why: 'Executive Order 14412 directs federal contractors to meet the post-quantum standards by the end of 2030.',
    first: ['Produce a cryptographic bill of materials (CBOM) in the CycloneDX 1.6 standard', 'Map each system to the federal and NSA timelines', 'Plan certificate and signing changes with your vendors'],
    offer: 'cryptographic-inventory-agent',
  },
  {
    id: 'software',
    icon: 'code',
    name: 'Software and AI teams',
    data: 'Customer data moving through your product, your APIs, and the AI agents and MCP connectors you run.',
    why: 'Your customers will ask about your plan, and connectors between agents and data are new, fast-growing attack surfaces.',
    first: ['Scan your repositories and containers for vulnerable algorithms', 'Turn on hybrid post-quantum TLS where your stack supports it', 'Give every agent and connector its own scoped, rotating credentials'],
    offer: 'quantum-safe-connector-hardening',
  },
];

export const checklist = [
  'We have a list of the systems that hold our most sensitive data.',
  'We know how long each kind of data must stay confidential.',
  'We know which vendors handle our encryption (email, file sharing, VPN, website, apps).',
  'Our website and public apps use TLS 1.3.',
  'We have asked our key vendors for their post-quantum plans.',
  'We keep an inventory of our certificates and when they expire.',
  'Our AI agents and connectors use their own credentials, not shared admin keys.',
  'One person owns decisions about encryption in our company.',
  'Our contracts with major vendors mention encryption standards.',
  'We have a plan or budget for post-quantum changes.',
];

export const extraFaqs: Faq[] = [
  {
    id: 'hybrid-key-exchange',
    q: 'What is hybrid key exchange?',
    a: '<p>It combines a proven classical algorithm (usually X25519) with the new ML-KEM standard when two systems set up an encrypted connection. An attacker would have to break both, so you are protected against future quantum attacks without giving up today’s proven protection.</p>',
  },
  {
    id: 'performance',
    q: 'Will post-quantum encryption slow our systems down?',
    a: '<p>The new keys and messages are larger, so connection setup carries a little more data. For most business systems the difference is hard to notice. We measure it on your systems before and after any change.</p>',
  },
  {
    id: 'it-provider',
    q: 'Can you work alongside our IT provider or software vendors?',
    a: '<p>Yes. Most of the work is finding what you use and getting clear answers from vendors. We hand your IT provider a prioritized plan they can carry out, or we build the changes ourselves where that makes sense.</p>',
  },
  {
    id: 'how-long-audit',
    q: 'How long does a readiness audit take?',
    a: '<p>The report arrives within 15 business days of the discovery session. An automated inventory, if you add one, usually delivers a first result in two to three weeks.</p>',
  },
];

export const glossary = [
  { term: 'CRQC', def: 'Cryptographically relevant quantum computer: one large and reliable enough to break today’s public-key encryption. None is known to exist yet.' },
  { term: 'Harvest now, decrypt later', def: 'Copying encrypted data today to unlock it once a CRQC exists.' },
  { term: 'Post-quantum cryptography (PQC)', def: 'Encryption and signature methods designed to resist both quantum and classical computers. They run on ordinary computers.' },
  { term: 'ML-KEM (FIPS 203)', def: 'The NIST standard for setting up shared keys, derived from CRYSTALS-Kyber.' },
  { term: 'ML-DSA (FIPS 204)', def: 'The main NIST standard for digital signatures, derived from CRYSTALS-Dilithium.' },
  { term: 'SLH-DSA (FIPS 205)', def: 'A hash-based signature standard, derived from SPHINCS+, used as a conservative backup.' },
  { term: 'Hybrid key exchange', def: 'Using a classical and a post-quantum algorithm together, so a connection stays safe if either holds.' },
  { term: 'CBOM', def: 'Cryptographic bill of materials: a structured list of the algorithms, keys, certificates and protocols a system uses.' },
  { term: 'CycloneDX', def: 'An open standard for bills of materials. Version 1.6 added cryptographic assets.' },
  { term: 'CNSA 2.0', def: 'The NSA’s quantum-resistant algorithm suite and transition timeline for national security systems.' },
  { term: 'Mosca’s inequality', def: 'If data’s required secrecy period plus your migration time is longer than the time until a CRQC arrives, the data is already at risk.' },
  { term: 'Crypto-agility', def: 'Building systems so algorithms can be swapped without rewriting everything.' },
  { term: 'mTLS', def: 'Mutual TLS: both sides of a connection prove their identity with certificates, not just the server.' },
];
