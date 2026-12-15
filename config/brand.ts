/**
 * Single source of truth for brand copy, links and imagery.
 * Change the Instagram handle, contact email or any headline here.
 */
export const brand = {
  name: "Kizuna",
  kanji: "絆",
  meaning: "bond, connection",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kizuna.example",

  instagramHandle: "@shopkizuna.ae",
  instagramUrl: "https://instagram.com/shopkizuna.ae",
  contactEmail: "hello@kizuna.example",

  comingSoonLabel: "Coming Soon",
  tagline: "Keep the connection.",
  headline: "Keep the connection.",
  intro:
    "Kizuna is a new jewellery house — charm bracelets, pendants, watches and bracelets, chosen one piece at a time. Join the list and be first through the door when we launch.",

  preview: [
    {
      src: "/images/charm-flower-pup.webp",
      alt: "Rose-gold Kizuna charm plate printed with a white puppy sitting in a field of pink flowers",
    },
    {
      src: "/images/charm-star-dangle.webp",
      alt: "Silver Kizuna charm with an opalescent star dangling beneath a polished link",
    },
    {
      src: "/images/charm-heart-web.webp",
      alt: "Pink Kizuna charm plate with a red heart at the centre of a delicate spiderweb pattern",
    },
    {
      src: "/images/charm-ocean-gull.webp",
      alt: "Silver Kizuna charm plate showing a gull flying over blue enamel ocean and clouds",
    },
  ],

  story: {
    eyebrow: "The meaning",
    heading: "One link for every person who made you.",
    paragraphs: [
      "In Japanese, kizuna (絆) means the bonds that hold people together — the quiet, unbreakable threads between friends, families and the people we choose.",
      "An Italian charm bracelet is built the same way. You begin with a single link, then add the ones that mean something: a first trip, a person, a year you never want to forget. Because it grows with you, the finished bracelet is never really finished.",
      "We are making ours in small batches, in silver and rose gold, with charms designed in-house and finished by hand.",
    ],
  },

  perks: {
    eyebrow: "Why join",
    heading: "The list opens doors first.",
    items: [
      {
        title: "First access",
        body: "Shop the launch collection before it goes public — including the charms we only make in small numbers.",
      },
      {
        title: "Launch discount",
        body: "A thank-you code for waitlist members, valid on your first order when the store opens.",
      },
      {
        title: "First pick of new charms",
        body: "Vote on upcoming designs and claim new charms before they sell through.",
      },
    ],
  },

  instagram: {
    eyebrow: "Behind the scenes",
    heading: "We are already sharing the making of it.",
    body: "New charms, the design process and the occasional unboxing — all on Instagram.",
    cta: "Follow on Instagram",
  },

  footer: {
    note: "Charms, pendants, watches and bracelets, made to be collected.",
  },
} as const;

export type BrandPreviewImage = (typeof brand.preview)[number];
