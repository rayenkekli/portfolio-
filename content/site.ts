// Text about Rayen, taken from his CV, in English (/) and French (/fr). Edit freely; the page reads everything from here.
// The French must have every English field (TypeScript refuses the build otherwise).
// French punctuation ; : ? ! and « » takes a non-breaking space (\u00a0), so the sign never starts a line.

import { httpsUrl } from '../lib/links.ts';
import type { Lang } from '../lib/lang.ts';

const en = {
  name: 'Rayen Kekli',
  role: 'Software engineering student',
  sentence: 'Software engineering student in Tunis, training as an Ethical Hacker with Cisco. I build web apps and I’m learning to find their weaknesses.',
  availability: 'Open to a 4-month end-of-studies internship (PFE) in cybersecurity and development.',
  // The large sentence under the name on the first screen.
  statement: 'I build web apps, and I’m learning to attack them so I can defend them better.',
  // Describes the share image (public/og/en.jpg) shown on LinkedIn, WhatsApp and X.
  shareImageAlt: 'Rayen Kekli, software engineering student, open to a 4-month end-of-studies internship (PFE) in cybersecurity and development',
  portrait: {
    src: '/portrait.png',
    alt: 'Rayen Kekli, smiling, in a black shirt and jacket',
    width: 765,
    height: 1024,
  },
  // The facts along the foot of the first screen.
  facts: [
    { label: 'Based in', value: 'Tunis, Tunisia' },
    { label: 'Studying', value: 'Software engineering, TED University' },
    { label: 'Training', value: 'Ethical Hacker, Cisco (in progress)' },
    { label: 'Speaks', value: 'Arabic, French, English' },
  ],
  city: 'Tunis, Tunisia',
  // The PDF behind the Download CV buttons, in public/.
  cv: '/Rayen-Kekli-CV.pdf',
  // Your profiles, shown in this order in the contact section and the footer.
  // Paste the full https:// address of each profile; a link with an empty address is not shown.
  socials: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/rayenkekli' },
    { name: 'GitHub', url: 'https://github.com/rayenkekli' },
    { name: 'Instagram', url: '' },
    { name: 'Facebook', url: '' },
  ],
  // Shown in this order: what comes next, then the ongoing studies, then the rest newest first by start date.
  about: [
    {
      title: 'What I’m looking for',
      when: 'Now',
      text: 'A 4-month end-of-studies internship (PFE) in cybersecurity or software development, ideally in offensive security (penetration testing, security audits) or web development.',
    },
    {
      title: 'Software engineering at TED University',
      when: '2024 – 2027',
      text: 'Bachelor’s degree in Tunis. Coursework in software design, web development and database architecture.',
    },
    {
      title: 'Ethical Hacker, Cisco Networking Academy',
      when: 'In progress',
      text: 'Penetration testing methodology: reconnaissance, scanning and exploiting vulnerabilities.',
    },
    {
      title: 'AWS Cloud Quest: Cloud Practitioner badge',
      when: 'October 2026',
      text: 'Training badge from Amazon Web Services.',
      link: { label: 'Verify on Credly', url: 'https://www.credly.com/badges/cf256648-b0d9-4aed-b869-06d08cd871fe/public_url' },
    },
    {
      title: 'Sites for real businesses',
      when: '2026',
      text: 'I design, build and test online shops for Tunisian businesses, from the database and the admin panel to the last detail on a phone screen.',
    },
    {
      title: 'Digital marketing intern, TED University',
      when: 'June 2025',
      text: 'I learned the brand and its audience, created and scheduled content, tracked the results with analytics, and used my developer skills to set up tracking, landing pages and automations.',
    },
    {
      title: 'Team leader at AIESEC',
      when: '2024 – 2025',
      text: 'Led a team of four: planned the work, tracked progress and kept the team together.',
    },
  ],
  skills: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'Python', 'Java', 'SQL and PL/SQL', 'AWS', 'Git and GitHub', 'AI coding tools'],
  languages: 'Arabic (native), French and English',
};

const fr: typeof en = {
  name: en.name,
  role: 'Étudiant en génie logiciel',
  sentence: 'Étudiant en génie logiciel à Tunis, en formation Ethical Hacker (Cisco). Je développe des applications web et j’apprends à trouver leurs failles.',
  availability: 'Disponible pour un stage de fin d’études (PFE) de 4\u00a0mois en cybersécurité et développement.',
  statement: 'Je construis des applications web, et j’apprends à les attaquer pour mieux les défendre.',
  shareImageAlt: 'Rayen Kekli, étudiant en génie logiciel, disponible pour un stage de fin d’études (PFE) de 4\u00a0mois en cybersécurité et développement',
  portrait: { ...en.portrait, alt: 'Rayen Kekli, souriant, en chemise et veste noires' },
  facts: [
    { label: 'Basé à', value: 'Tunis, Tunisie' },
    { label: 'Études', value: 'Génie logiciel, TED University' },
    { label: 'En formation', value: 'Ethical Hacker, Cisco (en cours)' },
    { label: 'Langues', value: 'Arabe, français, anglais' },
  ],
  city: 'Tunis, Tunisie',
  cv: '/Rayen-Kekli-CV-FR.pdf',
  socials: en.socials,
  about: [
    {
      title: 'Ce que je recherche',
      when: 'Maintenant',
      text: 'Un stage de fin d’études (PFE) de 4\u00a0mois en cybersécurité ou en développement logiciel, idéalement en sécurité offensive (tests d’intrusion, audits de sécurité) ou en développement web.',
    },
    {
      title: 'Génie logiciel à TED University',
      when: '2024 – 2027',
      text: 'Licence à Tunis. Cours de conception logicielle, de développement web et d’architecture des bases de données.',
    },
    {
      title: 'Ethical Hacker, Cisco Networking Academy',
      when: 'En cours',
      text: 'Méthodologie de test d’intrusion\u00a0: reconnaissance, scan et exploitation de vulnérabilités.',
    },
    {
      title: 'Badge AWS Cloud Quest\u00a0: Cloud Practitioner',
      when: 'Octobre 2026',
      text: 'Badge de formation d’Amazon Web Services.',
      link: { label: 'Vérifier sur Credly', url: en.about[3].link!.url },
    },
    {
      title: 'Des sites pour de vraies entreprises',
      when: '2026',
      text: 'Je conçois, développe et teste des boutiques en ligne pour des entreprises tunisiennes, de la base de données et du panneau d’administration jusqu’au dernier détail sur un écran de téléphone.',
    },
    {
      title: 'Stagiaire en marketing digital, TED University',
      when: 'Juin 2025',
      text: 'J’ai appris à connaître la marque et son public, créé et programmé du contenu, suivi les résultats avec des outils d’analyse, et utilisé mes compétences de développeur pour mettre en place le suivi, des pages d’atterrissage et des automatisations.',
    },
    {
      title: 'Chef d’équipe à l’AIESEC',
      when: '2024 – 2025',
      text: 'J’ai dirigé une équipe de quatre personnes\u00a0: j’ai planifié le travail, suivi l’avancement et maintenu la cohésion de l’équipe.',
    },
  ],
  skills: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'Python', 'Java', 'SQL et PL/SQL', 'AWS', 'Git et GitHub', 'Outils de code IA'],
  languages: 'arabe (langue maternelle), français et anglais',
};

export type Site = typeof en;
export const site: Record<Lang, Site> = { en, fr };

// Only complete https addresses are shown, so an empty or mistyped entry never becomes a broken link.
export const socialLinks = en.socials.filter((s) => httpsUrl(s.url));
