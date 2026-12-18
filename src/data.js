/**
 * Static content for the app. Copy lives here so screens stay presentational.
 *
 * Sourced from DESIGN_AND_INFORMATION_BIBLE_Cup_of_Compassion.md and
 * HANDOFF_Cup_of_Compassion_Books_1-3.md. Section references below (§) point
 * back into the Bible so any change can be traced to its source.
 *
 * All strings are plain text (not HTML). Templates run them through esc()
 * from dom.js before injecting, so an ampersand or angle bracket in copy can
 * never break the markup — and the same strings stay safe to use with
 * textContent.
 *
 * TWO RULES THIS FILE ENFORCES, BOTH LOAD-BEARING:
 *
 * 1. The six current publishing editions use the settled Book 1-6 library
 *    sequence shown in their verified download filenames and catalog.
 *
 * 2. Nothing offers to prepare legal documents. The positioning is fixed: we
 *    do not prepare legal documents, we help families arrive prepared.
 */

import {
  homeIcon, booksIcon, bookIcon, cartIcon, clipboardIcon, messageIcon, peopleIcon, shelfIcon,
} from './icons.js';

/* ==========================================================================
   Brand (Bible §1, §6, §7)
   ========================================================================== */

/**
 * Two names live here, and they are not interchangeable.
 *
 * `app` is the product the reader opens: the Compassion Hub. `name` is the
 * publishing imprint and book series the Hub carries — A Cup of Compassion —
 * and it stays on every book footer, disclaimer, and copyright line, because
 * that is what is printed inside the editions themselves.
 */
/**
 * The Hub's public address. Every canonical tag, sitemap entry, and piece of
 * structured data is built from it, so it is written once.
 */
export const SITE_URL = 'https://thecompassionhub.org';

export const COMPASSION_ESTATES_URL = 'https://compassion-estates.vercel.app/';
export const FUTURE_CHAMPS_URL = 'https://future-champs-website.vercel.app/';

export const BRAND = {
  name: 'A Cup of Compassion',
  series: 'A Cup of Compassion',
  app: 'The Compassion Hub',
  appBy: 'A Cup of Compassion',
  appFull: 'The Compassion Hub',
  tagline: 'Build it. Document it. Pass it on.',
  author: 'Pamella Grear',
  logo: '/assets/library/brand/a-cup-of-compassion-logo.png?v=official-brand-20260819',
  authorTagline: 'Author | Legacy Advocate | Community Leader | Compassion Educator',
  headshot: '/assets/network/pamella-grear.jpg',
  publisher: 'Pam Grear Publishing LLC · Columbus, Ohio',
  /* The address printed inside the books. Until it forwards to the Hub it
     shows a registrar placeholder, so the app itself points readers at `web`. */
  site: 'www.acupofcompassion.com',
  web: 'thecompassionhub.org',
  email: 'pamella@acupofcompassion.com',
  social: '@acupofcompassion',
  closing: 'Keep on giving. Keep on being.',
  blessing: 'Blessings.',
};

/**
 * The series' own channel, supplied and confirmed by Pamella directly — which
 * is what the app was waiting on before linking any of it (Bible §11).
 */
const SERIES_YOUTUBE = {
  id: 'youtube',
  label: 'YouTube',
  handle: '@acupofcompassion7490',
  url: 'https://youtube.com/@acupofcompassion7490?si=qkfTArSfOUSsmA-u',
};

/**
 * The series' accounts, printed in the sidebar and the footer on every screen.
 * @acupofcompassion is the series' own handle, not Pamella's personal one —
 * hers are PAMELLA_SOCIAL_LINKS, and her Network card carries those instead.
 */
/**
 * Pamella's digital business card. The card itself is a standalone page
 * (card.html, served at /card) so it can be shared as a plain link; the app
 * points at it from Home, About, the sidebar, and the phone app bar.
 */
export const BUSINESS_CARD = {
  href: '/card',
  image: '/assets/card/Pamella-Grear-digital-card.png',
  imageName: 'Pamella-Grear-digital-card.png',
  vcard: '/assets/card/Pamella-Grear.vcf',
  vcardName: 'Pamella-Grear.vcf',
};

export const SOCIAL_LINKS = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@acupofcompassion',
    url: 'https://www.instagram.com/acupofcompassion',
  },
  SERIES_YOUTUBE,
];

/**
 * Pamella's own profiles, supplied and confirmed by her directly (Bible §11).
 *
 * The Instagram address she gave carried a share token and a QR campaign tag.
 * Both identify the share she sent rather than the profile, and the token
 * expires, so only the canonical profile path is kept. The Facebook address is
 * the share URL exactly as she supplied it: Facebook resolves it to her
 * profile, and the profile's own address is not known here to put in its place.
 */
export const PAMELLA_SOCIAL_LINKS = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@pamfoster5899',
    url: 'https://www.instagram.com/pamfoster5899',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Pamella Grear',
    url: 'https://www.facebook.com/share/1EM22uPG3U/',
  },
];

/**
 * The footer line from every book (Bible §1), with one change for the web: the
 * books print www.acupofcompassion.com, which does not yet forward anywhere, so
 * on screen the line carries the Hub's own address instead.
 */
export const FOOTER_LINE = `${BRAND.web} | ${BRAND.email} | ${BRAND.social}`;

/** Verbatim from Bible §7 — do not rewrite. */
export const ABOUT_AUTHOR = [
  'Pamella Grear is the founder of The Compassion Hub, a movement dedicated to helping individuals and families live with purpose, lead with compassion, and leave a meaningful legacy for generations to come. For more than three decades, Pamella has served her community through nonprofit leadership, family advocacy, caregiving support, business development, and educational outreach. Her life’s work has been centered on one simple belief: compassion should not end with today — it should become tomorrow’s inheritance.',
  'As an author, speaker, and educator, Pamella teaches that legacy is far more than financial wealth. It is the intentional passing down of love, wisdom, faith, family values, assets, and opportunity. Through her writing, workshops, and educational resources, she encourages families to prepare with purpose — to have the conversations, and create the documents, that preserve both relationships and generational wealth.',
  'Pamella believes every family deserves more than memories. They deserve a roadmap that protects what generations have worked so hard to build.',
];

/** Verbatim from Bible §7. */
export const PERSONAL_INVITATION =
  'If this book has encouraged you, do not let the conversation end here. Take the next step toward protecting your family, preserving your values, and creating a lasting legacy. Your greatest gift may not be what you leave behind. It may be the preparation you make today.';

/** Verbatim from Bible §7 — the fix for defect L1. */
export const LEGAL_POSITIONING = 'We do not prepare legal documents. We help families arrive prepared.';

export const INDIVIDUAL_EBOOK_PRICE = 7.99;

/**
 * The first-visit welcome message, condensed from Pamella's welcome letter.
 * Shown once, in the onboarding sheet — never as a wall of the full letter.
 * Points at screens that actually exist in this app (Bible §1's rule against
 * promising what has not been built applies here too).
 */
export const ONBOARDING = {
  eyebrow: `A note from ${BRAND.author}`,
  title: 'Welcome to The Compassion Hub',
  letter: [
    'It is my honor to welcome you into a community built on one simple belief: compassion has the power to change lives, strengthen families, and transform generations.',
    'Whether you are here to preserve your family history, organize your legacy, or simply grow into the person you were created to be, The Compassion Hub is a place to learn, a place to grow, and a place to build something that outlasts you.',
  ],
  quote: 'Compassion is love put into action.',
  featuresLabel: 'What you’ll find here',
  features: [
    /* The books are sold, not free. What is free is the reading drawn from
       them — say exactly that, so nobody repeats "six free books". */
    { title: 'Free reading', body: `Six short readings from the series, free in the app. The full books are $${INDIVIDUAL_EBOOK_PRICE} each.` },
    { title: 'The Legacy Inventory', body: 'A free, printable worksheet for what your family will need to know.' },
    { title: 'The shop', body: 'Full editions, the Companion Workbook, and The Compassion Legacy Journal.' },
  ],
  closing: 'Welcome home.',
};

/* ==========================================================================
   Navigation
   ========================================================================== */

export const TABS = [
  { id: 'home', label: 'Home', icon: homeIcon },
  { id: 'series', label: 'Series', icon: booksIcon },
  { id: 'read', label: 'Read', icon: bookIcon },
  { id: 'legacy', label: 'Legacy', icon: clipboardIcon },
  { id: 'shop', label: 'Shop', icon: cartIcon },
  { id: 'messages', label: 'Messages', icon: messageIcon },
];

/**
 * Tools: the two screens that are about the reader's own material and the
 * people around it, rather than about the series. They hang off one button in
 * the sidebar and one tab on a phone.
 */
export const TOOLS = [
  {
    id: 'library',
    label: 'My Library',
    icon: shelfIcon,
    blurb: 'Everything you have saved or bought, with both file formats ready to download.',
  },
  {
    id: 'network',
    label: 'Network',
    icon: peopleIcon,
    blurb: 'The people Pamella works alongside, and how to reach each of them directly.',
  },
];

/** Which nav tab should read as current for a given screen. */
export const TAB_OF = {
  home: 'home',
  series: 'series',
  book: 'series',
  read: 'read',
  lesson: 'read',
  legacy: 'legacy',
  shop: 'shop',
  product: 'shop',
  cart: 'shop',
  checkout: 'shop',
  'checkout-success': 'shop',
  messages: 'messages',
  tools: 'tools',
  library: 'tools',
  network: 'tools',
};

/* The wall is read and written through this origin first (api/messages.js);
   the Edge Function is the fallback for a deployment without its Supabase key. */
export const COMPASSION_API_URL = '/api/messages';
export const COMPASSION_FALLBACK_URL =
  'https://qxeadbfvsagupoykirer.supabase.co/functions/v1/compassion-messages';

/**
 * The six welcome notes the wall's migration seeds as approved. Shown, clearly
 * labelled as notes from the Hub itself, when the live wall cannot be reached,
 * so the page is never just an error. Kept word for word with
 * supabase/migrations/20260818022152_create_compassion_messages.sql.
 */
export const WALL_STARTER_NOTES = [
  'You are not alone in this season. Take a breath, release what you cannot carry, and trust that good days are still ahead.',
  'May you remember that small steps still move you forward. Be gentle with yourself today.',
  'You are deeply loved. Let that truth be the anchor that holds you steady no matter what comes.',
  'Some days are harder than others. Keep choosing hope—one moment, one breath, one step at a time.',
  'Kindness you show today may be the light someone else needs to keep going. Thank you for being that light.',
  'There is purpose in your story. What you have been through can become a source of strength for someone else.',
].map((message, i) => ({
  id: `starter-${i + 1}`,
  display_name: 'The Compassion Hub',
  community: 'A note from us',
  message,
  created_at: '',
}));

/* ==========================================================================
   File formats
   ========================================================================== */

/**
 * Every paid title ships as both a PDF and an EPUB, and the reader says which
 * one they actually want before they buy. `both` is the default because it
 * costs the same and covers the reader who prints at home and reads on a phone.
 */
export const FORMATS = [
  { id: 'both', label: 'Both formats', sub: 'PDF and EPUB — recommended' },
  { id: 'pdf', label: 'PDF only', sub: 'Fixed layout, best for printing' },
  { id: 'epub', label: 'EPUB only', sub: 'Reflowable, best for e-readers and phones' },
];

export const DEFAULT_FORMAT = 'both';
export const FORMAT_IDS = FORMATS.map((f) => f.id);
/** Short form for cart lines and library rows. */
export const FORMAT_SHORT = { both: 'PDF + EPUB', pdf: 'PDF', epub: 'EPUB' };

/**
 * Cover JPGs previously shipped with a one-year immutable cache lifetime.
 * Keep a shared revision on every preview URL so mobile `src`, desktop
 * `srcset`, full-size links, and social previews all move together whenever
 * corrected artwork is published.
 */
export const COVER_ASSET_REVISION = '20260818-pamella-grear-2';
const revisionedCover = (path) => `${path}?v=${COVER_ASSET_REVISION}`;

/* ==========================================================================
   The books and their verified download editions
   ========================================================================== */

export const BOOK_STATUS = {
  ready: { label: 'Available now', tone: 'gold' },
  'bundle-only': { label: 'In the collection', tone: 'teal' },
  layout: { label: 'In production', tone: 'neutral' },
  drafting: { label: 'Being written', tone: 'neutral' },
};

/**
 * Every publication is addressed by one slug. The two download editions and
 * the two cover renditions all hang off it, so a title can never end up with
 * a PDF from one book and a cover from another.
 *
 * The covers are the production cover art lifted out of the EPUBs at
 * 1600 x 2560 by tools/extract_library_covers.py, with a 640px thumbnail for
 * grids. Both are listed with checksums in assets/library/catalog.json.
 */
const bookAssets = (slug) => ({
  epub: `/assets/library/epub/${slug}.epub`,
  pdf: `/assets/library/pdf/${slug}.pdf`,
  cover: revisionedCover(`/assets/library/covers/${slug}.jpg`),
  coverThumb: revisionedCover(`/assets/library/covers/thumbs/${slug}.jpg`),
});

/**
 * Commissioned illustrated covers for resources that are not embedded inside
 * an EPUB. They use the same full/thumbnail contract as the production books,
 * so every grid and detail screen can render them through `coverArt()`.
 */
const productCoverAssets = (slug) => ({
  cover: revisionedCover(`/assets/library/covers/products/${slug}.jpg`),
  coverThumb: revisionedCover(`/assets/library/covers/products/thumbs/${slug}.jpg`),
});

/** The flagship series cover displayed on the Compassion Hub home page. */
export const HOME_COVER = productCoverAssets('A-Cup-of-Compassion-Home');

/**
 * `slug` is the book's public address, /books/<slug>. It is part of every link
 * anyone has shared, so once published it does not change.
 */
export const BOOKS = [
  {
    id: 'benefit', slug: 'the-benefit-of-having-compassion', seriesLabel: 'Book 1', title: 'The Benefit of Having Compassion', designId: 'DAHPs1e2Od0',
    pages: 25, words: '≈4,200 words', status: 'ready', price: INDIVIDUAL_EBOOK_PRICE,
    assets: bookAssets('A-Cup-of-Compassion-01-The-Benefit-of-Having-Compassion'),
    blurb: 'The doorway into the series: compassion as a practice you can learn, model, and make visible.',
    anchor: { text: 'If ye have faith as a grain of mustard seed, ye shall say unto this mountain, Remove hence to yonder place; and it shall remove; and nothing shall be impossible unto you.', ref: 'Matthew 17:20 · KJV' },
    spine: ['Compassion learned at home - Pastor Foster as the model', 'What compassion actually is, and what it costs', 'Everyday care: kitchen herbs and oils, in traditional-use framing', 'The compassion crisis, and why self-compassion comes first', 'The forty seconds that measurably change a patient’s outcome', 'Family Keepers, and compassion organised into service'],
    scriptures: ['Matthew 20:34', 'Matthew 15:32', 'Matthew 9:36', 'Matthew 14:14', 'Luke 7:13', 'Mark 1:41'], wellnessNote: true,
  },
  {
    id: 'nurtured', slug: 'born-or-nurtured-in-compassion', seriesLabel: 'Book 2', title: 'Are You Born in Compassion or Nurtured in It?', designId: 'DAHPtMCqeWs',
    pages: 22, words: '≈1,600 words', status: 'ready', price: INDIVIDUAL_EBOOK_PRICE,
    assets: bookAssets('A-Cup-of-Compassion-02-Born-or-Nurtured-in-Compassion'),
    blurb: 'The question the whole series turns on, put to real people and answered in their own words.',
    anchor: { text: 'But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, Meekness, temperance: against such there is no law.', ref: 'Galatians 5:22-23 · KJV' },
    spine: ['Made in the image - where the argument starts', 'And where it complicates: all have sinned', 'Voices for “born in it”', 'Voices for “nurtured into it”', 'Compassion as a choice you keep making', 'Reflection questions, and Pouring the Cup'],
    scriptures: ['Genesis 1:27', 'Romans 3:23', 'Galatians 5:22-23'],
  },
  {
    id: 'legacy', slug: 'compassion-and-legacy', seriesLabel: 'Book 3', title: 'Compassion and Legacy', designId: 'DAHPxYb83RQ',
    pages: 26, words: '≈1,800 words', status: 'ready', price: INDIVIDUAL_EBOOK_PRICE,
    assets: bookAssets('A-Cup-of-Compassion-03-Compassion-and-Legacy'), flagship: true,
    blurb: 'Compassion that outlives you has to be written down. A practical invitation to prepare with purpose.',
    anchor: { text: 'A good man leaveth an inheritance to his children’s children: and the wealth of the sinner is laid up for the just.', ref: 'Proverbs 13:22 · KJV' },
    spine: ['What happens to a family with no plan', 'Compassion is intentional, or it is only a feeling', 'Generational wealth, defined honestly', 'Getting started with a licensed attorney', 'The Legacy Inventory, page by page'],
    scriptures: ['Proverbs 13:22'], legalNote: true,
  },
  {
    id: 'confusion', slug: 'compassion-or-confusion', seriesLabel: 'Book 4', title: 'Compassion or Confusion?', designId: 'DAHPpCDXy-s',
    pages: 15, words: '≈3,100 words', status: 'ready', price: INDIVIDUAL_EBOOK_PRICE,
    assets: bookAssets('A-Cup-of-Compassion-04-Compassion-or-Confusion'),
    blurb: 'A reflective guide to recognizing the difference between compassionate love, self-abandonment, and patterns that diminish your voice.',
    anchor: null,
    spine: ['When love starts to feel unclear', 'Compassion is not self-abandonment', 'The pattern tells the truth', 'Boundaries can be gentle and firm', 'Choose the love that lifts'], scriptures: [],
  },
  {
    id: 'commitment', slug: 'compassion-and-commitment', seriesLabel: 'Book 5', title: 'Compassion and Commitment', designId: 'DAHPpbNcwyE',
    pages: 16, words: '≈3,200 words', status: 'ready', price: INDIVIDUAL_EBOOK_PRICE,
    assets: bookAssets('A-Cup-of-Compassion-05-Compassion-and-Commitment'),
    blurb: 'A faith-centered relationship guide to practicing compassion, commitment, honest communication, and daily repair.',
    anchor: { text: 'Two are better than one; because they have a good reward for their labour… and a threefold cord is not quickly broken.', ref: 'Ecclesiastes 4:9-12 · KJV' },
    spine: ['A relationship is a daily practice', 'What compassion brings to love', 'Commitment gives love a foundation', 'When a relationship feels like confinement', 'Seven daily practices and an action plan'],
    scriptures: ['1 Corinthians 13:4-8', 'Ecclesiastes 4:9-12', 'Colossians 3:12-14', 'Ephesians 4:32', 'Mark 10:9'],
  },
  {
    id: 'companionship', slug: 'compassion-and-companionship', seriesLabel: 'Book 6', title: 'Compassion and Companionship', designId: 'DAHQDC0Itq0',
    pages: 16, words: '≈3,000 words', status: 'ready', price: INDIVIDUAL_EBOOK_PRICE,
    assets: bookAssets('A-Cup-of-Compassion-06-Compassion-and-Companionship'),
    blurb: 'Companionship is compassion that stays: friendship that has carried weight across decades, distance, and ordinary days.',
    anchor: { text: 'It is of the LORD’s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.', ref: 'Lamentations 3:22-23 · KJV' },
    spine: ['Compassionship: naming a kind of friendship that stays', 'Friendships that survive distance and decades', 'Milestones, memory, and showing up', 'Becoming neighbours again', 'Acts of compassionship in ordinary life'],
    scriptures: ['Ephesians 4:32', 'Psalm 103:13', 'Lamentations 3:22-23'],
  },
];

export const bookById = (id) => BOOKS.find((b) => b.id === id);

/* ==========================================================================
   Shop catalogue (Handoff §5 pricing, §7 build order; Bible §9)
   ========================================================================== */

export const CATEGORIES = ['Free', 'Books', 'Collections', 'Companions'];

/**
 * `buyable: false` is reserved for future products that are not yet built.
 *
 * `shelved: true` goes further: the product is not shown, linked, routed, or
 * listed in the sitemap at all. A shop full of "Planned" cards reads as a
 * catalogue of things that do not exist, and an assistant summarising the
 * shop repeats them as if they did. The Church & Small-Group Leader's Kit is
 * the one planned item left on the shelf, because it is the next one being
 * built. Remove `shelved` once a product can actually be delivered.
 */
export const PRODUCTS = [
  {
    id: 'inventory-worksheet',
    kind: 'Free worksheet',
    title: 'The Legacy Inventory Worksheet',
    price: 0,
    badge: 'FREE',
    cats: ['Free'],
    buyable: true,
    free: true,
    goTo: 'legacy',
    assets: {
      ...bookAssets('A-Cup-of-Compassion-Legacy-Inventory-Workbook'),
      ...productCoverAssets('A-Cup-of-Compassion-Legacy-Inventory-Workbook-Illustrated'),
    },
    note: '10 pages · PDF & EPUB',
    about: 'Pulled straight out of Compassion and Legacy: every asset, policy, document, heirloom, and story your family will need you to have written down. Open it, print it, and fill it in on paper or on your own device. Nothing you write is sent anywhere.',
  },
  {
    id: 'compassion-card',
    kind: 'Free download',
    title: 'The 40-Second Compassion Card',
    price: 0,
    badge: 'FREE',
    cats: ['Free'],
    buyable: true,
    free: true,
    /* Drawn in the browser by src/cards.js from the forty-seconds lesson, so
       the free download is real and needs no email address. */
    card: 'forty',
    assets: productCoverAssets('A-Cup-of-Compassion-40-Second-Compassion-Card'),
    note: 'One page · bulletin insert',
    about: 'A single page for a church bulletin or a break room wall: what forty seconds of real attention does for a person, and the four things to do with them.',
  },
  {
    id: 'benefit',
    kind: 'eBook',
    title: 'The Benefit of Having Compassion',
    price: INDIVIDUAL_EBOOK_PRICE,
    badge: 'START HERE',
    cats: ['Books'],
    buyable: true,
    book: 'benefit',
    note: 'PDF & EPUB · yours forever',
    about: 'The longest book in the series and the natural place to begin — compassion as something taught, practised, and measurable, anchored in Matthew 17:20.',
  },
  {
    id: 'nurtured', kind: 'eBook', title: 'Are You Born in Compassion or Nurtured in It?', price: INDIVIDUAL_EBOOK_PRICE,
    badge: '', cats: ['Books'], buyable: true, book: 'nurtured', note: 'PDF & EPUB · yours forever',
    about: 'A thoughtful exploration of where compassion begins, how it is practiced, and the examples that help it grow.',
  },
  {
    id: 'legacy', kind: 'eBook', title: 'Compassion and Legacy', price: INDIVIDUAL_EBOOK_PRICE,
    badge: '', cats: ['Books'], buyable: true, book: 'legacy', note: 'PDF & EPUB · yours forever',
    about: 'A practical invitation to prepare with purpose and make care visible in the plans, stories, and conversations you leave behind.',
  },
  {
    id: 'confusion', kind: 'eBook', title: 'Compassion or Confusion?', price: INDIVIDUAL_EBOOK_PRICE,
    badge: '', cats: ['Books'], buyable: true, book: 'confusion', note: 'PDF & EPUB · yours forever',
    about: 'A reflective guide to clear boundaries, self-respect, and the difference between love that lifts and patterns that diminish.',
  },
  {
    id: 'commitment', kind: 'eBook', title: 'Compassion and Commitment', price: INDIVIDUAL_EBOOK_PRICE,
    badge: '', cats: ['Books'], buyable: true, book: 'commitment', note: 'PDF & EPUB · yours forever',
    about: 'A faith-centered guide to honest communication, daily repair, and the practices that give relationships a dependable foundation.',
  },
  {
    id: 'companionship', kind: 'eBook', title: 'Compassion and Companionship', price: INDIVIDUAL_EBOOK_PRICE,
    badge: '', cats: ['Books'], buyable: true, book: 'companionship', note: 'PDF & EPUB · yours forever',
    about: 'A warm reflection on friendship, belonging, and the ordinary ways people show up for one another across seasons of life.',
  },
  {
    id: 'first-three',
    kind: 'Collection',
    title: 'The First Three Books',
    price: 19,
    badge: 'BEST VALUE',
    cats: ['Collections'],
    buyable: true,
    note: 'Books 1-3 · PDF & EPUB',
    includes: ['benefit', 'nurtured', 'legacy'],
    about: 'The first three books in the series: The Benefit of Having Compassion, Are You Born in Compassion or Nurtured in It?, and Compassion and Legacy. Each edition is included in both PDF and EPUB formats.',
  },
  {
    id: 'workbook',
    kind: 'Workbook',
    title: 'The Companion Workbook',
    price: 19,
    badge: '',
    cats: ['Companions'],
    buyable: true,
    assets: {
      ...bookAssets('A-Cup-of-Compassion-Companion-Workbook'),
      ...productCoverAssets('A-Cup-of-Compassion-Companion-Workbook-Illustrated'),
    },
    note: '28 pages · PDF & EPUB',
    about: 'Seven parts for every book in the series: overview, key concepts, reflection, a guided exercise, journaling pages, a discussion guide, and action steps. Built for kitchen tables and small groups alike.',
  },
  {
    id: 'compassion-legacy-journal',
    kind: 'Journal',
    title: 'The Compassion Legacy Journal',
    price: 25,
    originalPrice: 37,
    badge: 'SALE',
    cats: ['Companions'],
    buyable: true,
    assets: {
      pdf: '/assets/library/pdf/The-Compassion-Legacy-Journal.pdf',
      cover: revisionedCover('/assets/library/covers/The-Compassion-Legacy-Journal.jpg'),
      coverThumb: revisionedCover('/assets/library/covers/thumbs/The-Compassion-Legacy-Journal.jpg'),
      coverFit: 'contain',
    },
    note: '13 pages · illustrated PDF · twelve guided letters',
    about: 'Twelve guided letters for the people you love, the generations you may never meet, and the people trusted to carry your legacy forward. Each prompt helps you preserve the meaning behind the plans, property, stories, and acts of compassion you leave behind.',
  },
  {
    id: 'church-license',
    kind: 'Group licence',
    title: 'Church & Small-Group Licence',
    price: 149,
    badge: '',
    cats: ['Collections'],
    // Not for sale: a group licence needs a fulfilment route — the licence
    // document, the per-congregation copy counting, and the invoice — and none
    // of that exists yet. Every other paid product resolves to downloadable
    // editions through `assets`, `includes`, or `includesProducts`; this one
    // resolves to cover art only, so selling it would take $149 and deliver no
    // files. It is also absent from api/_catalog.js, which is what actually
    // stops the charge. Restore `buyable: true` and the catalogue entry
    // together, once fulfilment is real.
    buyable: false,
    status: 'Coming soon',
    assets: productCoverAssets('A-Cup-of-Compassion-Church-Small-Group-Licence'),
    note: '25 copies · one invoice',
    about: `Twenty-five copies of the collection for a congregation, a ministry, or a small group, on a single invoice. One study, one language, everybody on the same page. The licence is not on sale yet — write to ${BRAND.email} to hear when it opens.`,
  },
  {
    id: 'six-set',
    kind: 'Collection',
    title: 'The Complete Six-Book Set',
    price: 39,
    badge: '',
    cats: ['Collections'],
    buyable: true,
    note: 'All six books · PDF & EPUB',
    includes: ['benefit', 'nurtured', 'legacy', 'confusion', 'commitment', 'companionship'],
    about: 'Every finished book in the A Cup of Compassion series, delivered in both PDF and EPUB formats.',
  },
  {
    id: 'six-plus-workbook',
    kind: 'Collection',
    title: 'Six-Book Set + Companion Workbook',
    price: 67,
    badge: '',
    cats: ['Collections'],
    buyable: true,
    note: 'Six books + workbook · PDF & EPUB',
    includes: ['benefit', 'nurtured', 'legacy', 'confusion', 'commitment', 'companionship'],
    includesProducts: ['workbook'],
    about: 'The complete six-book set together with the 28-page Companion Workbook, all in PDF and EPUB formats.',
  },
  {
    id: 'conversation-kit',
    shelved: true,
    kind: 'Toolkit',
    title: 'The Family Legacy Conversation Kit',
    price: 27,
    badge: 'NEXT',
    cats: ['Companions'],
    buyable: false,
    status: 'In production',
    assets: productCoverAssets('A-Cup-of-Compassion-Family-Legacy-Conversation-Kit'),
    note: 'Scripts & checklists',
    about: 'Word-for-word scripts for raising estate planning with a parent who will not discuss it, a sibling who resents it, or an adult child who thinks it is morbid — plus the inventory and a first-72-hours checklist.',
  },
  {
    id: 'devotional',
    shelved: true,
    kind: 'Devotional',
    title: 'The 30-Day Compassion Devotional',
    price: 17,
    badge: '',
    cats: ['Companions'],
    buyable: false,
    status: 'Planned',
    assets: productCoverAssets('A-Cup-of-Compassion-30-Day-Devotional'),
    note: '30 days · KJV',
    about: 'A month of short readings, each anchored in a KJV passage, each ending with one thing to actually do that day.',
  },
  {
    id: 'caregiving',
    shelved: true,
    kind: 'Guide',
    title: 'Compassion in Caregiving: Burnout & Boundaries',
    price: 17,
    badge: '',
    cats: ['Companions'],
    buyable: false,
    status: 'Planned',
    assets: productCoverAssets('A-Cup-of-Compassion-Caregiving-Burnout-Boundaries'),
    note: 'For family caregivers',
    about: 'For the daughter who became a nurse overnight and the husband who has not slept properly in two years. What burnout does, what boundaries protect, and why neither is a failure of love.',
  },
  {
    id: 'leaders-kit',
    kind: 'Leader’s kit',
    title: 'Church & Small-Group Leader’s Kit',
    price: 97,
    badge: '',
    cats: ['Companions'],
    buyable: false,
    status: 'Planned',
    assets: productCoverAssets('A-Cup-of-Compassion-Church-Small-Group-Leaders-Kit'),
    note: 'Six sessions · slides',
    about: 'Everything a ministry leader needs to run the series as a six-week study: session plans, discussion prompts, slides, and handouts.',
  },
  {
    id: 'youth',
    shelved: true,
    kind: 'Edition',
    title: 'Youth & School Edition',
    price: 47,
    badge: '',
    cats: ['Companions'],
    buyable: false,
    status: 'Planned',
    assets: productCoverAssets('A-Cup-of-Compassion-Youth-School-Edition'),
    note: 'Classroom-ready',
    about: 'The series rewritten for younger readers, with classroom activities and a family take-home page for each unit.',
  },
  {
    id: 'training-deck',
    shelved: true,
    kind: 'Training',
    title: 'Caregiver Team Training Deck',
    price: 149,
    badge: '',
    cats: ['Companions'],
    buyable: false,
    status: 'Planned',
    assets: productCoverAssets('A-Cup-of-Compassion-Caregiver-Team-Training-Deck'),
    note: 'For agencies & facilities',
    about: 'A staff training deck for home-care agencies and residential facilities — compassion as a measurable clinical practice, not a personality trait.',
  },
];

export const productById = (id) => PRODUCTS.find((p) => p.id === id);

/** Everything a visitor can see in the shop: the shelf minus `shelved`. */
export const LISTED_PRODUCTS = PRODUCTS.filter((p) => !p.shelved);
export const listedProductById = (id) => LISTED_PRODUCTS.find((p) => p.id === id);

/**
 * Every product ID a purchase of `id` entitles the reader to.
 *
 * A set is sold as one line on the receipt, so the library only ever records
 * the set. Without this expansion someone who paid $39 for the six-book set
 * was still shown "Buy now" on all six books, and every book page told them
 * the files were available after purchase — which they already were.
 *
 * `includes` lists book IDs and `includesProducts` lists product IDs; the two
 * are resolved separately because a book's own product is found by its `book`
 * field rather than by a matching ID.
 */
export function entitledProductIds(id) {
  const product = productById(id);
  if (!product) return [];

  const fromBooks = (product.includes || [])
    .map((bookId) => PRODUCTS.find((p) => p.book === bookId))
    .filter(Boolean)
    .map((p) => p.id);

  return [...new Set([id, ...fromBooks, ...(product.includesProducts || [])])];
}

/** Every buyable book, in series order — the six individual editions. */
export const BOOK_PRODUCTS = BOOKS
  .map((book) => PRODUCTS.find((p) => p.book === book.id))
  .filter(Boolean);

/**
 * The publications a product delivers, each with its downloads and cover art.
 * One title for a single book or workbook; every included title for a set.
 * Drives both the download panel and the cover previews.
 */
export function titlesForProduct(product) {
  const titles = [];
  const add = (title, assets) => {
    const key = assets?.pdf || assets?.cover;
    if (assets && key && !titles.some((t) => (t.assets.pdf || t.assets.cover) === key)) {
      titles.push({ title, assets });
    }
  };

  if (product.book) {
    const book = bookById(product.book);
    if (book) add(book.title, book.assets);
  }
  add(product.title, product.assets);
  (product.includes || []).map(bookById).filter(Boolean)
    .forEach((book) => add(book.title, book.assets));
  (product.includesProducts || []).map(productById).filter(Boolean)
    .forEach((included) => add(included.title, included.assets));

  return titles;
}

/* ==========================================================================
   Free reading (drawn from the content spines, Bible §8)
   ========================================================================== */

export const LESSONS = [
  {
    id: 'forty-seconds',
    featured: true,
    glyph: '40',
    title: 'The forty seconds that change everything',
    mins: '4 min read',
    from: 'The Benefit of Having Compassion',
    verse: {
      text: 'So Jesus had compassion on them, and touched their eyes: and immediately their eyes received sight, and they followed him.',
      ref: 'Matthew 20:34 · KJV',
    },
    body: [
      'There is a finding that comes up again and again in the research on clinical compassion, and it is almost annoyingly small: about forty seconds. Forty seconds of undivided, unhurried attention from a caregiver measurably changes how a patient experiences their illness — their anxiety, their pain, their willingness to follow through on what they were told to do.',
      'Forty seconds. Less time than it takes to find a parking space. The research is gathered in Compassionomics, by Stephen Trzeciak and Anthony Mazzarelli, and the part that should stop you is not the size of the effect. It is how cheap the intervention is, and how rarely it happens anyway.',
      'Because compassion is not scarce. Time is not really the problem either. What is scarce is the decision to be fully present with one person for the length of a short song, without reaching for the door handle.',
      'The gospels keep describing this same motion. Jesus sees, he is moved, he stops, he touches. The seeing comes first. Almost everything else in this series follows from that order.',
    ],
    practice: [
      'Put the phone face down and out of reach — not in your hand.',
      'Sit, if the other person is sitting. Standing rushes a conversation whether you mean it to or not.',
      'Ask one question you do not already know the answer to.',
      'Say nothing while they answer it. Nothing at all.',
    ],
  },
  {
    id: 'own-cup',
    glyph: '☕',
    title: 'You cannot pour from a cup you never fill',
    mins: '5 min read',
    from: 'The Benefit of Having Compassion',
    verse: {
      text: 'The LORD is merciful and gracious, slow to anger, and plenteous in mercy.',
      ref: 'Psalm 103:8 · KJV',
    },
    body: [
      'There is a particular kind of tired that belongs to people who are good at caring for others. It does not look like laziness. It looks like competence, right up until it does not.',
      'Kristin Neff’s work names three things that make up self-compassion, and none of them are indulgence. Kindness toward yourself instead of judgement. Recognising that struggle is part of a shared human experience rather than evidence that you specifically are failing. And mindfulness — seeing your own difficulty clearly, without either dramatising it or pretending it is not there.',
      'People who care for others professionally and privately tend to be fluent in all three, on behalf of everybody but themselves. They will sit with a friend’s guilt for an hour and give their own none of the same patience.',
      'The mercy in Psalm 103 is described as plenteous. Not rationed, and not reserved for other people. If you would not say it to someone you love, do not say it to yourself.',
    ],
    practice: [
      'Name the thing you are being hard on yourself about, out loud or on paper.',
      'Say it back the way you would say it to a friend. Notice how much the wording changes.',
      'Ask what you would actually need in order to keep going. Then arrange one piece of it.',
    ],
  },
  {
    id: 'born-or-nurtured',
    glyph: '?',
    title: 'Born in it, or nurtured into it?',
    mins: '5 min read',
    from: 'Are You Born in Compassion or Nurtured in It?',
    verse: {
      text: 'So God created man in his own image, in the image of God created he him; male and female created he them.',
      ref: 'Genesis 1:27 · KJV',
    },
    body: [
      'Ask a room full of people whether compassion is something you are born with, and the room splits. Both halves are certain. Both halves have a story that proves it.',
      'The case for born in it starts in Genesis. Made in the image of a God repeatedly described as merciful — so the capacity is standard issue, installed at the factory, present in everyone whether or not they ever use it.',
      'The case for nurtured into it starts about three verses of human history later. All have sinned. Whatever we were made with, we are demonstrably capable of walking past someone who needs us. Compassion that is never practised atrophies exactly like a muscle.',
      'Paul lists the fruit of the Spirit and every item on it is a behaviour, not a temperament. Longsuffering is not a mood. Gentleness is not a personality type. They are things you do, repeatedly, until they become things you are.',
      'The honest answer is that the question is a false choice, and the useful answer is that it does not matter. You did not choose your starting capacity. You choose today’s.',
    ],
    practice: [
      'Think of the most compassionate person you know. Ask yourself whether they were always that way.',
      'Ask the same question about yourself, ten years ago.',
      'Pick one item from Galatians 5:22-23 and practise only that one, this week.',
    ],
  },
  {
    id: 'confusion',
    glyph: '⚖',
    title: 'When compassion gets confused',
    mins: '4 min read',
    from: 'A series reflection',
    note: 'The book on this theme is still being written. This is a short reflection on the idea, not an extract.',
    verse: {
      text: 'And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ’s sake hath forgiven you.',
      ref: 'Ephesians 4:32 · KJV',
    },
    body: [
      'Compassion has a shadow, and the shadow looks almost identical from the outside. Both of them say yes. Both of them show up. Both of them cost you something.',
      'The difference is what happens to the other person. Compassion moves someone toward standing up. Enabling holds them exactly where they are, comfortably, indefinitely — and it does it while both of you are calling it love.',
      'Givers get confused about this more than anyone, because the tell is not in the act. It is in the pattern. Once is help. The fortieth time, with no change in either direction, is something else, and refusing to look at it is not tenderheartedness. It is avoidance wearing tenderheartedness as a coat.',
      'A boundary is not the opposite of compassion. It is the shape compassion takes when it intends to still be standing next year.',
    ],
    practice: [
      'Pick one situation where you keep saying yes. Ask what has changed since the first time.',
      'Ask whether your help is moving toward an ending, or has quietly become the arrangement.',
      'Say the smaller yes — the specific, bounded one — instead of the unlimited one.',
    ],
  },
  {
    id: 'legacy-is-more',
    glyph: '✦',
    title: 'Legacy is more than money',
    mins: '6 min read',
    from: 'Compassion and Legacy',
    verse: {
      text: 'A good man leaveth an inheritance to his children’s children: and the wealth of the sinner is laid up for the just.',
      ref: 'Proverbs 13:22 · KJV',
    },
    body: [
      'Read Proverbs 13:22 slowly and notice how far it reaches. Not to his children. To his children’s children. The verse is describing something built to outlast the person who built it, and to outlast the first generation who inherits it.',
      'Most families do not lose what they built through bad luck. They lose it through silence. A house with no will attached goes to probate. Land held by eleven heirs with no agreement between them gets sold at a fraction of its worth because nobody can agree not to sell it. A policy with a former spouse still named as beneficiary pays out exactly as written, regardless of what everybody knew was intended.',
      'None of that is a failure of love. It is a failure of documentation, and it is entirely preventable, and preventing it costs less than most families assume.',
      'But a legacy is also the part no document holds. The recipes. The way your grandmother answered the phone. What your family believes about money, and work, and who you help when you do not have to. That gets passed down too, and it gets passed down whether or not you are deliberate about it.',
      'Compassion that stops when you do was only ever a mood. Written down, arranged, and told to the people who will need it, it becomes an inheritance.',
      'One thing this series will never do is prepare that paperwork for you. We are educators. The documents themselves are drawn up by a licensed attorney in your state, and there is no shortcut around that. What we can do is make sure you walk into that attorney’s office already knowing what you own, what you want, and who you want it to go to.',
    ],
    practice: [
      'Open the Legacy Inventory and fill in one section — just one.',
      'Check the beneficiary named on every policy and retirement account. Beneficiary designations override a will.',
      'Tell one person where your documents are kept. A plan nobody can find is not a plan.',
    ],
  },
  {
    id: 'compassionship',
    glyph: '∞',
    title: 'Compassionship: friendship that carries weight',
    mins: '4 min read',
    from: 'Compassion and Companionship',
    verse: {
      text: 'Like as a father pitieth his children, so the LORD pitieth them that fear him.',
      ref: 'Psalm 103:13 · KJV',
    },
    body: [
      'Some friendships are company. You enjoy each other, you keep up, and if one of you moved away it would be sad and it would also be survivable.',
      'Others are load-bearing. They have been through a diagnosis, a funeral, a divorce, a move across an ocean, and they came out the other side heavier and better. There was no word for that, so this series made one: compassionship.',
      'Compassionship is what happens when friendship and compassion stop being two separate things. It is the friend who books the flight without being asked. Who remembers the anniversary of the hard day. Who tells you the truth in the specific tone that lets you actually hear it.',
      'Lamentations says the LORD’s compassions are new every morning. Not stockpiled. Renewed, daily, by someone who keeps choosing to. Human compassionship works the same way, which is why the long friendships are never the effortless ones. They are the ones somebody kept deciding on.',
    ],
    practice: [
      'Name the person who has carried weight for you. Actually name them.',
      'Tell them. Not a reaction to a photo — a sentence about a specific time they showed up.',
      'Put one hard anniversary in your calendar for someone else, with a reminder.',
    ],
  },
];

export const lessonById = (id) => LESSONS.find((l) => l.id === id);
export const FEATURED_LESSON = LESSONS.find((l) => l.featured);
export const LESSON_TOTAL = LESSONS.length;

/* ==========================================================================
   The Legacy Inventory (Bible §8, §9 — the highest-value reusable asset)
   ========================================================================== */

/**
 * Bible §9 and Handoff §6 are explicit: this ships as something completed on
 * the user's own device, NOT as a web form posting to a server. Storing other
 * families' account and policy details would make this app a target and a
 * data-privacy obligation.
 *
 * So the worksheet asks for nothing. It lists what to gather and the questions
 * to answer, and the only thing the app remembers is which sections you have
 * worked through. No field on this screen accepts an account number.
 */
export const INVENTORY_PRIVACY =
  'This worksheet has no fields to type into, by design. It tells you what to gather and what to ask — you write the answers on paper, or on a document that never leaves your own device. The Compassion Hub stores none of it, and nothing on this screen is sent anywhere. The only thing saved is a tick against the sections you have finished, kept in this browser.';

/**
 * The first line of /legacy-inventory answers the question the page is named
 * for, straight away, so a reader — or an assistant quoting the page — has the
 * whole answer before the first heading.
 */
export const INVENTORY_ANSWER =
  'Write down what you own, your accounts, your insurance, where your documents are, your heirlooms, your wishes, and the people in charge — then tell one person where the list is kept. This free worksheet walks you through all seven, one section at a time.';

/**
 * Why the worksheet exists, from Pamella's own family. Kept to the facts she
 * has shared; it is the paragraph no insurer's checklist can write.
 */
export const INVENTORY_STORY = [
  'When Pamella Grear’s mother passed, she left seven children — and no will, no trust, and no instructions.',
  'The Legacy Inventory is the list that family needed: what there is, where it is kept, what was wanted, and who should be called. It is pulled from Compassion and Legacy, Book 3 in the series, and it is free.',
];

export const INVENTORY = [
  {
    id: 'property',
    title: 'What you own',
    sub: 'Home, land, vehicles, business interests',
    prompts: [
      'Every property, with the county it sits in and where the deed is kept.',
      'Whose name is actually on each deed and title — not who everyone assumes.',
      'Vehicles, trailers, equipment, and where the titles live.',
      'Any business interest, and what the operating agreement says happens to it.',
    ],
  },
  {
    id: 'accounts',
    title: 'Accounts',
    sub: 'Banking, retirement, investments',
    prompts: [
      'Each institution and the type of account — not the account number, on this page.',
      'Who is named as beneficiary on each one. Check it, do not assume it.',
      'Anything held jointly, and with whom.',
      'Debts as well as assets: mortgages, loans, cards, anything secured against property.',
    ],
    note: 'Beneficiary designations override a will. An out-of-date one pays exactly as written.',
  },
  {
    id: 'insurance',
    title: 'Insurance',
    sub: 'Life, final expense, long-term care',
    prompts: [
      'Each policy: the carrier, roughly what it covers, and who holds the paperwork.',
      'The named beneficiary on every policy, confirmed this year.',
      'Any employer policy that ends when the job does.',
      'Who to phone to make a claim, and what they will ask for.',
    ],
  },
  {
    id: 'documents',
    title: 'Documents, and where they live',
    sub: 'Will, trust, directives, certificates',
    prompts: [
      'Will, trust, power of attorney, healthcare directive — which exist, and which do not yet.',
      'The attorney who prepared them, and how to reach that office.',
      'Birth, marriage, military, and citizenship records.',
      'Safe deposit box, home safe, or filing cabinet — the location and how to get into it.',
    ],
    note: 'These are prepared by a licensed attorney in your state. This page is how you arrive ready.',
  },
  {
    id: 'heirlooms',
    title: 'Heirlooms and belongings',
    sub: 'The things with meaning and no price',
    prompts: [
      'The ring, the quilt, the tools, the Bible with the handwriting in the front.',
      'For each one: the item, the person, and why — in a single sentence.',
      'Anything two people both expect to receive. Write that down now, not later.',
      'Photographs, and who has the negatives or the files.',
    ],
    note: 'Most family arguments after a death are not about money. They are about a specific object nobody wrote a name beside.',
  },
  {
    id: 'memories',
    title: 'Memories and wishes',
    sub: 'The part no document holds',
    prompts: [
      'The recipes only you make correctly.',
      'The stories your grandchildren will not hear from anyone else.',
      'What your faith has meant, in your own words.',
      'A letter to each person who will need one. Date it and put it with the documents.',
    ],
  },
  {
    id: 'people',
    title: 'The people',
    sub: 'Who carries this out',
    prompts: [
      'Executor, trustee, and guardian — named, asked, and willing.',
      'The attorney, and any accountant or financial adviser.',
      'Who gets called first, and who calls everybody else.',
      'One person who knows this worksheet exists and where to find it.',
    ],
    note: 'A plan nobody can find is not a plan.',
  },
];

/* ==========================================================================
   The network
   ========================================================================== */

/**
 * Pamella's LegalShield associate link, carried exactly as she supplied it.
 * The tracking parameters on the end are what credit the referral to her, so
 * the address is never tidied up or shortened — it is copied verbatim or not
 * used at all. It hangs off her Network entry rather than PAMELLA_SOCIAL_LINKS,
 * which is the Instagram and Facebook she uses personally.
 */
export const LEGALSHIELD_LINK = {
  id: 'legalshield',
  label: 'LegalShield',
  handle: 'pamelafostergrear',
  url: 'https://pamelafostergrear.prospectbylegalshield.com/presentation/video.basic-preferred-premium-idshield-product-overview?utm_campaign=legalshield&utm_medium=sms&utm_source=ios&utm_content=video_5515&utm_term=basic-preferred-premium-idshield-product-overview&utm_distributor=131552002&utm_contact=6206003&third_party_username=pamelafostergrear',
};

/**
 * The people around the series, each with one way to reach them — the email
 * or the website they gave, and nothing they did not.
 *
 * `headshot` is the person's own photo, filed under assets/network/ as
 * `<id>.jpg` at 512 x 512 (see the README there). Where one is still null the
 * card renders a lettered placeholder tile of exactly the same size, so the
 * grid keeps its shape whether a photo has arrived or not.
 */
export const NETWORK = [
  {
    id: 'pamella-grear',
    name: 'Pamella Grear',
    title: 'Compassion Legacy Planner',
    org: BRAND.name,
    email: 'acupofcompassion@gmail.com',
    website: null,
    headshot: '/assets/network/pamella-grear.jpg',
    socials: [...PAMELLA_SOCIAL_LINKS, SERIES_YOUTUBE, LEGALSHIELD_LINK],
    note: 'Author of the series and the person behind the Legacy Inventory.',
  },
  {
    id: 'j-douglas-bailey',
    name: 'J. Douglas Bailey',
    title: 'Identity Protection',
    org: null,
    email: 'JLJJ7@yahoo.com',
    website: null,
    headshot: '/assets/network/j-douglas-bailey.jpg',
    socials: [],
    note: 'Identity protection — safeguarding the records a family plan depends on.',
  },
  {
    id: 'james-mann',
    name: 'James Mann',
    title: 'Licensed Insurance Agent',
    org: 'Mann Insurance Group',
    email: null,
    website: 'http://www.manninsurancegroup.com',
    headshot: '/assets/network/james-mann.jpg',
    socials: [],
    note: 'Licensed insurance agent — policies, beneficiaries, and final expense cover.',
  },
  {
    id: 'anthony-t-scott',
    name: 'Anthony T. Scott',
    title: 'Founder & CEO',
    org: 'My Last Farewell',
    email: 'info@mylastfarewell.com',
    website: 'https://www.mylastfarewell.com',
    headshot: '/assets/network/anthony-t-scott.jpg',
    socials: [
      { id: 'linkedin', label: 'LinkedIn', handle: 'anthony-t-scott-mlf', url: 'https://www.linkedin.com/in/anthony-t-scott-mlf/' },
    ],
    note: 'Legacy Videos and Digital Wills — a person’s stories, and their written will read aloud, recorded on camera and kept encrypted.',
  },
  {
    id: 'john-ross-moyler',
    name: 'John-Ross Moyler',
    title: 'AI & Business Consultant',
    org: 'Collective AI',
    email: null,
    website: 'https://collectiveai.info',
    headshot: '/assets/network/john-ross-moyler.jpg',
    socials: [
      { id: 'linkedin', label: 'LinkedIn', handle: 'jr-moyler', url: 'https://www.linkedin.com/in/jr-moyler' },
    ],
    note: 'AI and business consulting — the systems side of building something that lasts.',
  },
];

export const networkById = (id) => NETWORK.find((person) => person.id === id);

/**
 * The About page portrait is Pamella's own Network headshot rather than a
 * second copy of the same photograph, so replacing that one file updates both
 * screens. Null if the headshot is ever removed — the About header simply
 * renders without a portrait, exactly as it did before there was one.
 */
export const AUTHOR_PORTRAIT = networkById('pamella-grear')?.headshot ?? null;

/** Nobody on this page prepares legal documents either (Bible §7). */
export const NETWORK_NOTE =
  'These are independent professionals, listed so you can reach them directly. A Cup of Compassion does not employ them or prepare legal documents itself, and listing someone here is an introduction, not an endorsement of any product they sell. One disclosure: Pamella is an independent LegalShield associate, so she may be paid if you join LegalShield through the link on her card.';

/* ==========================================================================
   Library status
   ========================================================================== */

export const STATUS_GROUPS = [
  {
    id: 'library',
    title: 'Complete digital library',
    severity: 'fixed-in-text',
    intro: 'Every A Cup of Compassion book is now included in the app in both PDF and EPUB editions, alongside the two companion workbooks.',
    items: [
      'Six individual books, each with a PDF and an EPUB edition, each sold on its own as well as inside the sets.',
      'The Companion Workbook in a 28-page printable PDF and a reflowable EPUB edition.',
      'The Legacy Inventory Workbook in a 10-page printable PDF and a reflowable EPUB edition.',
      'Production cover art for all eight titles at 1600 × 2560, extracted from the EPUB masters and served with a 640px thumbnail.',
      'All download files have a published checksum in the library catalog so damaged or incomplete copies can be detected immediately.',
    ],
  },
  {
    id: 'publication',
    title: 'Publication safeguards',
    severity: 'open',
    intro: 'The library files are complete. These are the ordinary publisher checks to keep current before a public sales launch.',
    items: [
      'Keep the education-only legal framing and disclaimer wherever legacy-planning material is promoted.',
      'Retain the traditional-use wellness framing in Book 1 and avoid presenting it as medical advice.',
      'The A Cup of Compassion Instagram and YouTube links are published in the app, and Pamella’s own Instagram and Facebook are on her Network card. Confirm any further platform before adding it.',
      'Everyone on the Network page is listed with the contact detail and the headshot they supplied. Re-confirm before changing or adding an entry.',
    ],
  },
];

/* ==========================================================================
   The Compassion Player
   --------------------------------------------------------------------------
   Original music written and recorded for the series. The files are served
   from the app's own origin, so the deployed Content-Security-Policy needs no
   media exception (`media-src` inherits `default-src 'self'`).

   `seconds` is read from each file's MPEG frame headers and is a starting
   estimate only — the player replaces it with the browser's own duration as
   soon as the track loads, so a re-encoded file can never show a stale time.

   Two pairs share an ID3 title because they are alternate takes of the same
   song. They are labelled Take I and Take II rather than silently merged.
   ========================================================================== */

export const TRACKS = [
  {
    id: 'building-generational-wealth',
    title: 'Building Generational Wealth',
    src: '/assets/audio/building-generational-wealth.mp3',
    seconds: 266,
  },
  {
    id: 'generational-magic',
    title: 'Generational Magic',
    src: '/assets/audio/generational-magic.mp3',
    seconds: 77,
  },
  {
    id: 'generational-magic-too',
    title: 'Generational Magic Too',
    take: 'Take I',
    src: '/assets/audio/generational-magic-too.mp3',
    seconds: 272,
  },
  {
    id: 'generational-magic-too-ii',
    title: 'Generational Magic Too',
    take: 'Take II',
    src: '/assets/audio/generational-magic-too-ii.mp3',
    seconds: 269,
  },
  {
    id: 'my-real-god',
    title: 'My Real God',
    take: 'Take I',
    src: '/assets/audio/my-real-god.mp3',
    seconds: 358,
  },
  {
    id: 'my-real-god-ii',
    title: 'My Real God',
    take: 'Take II',
    src: '/assets/audio/my-real-god-ii.mp3',
    seconds: 363,
  },
  {
    id: 'compassion-kids',
    title: 'Compassion Kids With a Future Champ Mind',
    src: '/assets/audio/compassion-kids.mp3',
    seconds: 55,
  },
];

export const PLAYER = {
  title: 'The Compassion Player',
  subtitle: 'Original music from the series',
  artist: BRAND.series,
  /* Shown when the browser refuses to start audio without a gesture. */
  blockedHint: 'Tap play to start the music.',
};

export const trackById = (id) => TRACKS.find((t) => t.id === id);

/* ==========================================================================
   Margaret — the in-app guide
   --------------------------------------------------------------------------
   Margaret answers questions about how to move around the app. Two things
   matter about how she is wired:

   1. She talks to `/api/margaret` on this origin, never to a model provider
      directly. The provider key stays on the server, and `connect-src 'self'`
      in vercel.json needs no widening.

   2. Until that endpoint is configured she answers from MARGARET_TOPICS
      below. This is not a language model — it is keyword matching over the
      app's own navigation — so it must only ever describe the app.

   LEGAL_POSITIONING binds Margaret exactly as it binds every screen: she
   explains the app, she never advises.
   ========================================================================== */

export const MARGARET = {
  name: 'Margaret',
  role: 'Your guide to the Hub',
  avatar: '/assets/library/brand/margaret.jpg',
  apiUrl: '/api/margaret',
  greeting:
    'Hello, I am Margaret. I can help you find your way around The Compassion Hub — the books, the free reading, the Legacy Inventory, your library, or the shop. What are you looking for?',
  /*
   * Shown once per conversation, under the greeting.
   *
   * What you type here leaves the device: the question and the recent
   * transcript are posted to this site, and on to a helper service when one is
   * configured. That is the one place in the app where anything you type is
   * sent anywhere, so it is stated up front rather than buried — and it is why
   * the privacy answer below no longer says the message wall is the only thing
   * that leaves your device.
   */
  disclosure:
    'Margaret helps you navigate this app. What you type is sent to be answered, so please leave out account numbers and personal details. She does not give legal, financial, or medical advice.',
};

/**
 * Margaret's own story — shown when her picture is tapped inside the chat
 * panel. Plain paragraphs, escaped like every other string in this file; the
 * one sentence named in `MARGARET_BIO_HIGHLIGHT` is rendered in bold by
 * splitting the paragraph around it at render time, so no markup lives here.
 */
export const MARGARET_BIO = {
  heading: 'About Margaret',
  paragraphs: [
    'She was a teacher: She started her education and a 26-year career with the Catholic Diocese of Ohio, Martin Deporres in the area of childhood development. Even though the hourly wages were not comfortable for taking care of her family, she settled in to take advantage of special offers, such as meals, holiday gifts and clothing for her children. She was able to teach her own children along with the other students. She felt the benefits outweighed any wage she could have received. She would tell stories of parents not picking the children up because they knew she would take them home and love on them . This gave her the tremendous joy. She taught God’s word and lived in God’s word. “She believed with God all things are possible” and she walked the talk. We were one of the single parent families in our community without food stamps and a landlord glory to God!',
    'She was an entrepreneur and a Phenomenal Woman: She explored the world of Real Estate and property development. She began to accumulate properties to fix up, rent, sell. She blessed many of her children with starter properties which included first family homes and multi units. Over 15 unites in 1970 est. 200K-250K value where today’s value est in a trust to be worth $2.2–$3 million. She believed in the “Parable of the Talents”. She had the soul abilities to operate single-handedly with her sword, the word of God. It’s the fire in her eyes and the flash of her teeth, the swing in her waist and the joy in her feet, a Phenomenal Woman. Now you understand Just why her head’s not bowed. She didn’t shout or jump about Or have to talk real loud. When you see her passing, It ought to make you proud. She would say, It’s in the click of my heels, The bend of my hair, the palm of my hands, The need for my care. ’Cause, I’m a woman Phenomenally yes that’s me, Margaret!',
    'She was a believer: “All things are possible when you believe”. She trusted the Lord that her family would be blessed, and all that she has given and been there to give that many will reap as they sow. Due to her sowing, her grandchildren are blessed and as far as she knows no one is on food stamps and many are blessed with their own property and land. To God be the glory! Blessings!',
    'She was love and Loved: In a serious kind of way, she loved but did not play when it came to God’s business or hers. Over the 95 plus years she lovely gave of herself, making many stronger and did not apologize and never compromised. Hard work, giving and loving the lord was her life long longevity. She also liked to walk for miles, singing and praying. She exercised with conscience eating up into her nineties. Her last days were with family and friends full of love. She gave kisses, and hugs around the neck to all who set at her bedside. She sang and smiled and loved out loud. Her last works of art are a collection of her children. “The Bushel and a Peck” collection. In closing out the way Margaret would have it...“I love you, with a bushel and a peck and a hug around your neck”',
  ],
};

/** The one sentence in `MARGARET_BIO` that renders in bold. */
export const MARGARET_BIO_HIGHLIGHT =
  'Over 15 unites in 1970 est. 200K-250K value where today’s value est in a trust to be worth $2.2–$3 million.';

/** Tapped straight into the composer — the fastest path to a useful answer. */
export const MARGARET_SUGGESTIONS = [
  'Where can I browse properties?',
  'What is Future Champs?',
  'What can I read for free?',
  'How do I use the Legacy Inventory?',
  'Where are my downloads?',
  'What is this app?',
];

/**
 * Margaret's offline knowledge. Each topic carries the words that should
 * summon it, the answer, and the screens worth opening afterwards.
 * `weight` breaks ties when a question matches more than one topic.
 */
export const MARGARET_TOPICS = [
  {
    id: 'compassion-estates',
    keywords: ['compassion estates', 'browse properties', 'view properties', 'book properties', 'vacation', 'rental', 'rentals', 'book a stay', 'book a property', 'booking', 'lodging', 'accommodation', 'accommodations'],
    answer: 'Compassion Estates is a separate website where you can view and book from a curated list of properties provided by Pamella Grear. Open Compassion Estates from Home or the desktop sidebar, or visit https://compassion-estates.vercel.app/. Check the site for current property details, availability, prices, and booking terms.',
    links: ['home'],
    weight: 4,
  },
  {
    id: 'future-champs',
    keywords: ['future champs', 'future champ', 'compassion kids', 'the champs', 'meet the champs', 'children s books', 'childrens books', 'kids books', 'books for kids', 'books for children', 'coloring book', 'colouring book', 'in training for life', 'teachers and families'],
    answer: 'Future Champs: The Compassion Kids is a children’s character series from Pamella Grear and The Compassion Hub, based in Bexley, Ohio — “In Training for Life.” It builds character, compassion, and kindness, and helps every child grow confidence for life, with books, a Meet the Champs page, and a Teachers & Families section. You can start with the free Meet the Future Champs guide and intro coloring book. Open Future Champs from Home or the desktop sidebar, or visit https://future-champs-website.vercel.app/.',
    links: ['home'],
    weight: 4,
  },
  {
    id: 'overview',
    keywords: ['what is this', 'about the app', 'compassion hub', 'help', 'hello', 'hi', 'start', 'what can you do', 'who are you'],
    answer:
      'The Compassion Hub is the home for Pamella Grear’s A Cup of Compassion series. You can read six free lessons (the full books are $7.99 each), browse and buy the books, work through the Legacy Inventory, keep everything in My Library, and leave a public message of compassion. Everything is reachable from the navigation — the sidebar on a computer, the bar along the bottom on a phone.',
    links: ['home', 'series', 'read'],
  },
  {
    id: 'read',
    keywords: ['read', 'reading', 'free', 'lesson', 'lessons', 'sample', 'preview', 'chapter'],
    answer:
      'Open Read to find six complete lessons, free and in full text — nothing is locked and no account is needed. Tap a lesson to read it, then mark it as read to keep track. Your progress is stored on this device only.',
    links: ['read', 'home'],
    weight: 2,
  },
  {
    id: 'series',
    keywords: ['book', 'books', 'series', 'title', 'titles', 'author', 'pamella', 'volume'],
    answer:
      'The Series page lists all six books in A Cup of Compassion in publication order. Open any one for its description, what it covers, and its download editions. About Pamella tells you more about the author.',
    links: ['series', 'about'],
  },
  {
    id: 'legacy',
    keywords: ['legacy', 'inventory', 'worksheet', 'gather', 'estate', 'documents', 'print', 'family'],
    answer:
      'The Legacy Inventory is a printable worksheet. It lists what to gather and who to talk to, section by section, and you can mark each section as gathered. It deliberately has nothing to type into — the app never stores your account, policy, or property details. Use the print button and fill in the paper copy.',
    links: ['legacy', 'disclaimer'],
    weight: 2,
  },
  {
    id: 'shop',
    keywords: ['buy', 'shop', 'purchase', 'price', 'cost', 'cart', 'checkout', 'order', 'pay', 'store'],
    answer:
      'The Shop holds the individual books, the collections, and the companions. Add what you want to the cart, then Checkout opens a secure Stripe page. Payment is handled entirely by Stripe — this app never sees your card.',
    links: ['shop', 'cart'],
    /* "How much do the books cost?" is a shop question, not a series one. */
    weight: 2,
  },
  {
    id: 'library',
    keywords: ['download', 'downloads', 'library', 'my library', 'epub', 'pdf', 'format', 'my books', 'access', 'unlock', 'bought', 'save', 'saved', 'later', 'save for later'],
    answer:
      'My Library, under Tools, holds everything you have bought or saved, with both file formats a click away. Purchases unlock there as soon as Stripe confirms your payment, and anything you tap “Save for later” on waits there too. The free downloads are listed for everyone.',
    links: ['library', 'tools', 'shop'],
    weight: 2,
  },
  {
    id: 'network',
    keywords: ['network', 'professional', 'professionals', 'planner', 'advisor', 'referral', 'who does pamella work with', 'partners'],
    answer:
      'The Network page, under Tools, lists the independent professionals Pamella works alongside and how to reach each of them directly. They are introductions, not endorsements, and A Cup of Compassion does not employ them. Pamella is an independent LegalShield associate and may be paid if you join through her link.',
    links: ['network', 'tools'],
    weight: 2,
  },
  {
    id: 'messages',
    keywords: ['message', 'messages', 'wall', 'share', 'post', 'note', 'community', 'submit'],
    answer:
      'Messages of Compassion is a public wall. You can read the approved notes, and the form at the bottom lets you add your own. Every message is reviewed before it appears, so yours will not show up immediately.',
    links: ['messages'],
  },
  {
    id: 'music',
    keywords: ['music', 'song', 'songs', 'player', 'audio', 'sound', 'playing', 'mute', 'volume', 'track'],
    answer:
      'That is The Compassion Player — original music from the series. The music note button at the bottom of the screen opens it, where you can play, pause, skip, change the volume, or pick a track from the list. It remembers your choice the next time you visit.',
  },
  {
    id: 'legal',
    keywords: ['legal', 'will', 'trust', 'lawyer', 'attorney', 'advice', 'disclaimer', 'tax', 'medical'],
    answer:
      `${LEGAL_POSITIONING} Nothing here is legal, financial, or medical advice, and I cannot give any either — please take your questions to a licensed professional in your state. The Disclaimers page sets this out in full, and the Network page lists professionals you can contact directly.`,
    links: ['disclaimer', 'network'],
    weight: 3,
  },
  {
    id: 'privacy',
    keywords: ['privacy', 'account', 'sign in', 'login', 'data', 'stored', 'track', 'cookie', 'analytics'],
    answer:
      'There is no account and no sign-in. Your reading progress, your inventory progress, your library, and your cart are kept in this browser only. Two things do leave your device, and both because you asked for them: a message you submit to the public wall, and whatever you type to me — your question and our recent conversation are sent to be answered. Please keep account numbers and personal details out of both. The site sets no cookies; the one thing it counts is a visit that arrived from an AI assistant such as ChatGPT — which assistant, which page, and the date, nothing about you.',
    links: ['legacy', 'disclaimer'],
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'instagram', 'reach', 'support', 'question for pamella', 'speak'],
    answer:
      'You can find Pamella’s email and social links on the Network page and in the footer of every page. About Pamella has more on her work and how to get in touch.',
    links: ['network', 'about'],
    /* "How do I contact Pamella?" is about reaching her, not about her books. */
    weight: 2,
  },
];

/** Where Margaret can offer to take you. */
export const MARGARET_LINK_LABELS = {
  home: 'Home',
  series: 'The Series',
  read: 'Read free lessons',
  legacy: 'The Legacy Inventory',
  shop: 'Shop',
  cart: 'Your cart',
  library: 'My Library',
  tools: 'Tools',
  network: 'Network',
  messages: 'Messages of Compassion',
  about: 'About Pamella',
  disclaimer: 'Disclaimers',
};
