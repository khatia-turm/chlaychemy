# Finding your way around the client

Start with [App](app/App.tsx) for routing, [Shop](pages/shop/ui/Shop.tsx) for the storefront, or [Receipt](pages/receipt/ui/Receipt.tsx) for an order.

The client follows Feature-Sliced Design. Each layer can use the layers below it.

| Layer | What belongs here |
| --- | --- |
| `app` | Routing, Redux store setup and global styles |
| `pages` | Page composition and sections unique to a page |
| `widgets` | Self-contained parts of a page, such as the basket and catalog |
| `features` | User actions such as adding a product, searching, checking out and cancelling an order |
| `entities` | Cart rules and selectors, product data and order summaries |
| `shared` | API client and contracts, common UI and utilities |

## Following a basket change

1. [BasketItem](widgets/basket/ui/BasketItem.tsx) sends the product ID and requested quantity to its callback.
2. [useCheckout](features/checkout/model/useCheckout.ts) clears any relevant checkout error and dispatches `updateQuantity`.
3. [cartSlice](entities/cart/model/cartSlice.ts) checks the [cart rules](entities/cart/model/cartRules.ts) and updates the item.
4. [Selectors](entities/cart/model/cartSelectors.ts) calculate the header count and basket totals.

## Adding code

Keep a change in the smallest slice that owns it. A slice can have `ui` for components and `model` for state and behavior. Keep tests next to the code they cover.

Use relative imports inside a slice. Across slices, import public exports from the lower slice's `index.ts`, for example `import { selectItemCount } from "@/entities/cart"`. The `@/` alias points to `src/`. Compose sibling slices in a higher layer.

The global Sass entry point is [app/styles/index.scss](app/styles/index.scss). It sets the order of the existing global selectors.
