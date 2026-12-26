# Claychemy product images

Created with the built-in image generation tool, one individual image per product in `server/src/db/seed.ts`. These are generated catalog illustrations for the assignment, styled as ceramic product photographs.

## Files and usage

The PNG files live in `client/public/images/products/`. Vite serves them at `/images/products/<filename>.png`; use the API's `imageUrl` as the image source. Each product has its own square image.

Run `npm.cmd run db:seed` from `server` to attach paths to an existing seeded catalog. The seed inserts new products with images and fills null image URLs on matching existing product IDs and names. Existing non-null image URLs, names, descriptions, prices, and orders are preserved.

| Product ID | Product | Image |
| --- | --- | --- |
| 1 | Moss Mug | [moss-mug.png](../client/public/images/products/moss-mug.png) |
| 2 | Lavender Bowl | [lavender-bowl.png](../client/public/images/products/lavender-bowl.png) |
| 3 | Clay Bud Vase | [clay-bud-vase.png](../client/public/images/products/clay-bud-vase.png) |
| 4 | Dusk Cup | [dusk-cup.png](../client/public/images/products/dusk-cup.png) |
| 5 | Fern Breakfast Plate | [fern-breakfast-plate.png](../client/public/images/products/fern-breakfast-plate.png) |
| 6 | Moonseed Trinket Dish | [moonseed-trinket-dish.png](../client/public/images/products/moonseed-trinket-dish.png) |
| 7 | Ember Candleholder | [ember-candleholder.png](../client/public/images/products/ember-candleholder.png) |
| 8 | Hollow Incense Dish | [hollow-incense-dish.png](../client/public/images/products/hollow-incense-dish.png) |
| 9 | Bramble Pitcher | [bramble-pitcher.png](../client/public/images/products/bramble-pitcher.png) |
| 10 | Rainwater Vase | [rainwater-vase.png](../client/public/images/products/rainwater-vase.png) |
| 11 | Sage Planter | [sage-planter.png](../client/public/images/products/sage-planter.png) |
| 12 | Oat Milk Jug | [oat-milk-jug.png](../client/public/images/products/oat-milk-jug.png) |
| 13 | Night Garden Teapot | [night-garden-teapot.png](../client/public/images/products/night-garden-teapot.png) |
| 14 | Petal Spoon Rest | [petal-spoon-rest.png](../client/public/images/products/petal-spoon-rest.png) |
| 15 | Lichen Serving Bowl | [lichen-serving-bowl.png](../client/public/images/products/lichen-serving-bowl.png) |
| 16 | Stillwater Tea Bowl | [stillwater-tea-bowl.png](../client/public/images/products/stillwater-tea-bowl.png) |
| 17 | Acorn Lidded Jar | [acorn-lidded-jar.png](../client/public/images/products/acorn-lidded-jar.png) |
| 18 | Meadow Wall Pocket | [meadow-wall-pocket.png](../client/public/images/products/meadow-wall-pocket.png) |

## Exact prompt set

Each generation used the following shared prompt, followed immediately by that product's subject text below. Background transparency was disabled. No reference images were supplied.

```text
Use case: product-mockup
Asset type: square ecommerce product photograph for Claychemy handmade ceramics, 1024x1024 composition.
Scene/backdrop: warm pale parchment (#EDE8DC) matte plaster tabletop meeting a seamless same-color studio background, subtle natural surface texture. Soft window daylight from upper left and a gentle grounded shadow. Quiet earthy cottagecore and botanical mood, refined and slightly mysterious, clean catalog presentation.
Style/medium: highly photorealistic artisan pottery product photography, visible fine clay grain, natural glaze variation, delicate throwing marks and credible handmade imperfections. Restrained colors, no artificial CGI gloss.
Composition: one specified ceramic product centered and completely visible, occupies about 65-75% of frame with generous consistent margins. View from slightly above at a three-quarter angle except flatter items which need a higher view to show their surface. Sharp product detail, softly fading backdrop.
Constraints: no text, no labels, no logos, no watermark, no collage, no people, no hands, no extra vessels, no occult symbols or decorative witch imagery, no unrelated props. Empty vessel unless the subject specifically requires otherwise.
Subject: <product subject below>
```

### moss-mug

```text
Moss Mug: a rounded stoneware mug with a generous rounded loop handle, mottled moss-green glaze, warm exposed clay foot. Green glaze breaks to warm brown on thin edges. One mug, empty, opening visible.
```

### lavender-bowl

```text
Lavender Bowl: a softly flared medium breakfast bowl in a hazy muted lavender glaze (#D7C2D9), warm unglazed clay ring at the foot. Broad opening shows smooth glazed interior. One empty bowl.
```

### clay-bud-vase

```text
Clay Bud Vase: a small warm terracotta bud vase with a gently rounded belly and narrow neck, satin earthy clay exterior and softly glazed interior. No flowers or stems. One vase.
```

### dusk-cup

```text
Dusk Cup: a handleless rounded drinking cup with a deep muted plum glaze, pooling darker at its base. Comfortably cupped shape, visible rim and interior, modest exposed clay foot. One empty cup.
```

### fern-breakfast-plate

```text
Fern Breakfast Plate: a small handmade round stoneware breakfast plate with a fern frond impression along one section of its broad rim, translucent pale sage glaze. View from above at about 60 degrees so the fern relief is visible. No food or separate leaves.
```

### moonseed-trinket-dish

```text
Moonseed Trinket Dish: a shallow organic oval dish in fine-speckled warm cream glaze, a single tiny simple crescent impressed into the clay near one edge. Restrained small crescent, not an illustration or ornate motif. View from above at 60 degrees. Empty dish.
```

### ember-candleholder

```text
Ember Candleholder: a low handmade ceramic holder for a single taper candle, with a short central cylindrical socket and broad rounded saucer to catch wax. Iron-red and burnt terracotta glaze pooling darker around the base. No candle, empty socket plainly visible.
```

### hollow-incense-dish

```text
Hollow Incense Dish: an elongated shallow handmade ceramic incense tray with gently rounded ends and a small raised end containing one tiny hole for an incense stick. Smoky charcoal satin glaze, warm exposed clay edge. Three-quarter high angle showing its whole long shape. No incense stick or smoke.
```

### bramble-pitcher

```text
Bramble Pitcher: a small-bellied handmade ceramic pitcher with a curved loop handle and delicate pinched pouring spout. Deep dark berry glaze, rich muted mulberry variations with subtly exposed warm clay foot. Empty pitcher.
```

### rainwater-vase

```text
Rainwater Vase: a tall slender handmade ceramic vase with soft blue-grey glaze breaking over subtle vertical ridges, slightly tapering shoulders and open neck. Fine throwing irregularities. Empty vase, no flowers.
```

### sage-planter

```text
Sage Planter: a rounded pale sage green ceramic planter with one matching shallow ceramic saucer underneath, designed with a drainage hole in its base. Empty planter, interior visible. The planter and its fitted saucer form one product set. No plant or soil.
```

### oat-milk-jug

```text
Oat Milk Jug: a petite handmade pouring jug with a softly rounded body, small neat loop handle and pinched spout, warm ivory glaze with fine brown speckles, subtle natural clay foot. Empty jug, no milk or food.
```

### night-garden-teapot

```text
Night Garden Teapot: a rounded handmade teapot glazed deep forest green (#38453A), fitted domed lid with small knob, one curved handle, a functional elegant pouring spout, and one small impressed leaf beside the handle. Turn to show leaf impression, handle and spout clearly. Lid in place. No additional cups.
```

### petal-spoon-rest

```text
Petal Spoon Rest: a gently folded organic petal-shaped ceramic spoon rest in muted dusty rose, shallow oval basin and a small dip at the front edge to accommodate a spoon handle. Smooth handmade contours and subtly warm clay edges. High three-quarter view, no spoon.
```

### lichen-serving-bowl

```text
Lichen Serving Bowl: a wide generous shallow serving bowl with a softly uneven organic rim, layered olive-green and creamy off-white glaze reminiscent of natural lichen without actual moss. Rich tactile handmade stoneware. High three-quarter view showing empty interior.
```

### stillwater-tea-bowl

```text
Stillwater Tea Bowl: a low round handmade tea bowl with a pale celadon glaze, visible fine concentric wheel rings inside, a bare warm clay foot. Calm softly green interior reminiscent of a shaded pond. Empty bowl, no tea or tools.
```

### acorn-lidded-jar

```text
Acorn Lidded Jar: a small round-bellied stoneware storage jar with a fitted domed lid and simple small knob, chestnut-brown glaze with warm amber variations, modest exposed clay foot. Subtle acorn-like overall silhouette without sculpted acorns or illustrative decorations. Lid closed.
```

### meadow-wall-pocket

```text
Meadow Wall Pocket: a slim handmade ceramic wall pocket with flat back, rounded tapered bottom and an open pocket at the top, single hanging hole in the upper backplate. Chalky warm cream glaze over delicate pressed meadow-grass impressions. Display upright against the parchment plaster wall with a discreet hidden support, empty pocket and fully visible outline. No flowers or feathers.
```

