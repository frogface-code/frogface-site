// All site content lives here. Each project becomes /<slug>/index.html.
// Block types: text, label, img, pair, triple, grid, video, svg
export const site = {
  name: 'FROGFACE',
  instagram: { handle: 'FROGFACE.ARCHIVE', url: 'https://www.instagram.com/frogface.archive/' },
  email: 'frogface.info@gmail.com',
  // opens a pre-filled Gmail compose window (used for PROJECT INQUIRY and the sidebar email)
  inquiryUrl: 'https://mail.google.com/mail/u/0/?fs=1&to=frogface.info@gmail.com&su=Project+Inquiry&body=Hey,+I+saw+your+work+and+want+to+talk+about+a+project&tf=cm',
  // Inquiry form (/inquiry/). Messages are emailed to you by Web3Forms (free, 250/month).
  // Paste the access key from web3forms.com here. While it's empty, the form opens a filled-in Gmail draft instead.
  form: { accessKey: '51f15ee6-0a9a-46ce-bcba-051596f8b5ca' },
  year: 2026,
  // centre of the bottom bar (links to the inquiry)
  ticker: 'OPEN FOR WORK',
  // fixed bottom bar (overlay on every page)
  overlayInstagram: { handle: 'FROGFACE.ARCHIVE', url: 'https://www.instagram.com/frogface.archive/' },
};

// Landing page (hero)
export const home = {
  pageTitle: 'FROGFACE — posters, motion, illustration, branding, clothing',
  description: 'FROGFACE is a graphic design practice: posters, motion, illustration, branding and clothing.',
  year: '‘27',
  services: ['POSTERS', 'MOTION', 'ILLUSTRATION', 'BRANDING', 'CLOTHING'],
  status: '2027 — OPEN SPOTS',
  cta: 'PROJECT INQUIRY',
  model: 'assets/home/frog-model.js', typeVideo: 'assets/home/frogface-type.mp4', typePoster: 'assets/home/frogface-type-poster.jpg', video: 'assets/home/frog.mp4', poster: 'assets/home/frog-poster.jpg', alt: 'FROGFACE dithered 3D frog head, spinning',
  latest: { slug: 'tactikea', title: 'TACTIKEA' },
};

export const nav = [
  { slug: 'tactikea', title: 'TACTIKEA', tag: 'BRANDING' },
  { slug: 'kite-runner', title: 'THE KITE RUNNER', tag: 'MOTION' },
  { slug: 'carmel-crusher', title: 'CARMEL CRUSHER', tag: 'ILLUSTRATION' },
  { slug: 'pawnstars', title: 'PAWNSTARS', tag: 'WEB DESIGN' },
  { slug: 'skyriders', title: 'SKYRIDERS', tag: 'BRANDING' },
  { slug: 'shutz', title: 'SHUTZ', tag: 'BRANDING' },
  { slug: 'lance-world', title: 'LANCE WORLD', tag: 'WEB DESIGN' },
  { slug: 'studygotchi', title: 'STUDYGOTCHI', tag: 'GAME DESIGN' },
];
export const extraNav = [
  { slug: 'playground', title: 'PLAYGROUND' },
  { slug: 'clothing', title: 'CLOTHING' },
];

import { readFileSync, readdirSync } from 'node:fs';
const T = 'assets/tactikea/';
export const projects = {
  tactikea: {
    title: 'TACTIKEA', year: '‘25',
    metaLeft: ['CONCEPTUAL BRANDING', 'LOGO DESIGN', 'MOTION GRAPHICS', 'PRINT ASSETS'],
    metaRight: ['FINAL PROJECT', ['HOLON INSTITUTE OF TECHNOLOGY', 'HIT']],
    description: 'TACTIKEA is a conceptual branding project that presents military technology in the style of an IKEA catalog, exploring how design can make warfare feel ordinary and normalized.',
    blocks: [
      { type: 'img', src: T + 'hero.jpg', alt: 'TACTIKEA exhibition installation' },
      { type: 'text', text: 'TACTIKEA is a conceptual branding project that presents military technology in the style of an IKEA catalog, exploring how design can make warfare feel ordinary and normalized.' },
      { type: 'svg', src: T + 'logo.svg', alt: 'TACTIKEA logo', width: 440 },
      { type: 'label', text: 'CATALOG' },
      { type: 'text', text: 'The catalog mimics an IKEA product guide, framing military equipment as everyday consumer goods. As it progresses, the tone becomes more personal, exposing how familiarity and design normalize warfare in daily life.' },
      { type: 'video', poster: T + 'catalog-video-poster.jpg', src: T + 'catalog.mp4', ratio: '757/439', alt: 'TACTIKEA catalog spreads' },
      { type: 'pair', items: [
        { src: T + 'catalog-1.jpg', alt: 'TACTIKEA catalog cover' },
        { src: T + 'catalog-2.jpg', alt: 'TACTIKEA catalog inner page' } ] },
      { type: 'img', src: T + 'catalog-3.jpg', alt: 'Reading the TACTIKEA catalog' },
      { type: 'label', text: 'BOOKLET' },
      { type: 'text', text: 'An assembly booklet that applies IKEA-style instructional design to the Shahed drone, translating a weapon system into a familiar, step-by-step consumer manual to examine how clarity and usability can normalize violence.' },
      { type: 'video', poster: T + 'booklet-video-poster.jpg', src: T + 'booklet.mp4', ratio: '599/466', alt: 'Shahed assembly booklet', width: 599 },
      { type: 'label', text: 'MRE' },
      { type: 'text', text: 'Military-style MRE packs inspired by classic Swedish meals, combining survival aesthetics with IKEA-like comfort branding. The project explores how even wartime food can be rebranded and normalized through design.' },
      { type: 'img', src: T + 'mre-1.jpg', alt: 'TACTIKEA MRE box', width: 599 },
      { type: 'pair', items: [
        { src: T + 'mre-2.jpg', alt: 'MRE packaging' },
        { src: T + 'mre-3.jpg', alt: 'MRE cans' } ] },
      { type: 'img', src: T + 'mre-4.jpg', alt: 'MRE meal pouches' },
      { type: 'label', text: 'COMMERCIAL' },
      { type: 'text', text: 'The TACTIKEA commercial is transforming flat-pack furniture ads into something far darker, where drones, rockets, and missiles are marketed like everyday home goods.' },
      { type: 'video', poster: T + 'commercial-video-poster.jpg', src: T + 'commercial.mp4', ratio: '759/427', alt: 'TACTIKEA commercial' },
      { type: 'label', text: 'POSTERS' },
      { type: 'text', text: 'A poster campaign for TACTIKEA styled like authentic IKEA ads, replacing furniture with military “essentials.”' },
      { type: 'img', src: T + 'posters-1.jpg', alt: 'TACTIKEA posters in a citylight display' },
      { type: 'triple', items: [
        { src: T + 'posters-2.jpg', alt: 'TACTIKEA poster' },
        { src: T + 'posters-3.jpg', alt: 'TACTIKEA poster' },
        { src: T + 'posters-4.jpg', alt: 'TACTIKEA poster' } ] },
      { type: 'img', src: T + 'cards-1.jpg', alt: 'TACTIKEA material cards' },
      { type: 'img', src: T + 'cards-2.jpg', alt: 'TACTIKEA ID cards', width: 472 },
    ],
  },
};

// Pages generated from the Figma site (src/pages/*.json), in nav order
for (const n of nav.concat(extraNav)) {
  const f = new URL(`./pages/${n.slug}.json`, import.meta.url);
  try { projects[n.slug] ??= JSON.parse(readFileSync(f, 'utf8')); } catch {}
}
