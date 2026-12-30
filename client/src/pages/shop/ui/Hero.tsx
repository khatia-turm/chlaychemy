import type { Product } from "@/entities/product";
import { CollectionLink, Daisy, Icon } from "@/shared/ui";
import { BotanicalBranch, Bumblebee, MakerSeal } from "./HeroArtwork";

type HeroProps = {
  paused: boolean;
  products: Product[];
  onSelect: (product: Product) => void;
};

export default function Hero({ paused, products, onSelect }: HeroProps) {
  const mug = products.find((product) => product.name === "Moss Mug");
  return (
    <>
      <section
        className="hero"
        aria-labelledby="headline"
        onPointerMove={(event) => {
          if (paused || event.pointerType !== "mouse") {
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty(
            "--drift",
            ((event.clientX - rect.left) / rect.width - 0.5) * 18 + "px",
          );
        }}
      >
        <div className="hero-inner wrap">
          <div className="intro">
            <p className="kicker">
              <Icon name="sun" /> Small-batch ceramics
            </p>
            <h1 id="headline">
              Handcrafted
              <br />
              vessels for
              <br />
              <em>everyday magic.</em>
            </h1>
            <p className="intro-body">
              Earthy glazes, soft curves and a touch of the wild. Stoneware for
              slow mornings and long suppers.
            </p>
            <CollectionLink />
            <Bumblebee />
          </div>
          <div className="window">
            <div className="arch">
              <img
                src="/images/editorial/cottage-morning.png"
                alt="Moss green stoneware mug on a sunny windowsill beside a vase of chamomile"
                fetchPriority="high"
              />
            </div>
            <MakerSeal />
            <span className="glints" aria-hidden="true">
              ✧<i>✧</i>
            </span>
            {mug && (
              <button
                className="hotspot"
                onClick={() => onSelect(mug)}
                aria-label="View Moss Mug"
              >
                <Icon name="plus" />
                <span>Moss Mug</span>
              </button>
            )}
            <div className="posy" aria-hidden="true">
              <BotanicalBranch />
              <Daisy />
              <Daisy />
              <Daisy />
            </div>
          </div>
        </div>
      </section>
      <div className="ribbon" aria-hidden="true">
        <div>
          {[1, 2, 3, 4].map((i) => (
            <span key={i}>
              <Daisy /> Shaped by hand <Daisy /> Inspired by nature <Daisy />{" "}
              Made for everyday rituals
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
