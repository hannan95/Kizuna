/** Charm-count rewards shown in the cart drawer. Order matters: lowest first. */
export const REWARD_TIERS = [
  { charms: 3, title: "A little gift", detail: "A free charm pouch with 3 charms." },
  { charms: 6, title: "The bracelet", detail: "A free silver bracelet base with 6 charms." },
  { charms: 12, title: "Free shipping", detail: "Free delivery in the UAE with 12 charms." },
] as const;

export const NEXT_TIER_MESSAGE = "Add more charms to unlock the next reward.";
