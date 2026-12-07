// The page's fixed texts: menus, buttons, labels and section lines, in English and French.
// The French must have every English key (TypeScript refuses the build otherwise).
// French punctuation ; : ? ! and « » takes a non-breaking space (\u00a0), so the sign never starts a line.

import type { Lang } from '../lib/lang.ts';

const en = {
  langName: 'English',
  // Navigation and section titles
  mainNav: 'Main',
  menu: 'Menu',
  projects: 'Projects',
  about: 'About me',
  contact: 'Contact me',
  // First screen
  seeProjects: 'See the projects',
  downloadCv: 'Download CV',
  // The line beside each section title
  projectsAside: 'Two online shops for Tunisian businesses and a product of my own, each built end to end.',
  aboutAside: 'I’m Rayen, a software engineering student in Tunis. I build web apps and I’m learning offensive security.',
  contactAside: 'Have an internship or a project in mind? Tell me about it. I answer every message.',
  // About
  toolkit: 'Toolkit',
  toolkitTitle: 'What I work with',
  speaks: 'I speak',
  // Projects
  kindClient: 'Client work',
  kindProduct: 'Own product',
  builtWith: 'Built with: ',
  liveDemo: 'Live demo',
  of: 'of',
  newTab: '(opens in a new tab)',
  soon: 'Live demo coming soon',
  sourceCode: 'Source code',
  readCaseStudy: 'Read the case study',
  viewDesigns: 'View designs',
  uxDesign: 'UX design',
  screens: 'screens',
  close: 'Close',
  // Contact
  basedIn: 'Based in',
  findMe: 'Find me on',
  cv: 'CV',
  yourName: 'Your name',
  yourEmail: 'Your email',
  yourMessage: 'Your message',
  leaveEmpty: 'Leave this empty',
  sending: 'Sending…',
  send: 'Send message',
  formNote: 'Your message goes straight to my inbox. Your email is only used to reply.',
  // Footer
  onThisPage: 'On this page',
  available: 'Available',
  madeWith: 'Built with Next.js.',
};

const fr: typeof en = {
  langName: 'Français',
  mainNav: 'Menu principal',
  menu: 'Menu',
  projects: 'Projets',
  about: 'À propos',
  contact: 'Contact',
  seeProjects: 'Voir les projets',
  downloadCv: 'Télécharger le CV',
  projectsAside: 'Deux boutiques en ligne pour des entreprises tunisiennes et un produit personnel, chacun réalisé de A à Z.',
  aboutAside: 'Je suis Rayen, étudiant en génie logiciel à Tunis. Je construis des applications web et j’apprends la sécurité offensive.',
  contactAside: 'Un stage ou un projet en tête\u00a0? Parlez-m’en. Je réponds à chaque message.',
  toolkit: 'Boîte à outils',
  toolkitTitle: 'Ce que j’utilise',
  speaks: 'Je parle',
  kindClient: 'Projet client',
  kindProduct: 'Produit personnel',
  builtWith: 'Réalisé avec\u00a0: ',
  liveDemo: 'Démo en ligne',
  of: 'de',
  newTab: '(s’ouvre dans un nouvel onglet)',
  soon: 'Démo en ligne bientôt disponible',
  sourceCode: 'Code source',
  readCaseStudy: 'Lire l’étude de cas',
  viewDesigns: 'Voir les maquettes',
  uxDesign: 'Design UX',
  screens: 'écrans',
  close: 'Fermer',
  basedIn: 'Basé à',
  findMe: 'Retrouvez-moi sur',
  cv: 'CV',
  yourName: 'Votre nom',
  yourEmail: 'Votre adresse e-mail',
  yourMessage: 'Votre message',
  leaveEmpty: 'Laissez ce champ vide',
  sending: 'Envoi en cours…',
  send: 'Envoyer le message',
  formNote: 'Votre message arrive directement dans ma boîte mail. Votre adresse e-mail ne sert qu’à vous répondre.',
  onThisPage: 'Sur cette page',
  available: 'Disponibilité',
  madeWith: 'Réalisé avec Next.js.',
};

export type Ui = typeof en;
export const ui: Record<Lang, Ui> = { en, fr };
