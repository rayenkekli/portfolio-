// Every project on the page, in this order, in English (/) and French (/fr).
// The French list below reuses each English project and replaces only its words: the descriptor, summary,
// case study and screen captions. Links, stack and screen files are written once, in the English list.
//
// demoUrl: the project's live website. Paste its full https:// address; the "Live demo" button then opens
// it in a new tab. Leave it empty until the site is online: the card says "Live demo coming soon".
// sourceUrl (optional): a public repository. Leave it out for client work whose code is private.
// shots: the screens behind the "View designs" button. Put the file in public/shots/ and add it with desktop()
// for a 1440×900 capture or phone() for a 780×1688 one. Leave the list empty to hide the button.

import type { Lang } from '../lib/lang.ts';

export type Shot = { src: string; caption: string; alt: string; width: number; height: number };

const desktop = (file: string, caption: string, alt: string): Shot => ({ src: `/shots/${file}`, caption, alt, width: 1440, height: 900 });
const phone = (file: string, caption: string, alt: string): Shot => ({ src: `/shots/${file}`, caption, alt, width: 780, height: 1688 });

export type Project = {
  slug: string;
  name: string;
  kind: 'client' | 'product';
  descriptor: string;
  year: string;
  summary: string;
  stack: string[];
  demoUrl?: string;
  sourceUrl?: string;
  // The "Read the case study" fold-out. Keep every sentence true: recruiters ask about it.
  caseStudy: { label: string; text: string }[];
  shots: Shot[];
};

const en: Project[] = [
  {
    slug: 'jade-mobilier',
    name: 'Jade Mobilier',
    kind: 'client',
    descriptor: 'Online furniture shop',
    year: '2026',
    summary:
      'An online store I’m building for Jade Mobilier, a wall-shelf workshop in La Soukra: cash on delivery anywhere in Tunisia, and an admin panel where the owner manages products and orders. Covered by unit, integration and end-to-end tests.',
    stack: ['Next.js', 'Payload CMS', 'PostgreSQL', 'Docker', 'Playwright'],
    // Demo mode of the shop: sample data, no database (the `demo` branch of the Jade Mobilier repo).
    demoUrl: 'https://jade-mobilier-demo.vercel.app',
    caseStudy: [
      { label: 'Problem', text: 'Jade Mobilier, a wall-shelf workshop in La Soukra, asked me for an online shop where customers order and pay cash on delivery.' },
      { label: 'What I built', text: 'The shop, cart and checkout, delivery prices by governorate, and an admin panel for products and orders.' },
      {
        label: 'Hard part',
        text: 'Two customers must never both buy the last shelf. One database transaction takes the stock and saves the order together: if either fails, neither is kept. The server also recalculates every price, so a price changed in the browser is never trusted. An automated test sends two orders at once to check it.',
      },
      { label: 'Status', text: 'Still being built. The owner has seen it. The live demo runs on sample data.' },
    ],
    shots: [
      desktop('jade-home.jpg', 'Home', 'Jade Mobilier home page: walnut and black wall shelves on a white wall beside the tagline and a button to the collection.'),
      desktop('jade-collection.jpg', 'Collection', 'The collection page: a wall of shelves next to products such as the Luna shelf, with its price.'),
      desktop('jade-delivery.jpg', 'Delivery and payment', 'Delivery prices for Greater Tunis and the other governorates, free pick-up at the showroom, and cash on delivery.'),
      phone('jade-phone.jpg', 'On a phone', 'The Jade Mobilier home page on a phone.'),
    ],
  },
  {
    slug: 'chaine-et-trame',
    name: 'Chaîne et Trame',
    kind: 'client',
    descriptor: 'Clothing atelier shop',
    year: '2026',
    summary:
      'A shop for Chaîne et Trame, a Tunisian clothing atelier. Each piece hangs on a drawn clothes rail; the atelier manages pieces, collections and both languages from the admin, and visitors can search, filter and sign up to the newsletter.',
    stack: ['Next.js', 'Payload CMS', 'SQLite', 'Lenis'],
    // Demo mode of the shop: sample data, no database (the `demo` branch of the rack of clothes repo).
    demoUrl: 'https://chaine-et-trame-demo.vercel.app',
    caseStudy: [
      { label: 'Problem', text: 'Chaîne et Trame, a Tunisian clothing atelier, asked me for an online shop.' },
      {
        label: 'What I built',
        text: 'A shop in English and French where pieces hang on a drawn clothes rail, with search, collections, a bag, a cash-on-delivery checkout and an admin panel.',
      },
      {
        label: 'Hard part',
        text: 'Every piece turns on its hanger, made from a short video. The video is uploaded in the admin; a Python and OpenCV tool cuts the turn out of it, cleans the backdrop and makes every piece turn the same way. The page plays those frames on a canvas, forward to the front and back to the side.',
      },
      { label: 'Status', text: 'Still being built. The owner has seen it. The live demo runs on sample data.' },
    ],
    shots: [
      desktop('chaine-language.jpg', 'Choosing a language', 'The opening screen: the Chaîne et Trame logo above a choice between English and French.'),
      desktop('chaine-rack.jpg', 'The clothes rail', 'A jacket and shorts set hanging from a drawn clothes rail, with its name and price, above a scrolling newsletter banner.'),
      desktop('chaine-pieces.jpg', 'All pieces', 'The All pieces page: every set on its hanger with its name and price.'),
      phone('chaine-phone.jpg', 'On a phone', 'A piece on its rail on a phone, with the newsletter banner along the bottom.'),
    ],
  },
  {
    slug: 'loyaltix',
    name: 'Loyaltix',
    kind: 'product',
    descriptor: 'Wallet loyalty cards',
    year: '2026',
    summary:
      'My own idea and a school project: a prototype of loyalty cards for Apple Wallet and Google Wallet. A shop designs its card, shows a QR code at the till and adds a stamp by scanning the customer’s card. The Wallet part is not yet tested on a real phone.',
    stack: ['Node.js', 'Express', 'Apple Wallet passes', 'Google Wallet API'],
    demoUrl: '',
    caseStudy: [
      {
        label: 'Problem',
        text: 'Small shops use paper stamp cards that customers lose. Loyaltix, my own idea and a school project, puts the card on the phone.',
      },
      { label: 'What I built', text: 'A prototype where a shop designs its card, shows a QR code, and adds stamps by scanning the customer’s card.' },
      {
        label: 'Hard part',
        text: 'Apple Wallet and Google Wallet update a card in different ways. Apple’s sends the phone a silent notification and the phone downloads the new card; Google’s changes the card through its API. I wrote both behind one “add a stamp” action.',
      },
      { label: 'Status', text: 'Prototype, still being built. The Wallet part is written but has never been tested on a real phone.' },
    ],
    shots: [
      desktop('loyaltix-home.jpg', 'Home', 'Loyaltix home page: the pitch, a sample café loyalty card with stamps, and the four steps to get started.'),
      phone('loyaltix-phone.jpg', 'Home on a phone', 'The Loyaltix home page on a phone, with the sample card under the pitch.'),
      phone('loyaltix-join.jpg', 'Joining a card', 'The form a customer fills in after scanning the shop’s QR code, under a preview of the card.'),
      phone('loyaltix-card.jpg', 'The customer’s card', 'A pizzeria loyalty card with its stamps and QR code, and buttons to add it to Apple Wallet or Google Wallet.'),
    ],
  },
];

// French punctuation ; : ? ! and « » takes a non-breaking space (\u00a0), so the sign never starts a line.
type Words = Pick<Project, 'descriptor' | 'summary' | 'caseStudy' | 'shots'>;
const french: Record<string, Words> = {
  'jade-mobilier': {
    descriptor: 'Boutique de meubles en ligne',
    summary:
      'Une boutique en ligne que je développe pour Jade Mobilier, un atelier d’étagères murales à La\u00a0Soukra\u00a0: paiement à la livraison partout en Tunisie, et un panneau d’administration où l’atelier gère ses produits et ses commandes. Elle est couverte par des tests unitaires, d’intégration et de bout en bout.',
    caseStudy: [
      { label: 'Problème', text: 'Jade Mobilier, un atelier d’étagères murales à La\u00a0Soukra, m’a demandé une boutique en ligne où les clients commandent et paient à la livraison.' },
      { label: 'Ce que j’ai réalisé', text: 'La boutique, le panier et le passage de commande, les frais de livraison par gouvernorat, et un panneau d’administration pour les produits et les commandes.' },
      {
        label: 'Le plus difficile',
        text: 'Deux clients ne doivent jamais acheter tous les deux la dernière étagère. Une seule transaction en base de données décrémente le stock et enregistre la commande en une seule fois\u00a0: si l’une des deux opérations échoue, aucune n’est conservée. Le serveur recalcule aussi chaque prix, donc un prix modifié dans le navigateur n’est jamais pris en compte. Un test automatisé envoie deux commandes en même temps pour le vérifier.',
      },
      { label: 'Où en est le projet', text: 'Toujours en cours de développement. L’atelier l’a déjà vue. La démo en ligne utilise des données d’exemple.' },
    ],
    shots: [
      desktop('jade-home.jpg', 'Accueil', 'Page d’accueil de Jade Mobilier\u00a0: des étagères murales en noyer et en noir sur un mur blanc, à côté du slogan et d’un bouton vers la collection.'),
      desktop('jade-collection.jpg', 'Collection', 'La page collection\u00a0: un mur d’étagères à côté de produits comme l’étagère Luna, avec son prix.'),
      desktop('jade-delivery.jpg', 'Livraison et paiement', 'Les frais de livraison pour le Grand Tunis et les autres gouvernorats, le retrait gratuit au showroom et le paiement à la livraison.'),
      phone('jade-phone.jpg', 'Sur téléphone', 'La page d’accueil de Jade Mobilier sur un téléphone.'),
    ],
  },
  'chaine-et-trame': {
    descriptor: 'Boutique d’un atelier de vêtements',
    summary:
      'Une boutique pour Chaîne et Trame, un atelier de vêtements tunisien. Chaque pièce est suspendue à un portant dessiné\u00a0; l’atelier gère les pièces, les collections et les deux langues depuis l’administration, et les visiteurs peuvent chercher, filtrer et s’inscrire à la newsletter.',
    caseStudy: [
      { label: 'Problème', text: 'Chaîne et Trame, un atelier de vêtements tunisien, m’a demandé une boutique en ligne.' },
      {
        label: 'Ce que j’ai réalisé',
        text: 'Une boutique en anglais et en français où les pièces sont suspendues à un portant dessiné, avec une recherche, des collections, un panier, une commande avec paiement à la livraison et un panneau d’administration.',
      },
      {
        label: 'Le plus difficile',
        text: 'Chaque pièce tourne sur son cintre, à partir d’une courte vidéo. La vidéo est importée dans l’administration\u00a0; un outil en Python et OpenCV en extrait la rotation, nettoie le fond et fait tourner chaque pièce dans le même sens. La page fait défiler ces images dans un canvas, en avant jusqu’à la face, puis en arrière jusqu’au profil.',
      },
      { label: 'Où en est le projet', text: 'Toujours en cours de développement. L’atelier l’a déjà vue. La démo en ligne utilise des données d’exemple.' },
    ],
    shots: [
      desktop('chaine-language.jpg', 'Choix de la langue', 'L’écran d’ouverture\u00a0: le logo Chaîne et Trame au-dessus d’un choix entre l’anglais et le français.'),
      desktop('chaine-rack.jpg', 'Le portant', 'Une veste et un short assortis suspendus à un portant dessiné, avec leur nom et leur prix, au-dessus d’un bandeau newsletter qui défile.'),
      desktop('chaine-pieces.jpg', 'Toutes les pièces', 'La page de toutes les pièces\u00a0: chaque ensemble sur son cintre, avec son nom et son prix.'),
      phone('chaine-phone.jpg', 'Sur téléphone', 'Une pièce sur son portant, sur un téléphone, avec le bandeau newsletter en bas.'),
    ],
  },
  loyaltix: {
    descriptor: 'Cartes de fidélité Wallet',
    summary:
      'Une idée personnelle et un projet universitaire\u00a0: un prototype de cartes de fidélité pour Apple Wallet et Google Wallet. Un commerce conçoit sa carte, affiche un QR code à la caisse et ajoute un tampon en scannant la carte du client. La partie Wallet n’a pas encore été testée sur un vrai téléphone.',
    caseStudy: [
      {
        label: 'Problème',
        text: 'Les petits commerces utilisent des cartes à tampons en papier que les clients perdent. Loyaltix, à la fois mon idée et un projet universitaire, met la carte dans le téléphone.',
      },
      { label: 'Ce que j’ai réalisé', text: 'Un prototype où un commerce conçoit sa carte, affiche un QR code et ajoute des tampons en scannant la carte du client.' },
      {
        label: 'Le plus difficile',
        text: 'Apple Wallet et Google Wallet mettent à jour une carte de deux façons différentes. Apple envoie au téléphone une notification silencieuse, puis le téléphone télécharge la nouvelle carte\u00a0; Google modifie la carte via son API. J’ai réuni les deux derrière une seule action «\u00a0ajouter un tampon\u00a0».',
      },
      { label: 'Où en est le projet', text: 'Prototype, toujours en cours de développement. La partie Wallet est écrite mais n’a jamais été testée sur un vrai téléphone.' },
    ],
    shots: [
      desktop('loyaltix-home.jpg', 'Accueil', 'Page d’accueil de Loyaltix\u00a0: la présentation, un exemple de carte de fidélité de café avec ses tampons, et les quatre étapes pour commencer.'),
      phone('loyaltix-phone.jpg', 'Accueil sur téléphone', 'La page d’accueil de Loyaltix sur un téléphone, avec l’exemple de carte sous la présentation.'),
      phone('loyaltix-join.jpg', 'S’inscrire à la carte', 'Le formulaire qu’un client remplit après avoir scanné le QR code du commerce, sous un aperçu de la carte.'),
      phone('loyaltix-card.jpg', 'La carte du client', 'Une carte de fidélité de pizzeria avec ses tampons et son QR code, et des boutons pour l’ajouter à Apple Wallet ou à Google Wallet.'),
    ],
  },
};

export const projects: Record<Lang, Project[]> = { en, fr: en.map((p) => ({ ...p, ...french[p.slug] })) };
