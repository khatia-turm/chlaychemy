import {
  memo,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { useAppSelector } from "./app/hooks";
import { Daisy, Icon } from "./components/Illustrations";
import { Hero, Studio } from "./components/Studio";
import Collection, { type ShopProps } from "./components/Collection";
import ShopDialog, { type Panel } from "./components/ShopDialog";
import OrderConfirmation from "./components/OrderConfirmation";
import { useGetProductsQuery } from "./services/shopApi";

const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(callback: () => void) {
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}
const getPreference = () => preference.matches;

function Logo() {
  return (
    <a className="logo" href="#top">
      claychemy
      <Daisy />
    </a>
  );
}

const Storefront = memo(function Storefront({
  query,
  open,
  paused,
}: ShopProps & { paused: boolean }) {
  return (
    <>
      <Hero paused={paused} products={query.data?.products ?? []} open={open} />
      <Collection query={query} open={open} />
      <Studio />
    </>
  );
});

function subscribeToRoute(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function receiptId() {
  return /^#\/orders\/([0-9a-f-]+)$/i.exec(window.location.hash)?.[1];
}

export default function App() {
  const id = useSyncExternalStore(subscribeToRoute, receiptId);
  if (!id) return <Shop />;
  return (
    <div className="site receipt-page">
      <header>
        <Logo />
      </header>
      <OrderConfirmation key={id} id={id} />
    </div>
  );
}

function Shop() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [menu, setMenu] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribe, getPreference);
  const count = useAppSelector(({ cart }) =>
    cart.items.reduce((sum, line) => sum + line.quantity, 0),
  );
  const query = useGetProductsQuery(
    { page: 1, pageSize: 50 },
    { refetchOnFocus: true },
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("arrived");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const open = useCallback((next: Panel) => {
    setMenu(false);
    setPanel(next);
  }, []);

  return (
    <div className="site" id="top" data-paused={paused || reduced}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <div className="announcement">
        <a href="#collection">
          <Daisy /> Fresh from the kiln · Shop the latest pieces <Daisy />
        </a>
        {!reduced && (
          <button
            aria-label={paused ? "Resume motion" : "Pause motion"}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} />
          </button>
        )}
      </div>
      <header
        className="header wrap"
        onKeyDown={(event) => {
          if (event.key === "Escape") setMenu(false);
        }}
      >
        <Logo />
        <nav className={menu ? "open" : ""} id="navigation" aria-label="Main">
          <a onClick={() => setMenu(false)} href="#collection">
            Shop ceramics
          </a>
          <a onClick={() => setMenu(false)} href="#studio">
            Our story
          </a>
          <a onClick={() => setMenu(false)} href="#notes">
            Field notes
          </a>
        </nav>
        <div className="tools">
          <button aria-label="Search ceramics" onClick={() => open("search")}>
            <Icon name="search" />
          </button>
          <button
            aria-label={"Open basket, " + count + " items"}
            onClick={() => open("basket")}
          >
            <Icon name="bag" />
            <span>Basket</span> ({count})
          </button>
          <button
            className="menu"
            aria-controls="navigation"
            aria-expanded={menu}
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
          >
            <Icon name={menu ? "close" : "menu"} />
          </button>
        </div>
      </header>
      <main id="main" onClick={() => setMenu(false)}>
        <Storefront paused={paused || reduced} query={query} open={open} />
      </main>
      <footer>
        <div className="wrap">
          <Logo />
          <p>Handmade for the beautifully ordinary.</p>
          <a href="#top">
            Back to the top <Icon name="arrowUp" />
          </a>
        </div>
      </footer>
      {panel && (
        <ShopDialog
          panel={panel}
          query={query}
          open={open}
          close={() => setPanel(null)}
        />
      )}
    </div>
  );
}
