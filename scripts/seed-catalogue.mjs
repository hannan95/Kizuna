/**
 * Seeds the launch catalogue: categories, charms and three gift sets.
 * Safe to run more than once — existing slugs are skipped.
 *
 *   node scripts/seed-catalogue.mjs
 */
import { config as loadEnv } from "dotenv";
import postgres from "postgres";

loadEnv({ path: ".env.local" });
loadEnv();

const url = process.env.DATABASE_URL;

if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const sql = postgres(url, { prepare: false, max: 1 });

const categories = [
  ["Best Sellers", "best-sellers", "The charms people reach for first.", 1],
  ["New", "new", "The latest links to join the collection.", 2],
  ["Silver", "silver", "Polished stainless steel, made to last.", 3],
  ["Rose Gold", "rose-gold", "Warm rose-gold plates and dangles.", 4],
  ["Gold", "gold", "Golden finishes for a little more shine.", 5],
  ["Hearts", "hearts", "Love, in every shape it takes.", 6],
  ["Animals", "animals", "Pets, butterflies and small creatures.", 7],
  ["Travel", "travel", "Places worth remembering.", 8],
  ["Celestial", "celestial", "Stars, suns and night skies.", 9],
  ["Letters", "letters", "Initials and letter charms.", 10],
  ["Zodiac", "zodiac", "Your sign, in enamel.", 11],
];

const charms = [
  ["Turtle Tide", "turtle-tide", "A silver sea turtle with a blue enamel shell, dangling from a polished link.", "charm-05.webp", "Animals", "silver", 5900, 26, false, 10],
  ["Wishing Stars", "wishing-stars", "Three silver stars and one iridescent star, swaying together.", "charm-06.webp", "Celestial", "silver", 5900, 18, true, 20],
  ["Butterfly Blue", "butterfly-blue", "A silver butterfly with soft blue enamel wings.", "charm-07.webp", "Animals", "silver", 5900, 22, false, 30],
  ["Beach Hut", "beach-hut", "A lifeguard hut on a deep blue enamel beach, for long summer days.", "charm-08.webp", "Travel", "silver", 4900, 35, false, 40],
  ["Sunset Sea", "sunset-sea", "A yellow sun setting over a calm enamel ocean.", "charm-09.webp", "Travel", "silver", 4900, 30, false, 50],
  ["Shell Collector", "shell-collector", "Two starfish and a shell on bright blue enamel.", "charm-10.webp", "Travel", "silver", 4900, 28, false, 60],
  ["Red Sun Waves", "red-sun-waves", "A red sun and gulls over layered blue waves.", "charm-11.webp", "Travel", "silver", 4900, 24, false, 70],
  ["Flower Pup", "flower-pup", "A white puppy in a field of pink flowers, on a rose-gold plate.", "charm-flower-pup.webp", "Animals", "rose-gold", 5900, 16, true, 80],
  ["Puppy Love", "puppy-love", "A rose-gold plate with a puppy holding a pink heart.", "charm-12.webp", "Best Sellers", "rose-gold", 4900, 32, true, 90],
  ["Pink Tulips", "pink-tulips", "A bunch of pink tulips on a rose-gold plate.", "charm-13.webp", "Rose Gold", "rose-gold", 4900, 27, false, 100],
  ["You Are So Loved", "you-are-so-loved", "A pink plate that says it plainly: you are so, so loved.", "charm-14.webp", "Best Sellers", "rose-gold", 4900, 40, true, 110],
  ["Cherry Bow", "cherry-bow", "Two cherries tied with a bow on a soft pink plate.", "charm-15.webp", "Hearts", "rose-gold", 4900, 25, false, 120],
  ["Nested Hearts", "nested-hearts", "Three pink hearts inside each other.", "charm-16.webp", "Hearts", "rose-gold", 4900, 34, false, 130],
  ["Long Day", "long-day", "A dachshund for the days that felt long.", "charm-17.webp", "Animals", "rose-gold", 4900, 21, false, 140],
  ["Butterfly Garden", "butterfly-garden", "Three pink butterflies on a rose-gold plate.", "charm-18.webp", "Animals", "rose-gold", 4900, 19, false, 150],
  ["Lucky Eight", "lucky-eight", "A pink eight ball, for luck you can wear.", "charm-19.webp", "Gold", "gold", 5900, 23, false, 160],
  ["Strawberry Patch", "strawberry-patch", "Four strawberries on a pink plate.", "charm-21.webp", "Rose Gold", "rose-gold", 4900, 26, false, 170],
  ["Pink Lily", "pink-lily", "A single pink lily, painted in enamel.", "charm-23.webp", "New", "rose-gold", 4900, 14, false, 180],
  ["Lucky Sevens", "lucky-sevens", "A slot machine showing three sevens.", "charm-24.webp", "Gold", "gold", 5900, 12, false, 190],
  ["Woven Knot", "woven-knot", "A woven silver square that dangles from the link.", "charm-25.webp", "Silver", "silver", 5900, 20, false, 200],
  ["North Star", "north-star", "A silver north star on a fine chain.", "charm-26.webp", "Celestial", "silver", 5900, 17, false, 210],
  ["Butterfly Rose", "butterfly-rose", "A silver butterfly with a rose-coloured stone.", "charm-27.webp", "Animals", "silver", 5900, 22, false, 220],
  ["Fern Whisper", "fern-whisper", "A silver fern leaf, cast from a real one.", "charm-28.webp", "New", "silver", 5900, 15, false, 230],
  ["Ocean Gull", "ocean-gull", "A gull over blue enamel sea and clouds.", "charm-ocean-gull.webp", "Travel", "silver", 4900, 31, false, 240],
  ["Star Dangle", "star-dangle", "An opalescent star under a polished silver link.", "charm-star-dangle.webp", "Celestial", "silver", 5900, 18, false, 250],
  ["Heart Web", "heart-web", "A red heart at the centre of a fine pink web.", "charm-heart-web.webp", "Hearts", "rose-gold", 4900, 29, false, 260],
];

const giftSets = [
  [
    "The Starter Three",
    "starter-three",
    "Three charms to begin a story: a puppy, a star and a heart.",
    13900,
    "charm-flower-pup.webp",
    1,
    ["puppy-love", "wishing-stars", "you-are-so-loved"],
  ],
  [
    "The Sea Set",
    "sea-set",
    "Four links for people who measure the year in beach days.",
    17900,
    "charm-ocean-gull.webp",
    2,
    ["beach-hut", "sunset-sea", "shell-collector", "ocean-gull"],
  ],
  [
    "The Lucky Set",
    "lucky-set",
    "Eights, sevens and cherries — a little luck for the everyday.",
    14900,
    "charm-19.webp",
    3,
    ["lucky-eight", "lucky-sevens", "cherry-bow"],
  ],
];

async function main() {
  for (const [name, slug, description, sortOrder] of categories) {
    await sql`
      insert into categories (name, slug, description, sort_order)
      values (${name}, ${slug}, ${description}, ${sortOrder})
      on conflict (slug) do nothing
    `;
  }

  const categoryRows = await sql`select id, name from categories`;
  const categoryIds = new Map(categoryRows.map((row) => [row.name, row.id]));

  for (const charm of charms) {
    const [name, slug, description, image, category, material, priceFils, stock, featured, sortOrder] = charm;

    await sql`
      insert into products (
        name, slug, description, details, price_fils, category_id, material,
        image_url, alt_text, stock, is_featured, sort_order
      )
      values (
        ${name}, ${slug}, ${description},
        ${"Stainless steel with enamel. Fits every Kizuna bracelet. Wipe with a soft dry cloth and store away from water."},
        ${priceFils}, ${categoryIds.get(category) ?? null}, ${material},
        ${`/images/${image}`}, ${description}, ${stock}, ${featured}, ${sortOrder}
      )
      on conflict (slug) do nothing
    `;
  }

  for (const [name, slug, description, priceFils, image, sortOrder, slugs] of giftSets) {
    const [bundle] = await sql`
      insert into bundles (name, slug, description, price_fils, image_url, sort_order)
      values (${name}, ${slug}, ${description}, ${priceFils}, ${`/images/${image}`}, ${sortOrder})
      on conflict (slug) do nothing
      returning id
    `;

    const bundleId =
      bundle?.id ?? (await sql`select id from bundles where slug = ${slug}`)[0]?.id;

    if (!bundleId) continue;

    const rows = await sql`
      select id, slug from products where slug in ${sql(slugs)}
    `;

    for (const row of rows) {
      await sql`
        insert into bundle_items (bundle_id, product_id, quantity)
        values (${bundleId}, ${row.id}, 1)
        on conflict (bundle_id, product_id) do nothing
      `;
    }
  }

  const [{ products: productCount }] = await sql`select count(*)::int as products from products`;
  const [{ bundles: bundleCount }] = await sql`select count(*)::int as bundles from bundles`;
  const [{ categories: categoryCount }] = await sql`select count(*)::int as categories from categories`;

  console.log(
    `Catalogue ready: ${categoryCount} categories, ${productCount} charms, ${bundleCount} gift sets.`,
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sql.end();
  });
