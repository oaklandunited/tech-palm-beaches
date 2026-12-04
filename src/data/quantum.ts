// Quantum Ready microsite (/quantum/): shared navigation, sources and content.
// Copy rules from AGENTS.md apply: no em dashes, no guaranteed results, never legal advice.
import type { Faq } from './faq';

export const qr = {
  name: 'Quantum Ready',
  byline: 'by Tech Palm Beaches',
  base: '/quantum/',
  cta: '/contact/?interest=quantum',
  // The domain check runs on its own subdomain (checker/ folder in this repo).
  checkerUrl: (import.meta.env.PUBLIC_CHECKER_URL as string | undefined) ?? 'https://checker.techpalmbeaches.com/',
};

export const qrNav = [
  { href: '/quantum/', label: 'Overview' },
  { href: '/quantum/threat/', label: 'The threat' },
  { href: '/quantum/deadlines/', label: 'Deadlines' },
  { href: '/quantum/services/', label: 'Services' },
  { href: '/quantum/industries/', label: 'Industries' },
  { href: '/quantum/readiness-check/', label: 'Readiness check' },
  { href: '/quantum/domain-check/', label: 'Domain check' },
  { href: '/quantum/vendor-questions/', label: 'Vendor questions' },
  { href: '/quantum/samples/', label: 'Samples' },
  { href: '/quantum/faq/', label: 'FAQ' },
];

export const SRC = {
  eo: { label: 'Executive Order 14412, Federal Register (June 25, 2026)', url: 'https://www.federalregister.gov/documents/2026/06/25/2026-12909/securing-the-nation-against-advanced-cryptographic-attacks' },
  nist: { label: 'NIST Post-Quantum Cryptography Standardization (FIPS 203, 204, 205)', url: 'https://csrc.nist.gov/pqc-standardization' },
  fips203: { label: 'NIST FIPS 203, Module-Lattice-Based Key-Encapsulation Mechanism Standard', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
  cnsa: { label: 'NSA, Announcing the Commercial National Security Algorithm Suite 2.0 (CNSA 2.0)', url: 'https://media.defense.gov/2022/Sep/07/2003071834/-1/-1/0/CSA_CNSA_2.0_ALGORITHMS_.PDF' },
  cnsaFaq: { label: 'NSA, CNSA 2.0 and Quantum Computing FAQ', url: 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF' },
  nsaQkd: { label: 'NSA, Post-Quantum Cybersecurity Resources (quantum key distribution guidance)', url: 'https://www.nsa.gov/Cybersecurity/Post-Quantum-Cybersecurity-Resources/' },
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
    id: 'ml-kem',
    q: 'What is ML-KEM?',
    a: '<p>ML-KEM is the post-quantum key-establishment method that NIST standardized in <a href="https://csrc.nist.gov/pubs/fips/203/final" rel="noopener">FIPS 203</a> in August 2024. It lets two systems agree on an encryption key in a way quantum computers are not expected to break. On the web it is paired with today\'s X25519 method as X25519MLKEM768, so a connection stays protected even if one of the two is ever broken. Our <a href="/quantum/domain-check/">domain check</a> tests whether a website accepts it.</p>',
  },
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

// ---------- Vendor question generator ----------
export const vendorCore = [
  'Do you have a published roadmap for adopting the NIST post-quantum standards (FIPS 203, 204 and 205)? If so, please share it.',
  'Does your service support hybrid post-quantum key exchange (for example X25519MLKEM768) for connections to and from our account today? If not, when do you expect to?',
  'Which encryption algorithms and key sizes protect our data in transit and at rest?',
  'Can you provide a cryptographic bill of materials (CBOM) or an equivalent inventory for the product we use?',
  'When do you plan to move certificates and digital signatures to post-quantum standards such as ML-DSA?',
  'Who is the right contact for follow-up questions about cryptography and security?',
];
export const vendorCategories = [
  { id: 'email', label: 'Email and calendar', qs: ['Are connections between mail servers, and from our users\' email apps, protected with TLS 1.3 and hybrid post-quantum key exchange?'] },
  { id: 'files', label: 'File sharing and document storage', qs: ['Is stored data encrypted with AES-256, and how are the encryption keys protected?', 'Are sharing links, sync clients and web access protected with hybrid post-quantum key exchange?'] },
  { id: 'web', label: 'Website hosting and CDN', qs: ['Can we enable TLS 1.3 with hybrid post-quantum key exchange for our domains, and is it on by default?'] },
  { id: 'vpn', label: 'VPN and remote access', qs: ['Does your VPN or remote access product support hybrid post-quantum key exchange, and in which versions?'] },
  { id: 'practice', label: 'Practice or case management', qs: ['How long do you keep our records and backups, and how are archived copies encrypted?', 'Are client portals and document exchange protected with hybrid post-quantum key exchange?'] },
  { id: 'ehr', label: 'Patient records (EHR)', qs: ['How long do you keep patient records and backups, and how are archived copies encrypted?', 'Are connections to labs, pharmacies and other providers covered by your post-quantum roadmap?'] },
  { id: 'finance', label: 'Accounting, banking and payments', qs: ['What is your plan for post-quantum protection of banking, payment and payroll connections?'] },
  { id: 'crm', label: 'CRM and marketing tools', qs: ['Do your APIs and webhooks support TLS 1.3 with hybrid post-quantum key exchange?'] },
  { id: 'backup', label: 'Backup and archiving', qs: ['Are backups encrypted with AES-256, who holds the keys, and how are the keys transported and stored?'] },
  { id: 'ai', label: 'AI tools and connectors', qs: ['Which connections to your AI service and its connectors support hybrid post-quantum key exchange?', 'How are API keys and connector credentials scoped, and how often are they rotated?'] },
  { id: 'custom', label: 'Custom or in-house software', qs: ['Which cryptographic libraries does the software use, and can they be upgraded to versions that support ML-KEM and ML-DSA?'] },
];

// ---------- Myths and facts ----------
export const myths = [
  { myth: 'Quantum computers will break all encryption.', fact: 'They threaten public-key methods such as RSA and elliptic-curve cryptography. Symmetric encryption like AES-256 holds up.' },
  { myth: 'We can wait until a quantum computer exists.', fact: 'Data copied today can be decrypted later. If it must stay private longer than you can afford to wait, the risk has already started.' },
  { myth: 'This only matters to government and banks.', fact: 'It matters to anyone holding data that must stay private for years. Federal deadlines also reach contractors and vendors.' },
  { myth: 'Post-quantum means buying quantum hardware.', fact: 'Post-quantum cryptography is software that runs on the computers and servers you already have.' },
  { myth: 'Our cloud providers will handle all of it.', fact: 'They handle their side. Your own systems, settings, connected apps, devices and contracts are still yours to manage.' },
  { myth: 'The new algorithms are untested.', fact: 'NIST selected them through a multi-year public evaluation and published the standards in August 2024. Hybrid mode keeps today\'s proven protection alongside them.' },
  { myth: 'Our encrypted backups are safe forever.', fact: 'They are safe if they use AES-256 and their keys were never sent or stored using RSA or elliptic-curve methods. How the keys are handled is what matters.' },
  { myth: 'It is a one-time upgrade.', fact: 'Standards keep evolving. NIST is still adding algorithms, so systems should be built to swap them without a rewrite.' },
];

// ---------- FAQs: your systems and vendors ----------
export const systemsFaqs: Faq[] = [
  { id: 'check-my-site', q: 'How can I tell whether our website is post-quantum ready?', a: '<p>Run our free <a href="/quantum/domain-check/">domain check</a>. It tests whether your site accepts hybrid post-quantum key exchange and shows its TLS version and certificate. It covers your public website only. Email, VPNs, APIs, internal systems and stored data need a fuller review.</p>' },
  { id: 'certificates', q: 'Do we need to replace our website\'s SSL/TLS certificates now?', a: '<p>Not yet, for most businesses. Public website certificates still use RSA or elliptic-curve signatures, and post-quantum certificates depend on support from certificate authorities and browsers. The priority today is the key exchange, which protects confidentiality. Plan certificate changes with your provider; the federal deadline for post-quantum authentication is December 31, 2031. Our <a href="/quantum/domain-check/">domain check</a> shows which certificate type your site uses today.</p>' },
  { id: 'm365-google', q: 'Do Microsoft 365 and Google Workspace handle this for us?', a: '<p>Large providers are moving, and they handle the encryption on their own servers. Your settings, connected apps, devices, exported data and the other vendors you use are still your responsibility. Ask each provider for its post-quantum plan in writing; our <a href="/quantum/vendor-questions/">vendor question generator</a> drafts the request.</p>' },
  { id: 'vpn', q: 'Are our VPN and remote access affected?', a: '<p>Yes. VPNs use public-key methods to set up each connection, so recorded VPN traffic is a harvest-now, decrypt-later target. Some products now offer hybrid post-quantum key exchange. Remote access is usually one of the first things we recommend updating.</p>' },
  { id: 'aes-at-rest', q: 'Does data encrypted at rest with AES-256 need to change?', a: '<p>The AES-256 cipher itself is fine. What needs checking is how its keys are handled: if keys are wrapped, sent or stored using RSA or elliptic-curve methods, those steps need the post-quantum update.</p>' },
  { id: 'backups', q: 'Are our backups and archives at risk?', a: '<p>Archives are attractive targets because they hold years of data in one place. They are protected if they use AES-256 with well-managed keys. They are exposed if they were copied over connections, or keyed with methods, that a quantum computer could later break.</p>' },
  { id: 'email-encryption', q: 'Is email encryption affected?', a: '<p>Mail moving between servers is protected by TLS, which gains protection as providers add hybrid key exchange. End-to-end email encryption such as S/MIME and PGP relies on RSA or elliptic-curve keys today. For long-lived sensitive documents, a secure portal or file share with modern encryption is usually the better choice for now.</p>' },
  { id: 'wait-for-vendors', q: 'Should we just wait for our vendors to fix it?', a: '<p>Vendors will fix their products on their own schedules. Your exposure depends on how long your data must stay private. Finding what you use and asking vendors for dates costs little and tells you whether waiting is safe.</p>' },
  { id: 'crypto-agility', q: 'What is crypto-agility, and why build for it now?', a: '<p>Crypto-agility means building systems so encryption methods can be swapped without rewriting everything: settings instead of hard-coded choices, current libraries and a known inventory. Standards will keep changing, so agility saves money on every future change.</p>' },
  { id: 'ai-find-crypto', q: 'Can AI tools help find the encryption we use?', a: '<p>Yes. Open-source scanners find cryptography in code, containers and configurations, and an AI agent can check live endpoints, combine the results and explain them in plain language. A person still reviews the findings. That is how our <a href="/quantum/services/#cryptographic-inventory-agent">Cryptographic Inventory Agent</a> works.</p>' },
  { id: 'inventory-disruption', q: 'What does an inventory involve, and will it disrupt our systems?', a: '<p>It uses read-only scans of code and configuration plus checks of your public endpoints, the same kind of connection any visitor makes. Nothing is changed, and heavier scans can run outside business hours.</p>' },
  { id: 'passwords', q: 'Are passwords and password storage affected?', a: '<p>Password hashing with modern methods such as bcrypt or Argon2 is not seriously affected. Logins still travel over connections that rely on key exchange, and passkeys and many sign-in systems use elliptic-curve signatures, so they will need updates over time.</p>' },
  { id: 'qkd', q: 'Isn\'t quantum key distribution the real answer?', a: '<p>Quantum key distribution needs special-purpose hardware and links. The NSA <a href="https://www.nsa.gov/Cybersecurity/Post-Quantum-Cybersecurity-Resources/" rel="noopener">does not recommend it</a> for national security systems unless its limitations are overcome, and favors quantum-resistant algorithms that run on existing systems. For businesses, post-quantum cryptography is the practical path.</p>' },
];

// ---------- Deadline mapper ----------
export const mapperIndustries = [
  { id: 'law', label: 'Law firm' },
  { id: 'healthcare', label: 'Healthcare practice' },
  { id: 'finance', label: 'Financial or insurance firm' },
  { id: 'contractors', label: 'Government contractor' },
  { id: 'software', label: 'Software or AI company' },
  { id: 'other', label: 'Other business' },
];
