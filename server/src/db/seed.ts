import { config } from "../config.js";
import { openDatabase } from "./connection.js";

const products = [
  {
    id: 1,
    name: "Moss Mug",
    imageUrl: "/images/products/moss-mug.png",
    description:
      "A rounded stoneware mug with a generous handle and a mottled moss-green glaze. A little patch of woodland for your morning coffee.",
    priceCents: 2400,
  },
  {
    id: 2,
    name: "Lavender Bowl",
    imageUrl: "/images/products/lavender-bowl.png",
    description:
      "A softly flared bowl in a hazy lavender glaze, with a ring of warm clay at the foot. Made for porridge, berries, and slow mornings.",
    priceCents: 3200,
  },
  {
    id: 3,
    name: "Clay Bud Vase",
    imageUrl: "/images/products/clay-bud-vase.png",
    description:
      "A small terracotta vase with a narrow neck and a softly glazed interior. Just enough room for a garden clipping or a single dried stem.",
    priceCents: 1800,
  },
  {
    id: 4,
    name: "Dusk Cup",
    imageUrl: "/images/products/dusk-cup.png",
    description:
      "A handleless cup with a deep plum glaze that gathers darker near the base. Its gently curved shape settles comfortably between both hands.",
    priceCents: 2200,
  },
  {
    id: 5,
    name: "Fern Breakfast Plate",
    imageUrl: "/images/products/fern-breakfast-plate.png",
    description:
      "A small stoneware plate with a fern impression along the rim and a translucent sage glaze. For toast, sliced fruit, or a pastry still warm from the oven.",
    priceCents: 2800,
  },
  {
    id: 6,
    name: "Moonseed Trinket Dish",
    imageUrl: "/images/products/moonseed-trinket-dish.png",
    description:
      "A shallow oval dish in speckled cream, finished with a tiny crescent pressed into the clay. A bedside home for rings and other small treasures.",
    priceCents: 1600,
  },
  {
    id: 7,
    name: "Ember Candleholder",
    imageUrl: "/images/products/ember-candleholder.png",
    description:
      "A low ceramic holder for a taper candle, with a broad saucer to catch wax. Iron-red glaze pools around the base like the last light of a fire.",
    priceCents: 2600,
  },
  {
    id: 8,
    name: "Hollow Incense Dish",
    imageUrl: "/images/products/hollow-incense-dish.png",
    description:
      "An elongated dish with a small opening for a stick of incense and space to catch the ash. Finished in smoky charcoal with an exposed clay edge.",
    priceCents: 2000,
  },
  {
    id: 9,
    name: "Bramble Pitcher",
    imageUrl: "/images/products/bramble-pitcher.png",
    description:
      "A small-bellied pitcher with a curved handle, a pinched spout, and a dark berry glaze. Equally at home pouring cream or holding a loose bunch of stems.",
    priceCents: 4200,
  },
  {
    id: 10,
    name: "Rainwater Vase",
    imageUrl: "/images/products/rainwater-vase.png",
    description:
      "A tall vase with a soft blue-grey glaze that breaks over subtle vertical ridges. A quiet backdrop for branches, grasses, and unruly flowers.",
    priceCents: 4800,
  },
  {
    id: 11,
    name: "Sage Planter",
    imageUrl: "/images/products/sage-planter.png",
    description:
      "A rounded planter in pale sage with a drainage hole and matching saucer. Sized for a small fern, a trailing cutting, or a kitchen herb.",
    priceCents: 3600,
  },
  {
    id: 12,
    name: "Oat Milk Jug",
    imageUrl: "/images/products/oat-milk-jug.png",
    description:
      "A petite pouring jug with a warm ivory glaze and fine brown speckles. For milk at the breakfast table or a little sauce to share.",
    priceCents: 2400,
  },
  {
    id: 13,
    name: "Night Garden Teapot",
    imageUrl: "/images/products/night-garden-teapot.png",
    description:
      "A rounded teapot glazed in deep forest green, with a fitted lid and a small leaf impression beside the handle. Made for tea that deserves a proper pause.",
    priceCents: 6800,
  },
  {
    id: 14,
    name: "Petal Spoon Rest",
    imageUrl: "/images/products/petal-spoon-rest.png",
    description:
      "A gently folded spoon rest in dusty rose, shaped with a dip for the handle. Keeps a well-used wooden spoon close while something good simmers.",
    priceCents: 1800,
  },
  {
    id: 15,
    name: "Lichen Serving Bowl",
    imageUrl: "/images/products/lichen-serving-bowl.png",
    description:
      "A wide serving bowl with a softly uneven rim and layered olive and cream glaze. Room enough for a generous salad or a pile of orchard fruit.",
    priceCents: 5600,
  },
  {
    id: 16,
    name: "Stillwater Tea Bowl",
    imageUrl: "/images/products/stillwater-tea-bowl.png",
    description:
      "A low tea bowl with a pale celadon interior and a bare clay foot. Fine rings from the wheel sit beneath a glaze the colour of a shaded pond.",
    priceCents: 3000,
  },
  {
    id: 17,
    name: "Acorn Lidded Jar",
    imageUrl: "/images/products/acorn-lidded-jar.png",
    description:
      "A small stoneware jar with a domed lid and a chestnut-brown glaze. A pleasing place for loose tea, keepsakes, or the things that gather on a shelf.",
    priceCents: 3800,
  },
  {
    id: 18,
    name: "Meadow Wall Pocket",
    imageUrl: "/images/products/meadow-wall-pocket.png",
    description:
      "A slim ceramic pocket with a flat back, a hanging hole, and pressed meadow grasses beneath a chalky glaze. Tuck in dried flowers or a few gathered feathers.",
    priceCents: 3400,
  },
];

const db = openDatabase(config.databasePath);

try {
  const insertProduct = db.prepare(`
    INSERT INTO products (id, name, description, price_cents, image_url)
    VALUES (@id, @name, @description, @priceCents, @imageUrl)
    ON CONFLICT(id) DO NOTHING
  `);

  // Backfill images on matching seed products without replacing existing edits.
  const assignMissingImage = db.prepare(`
    UPDATE products
    SET image_url = @imageUrl
    WHERE id = @id AND name = @name AND image_url IS NULL
  `);

  const seedProducts = db.transaction(() => {
    let inserted = 0;
    let imagesAssigned = 0;

    for (const product of products) {
      inserted += insertProduct.run(product).changes;
      imagesAssigned += assignMissingImage.run(product).changes;
    }

    return { inserted, imagesAssigned };
  });

  const { inserted, imagesAssigned } = seedProducts();

  console.log(
    `Seed complete: ${inserted} products added, ${products.length - inserted} already present.`,
  );
  console.log(`Images assigned to ${imagesAssigned} existing products.`);
} finally {
  db.close();
}
