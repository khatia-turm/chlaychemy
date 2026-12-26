import { useState } from "react";
import {
  BotanicalBranch,
  Bumblebee,
  Daisy,
  Icon,
  MakerSeal,
} from "./Illustrations";
import type { Product } from "../types/shop";

const notes = [
  [
    "01",
    "What makes each glaze different?",
    "Where the glaze runs thin, the clay peeks through. Where it pools, the colour deepens. Look closely at a rim or the base of a handle to see the difference.",
  ],
  [
    "02",
    "How should I care for my piece?",
    "We suggest warm water, a soft sponge and a little dish soap. Let the clay come to room temperature before washing, then give the unglazed foot time to dry.",
  ],
  [
    "03",
    "What fits in a bud vase?",
    "Start with one tall stem and a smaller sprig. Cut the second stem just above the neck so a few leaves settle over the rim. A single daisy works beautifully, too.",
  ],
];

type HeroProps = {
  paused: boolean;
  products: Product[];
  open: (product: Product) => void;
};

export function Hero({ paused, products, open }: HeroProps) {
  const mug = products.find((product) => product.name === "Moss Mug");
  return (
    <>
      <section
        className="hero"
        aria-labelledby="headline"
        onPointerMove={(event) => {
          if (paused || event.pointerType !== "mouse") return;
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
            <a className="cta" href="#collection">
              Shop the collection <Icon name="arrow" />
            </a>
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
                onClick={() => open(mug)}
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

export function Studio() {
  const [step, setStep] = useState(0);
  const stages = [
    [
      "At the wheel",
      "A thumb presses into the centre of the clay. The walls rise slowly between two hands. A gentle squeeze near the rim gives our mugs their familiar curve.",
    ],
    [
      "In the garden",
      "We borrow colours from the garden after rain. The green of moss, the purple of a bruised plum, the blue of water caught in a leaf.",
    ],
    [
      "Out of the kiln",
      "Heat brings out freckles in the clay and draws the glaze into tiny pools. Two mugs can sit side by side in the kiln and come out with entirely different markings.",
    ],
  ];
  return (
    <>
      <section id="studio" className="studio">
        <div className="wrap" data-reveal="">
          <figure>
            <img
              src="/images/editorial/studio-hands.png"
              alt="Hands pulling up the rim of a pot on a wheel"
              loading="lazy"
            />
            <figcaption>From our hands to yours.</figcaption>
          </figure>
          <div>
            <p className="kicker">Our story</p>
            <h2>
              It starts with <em>clay.</em>
            </h2>
            <div className="stages" aria-label="Explore the making process">
              {stages.map(([label], i) => (
                <button
                  key={label}
                  aria-pressed={step === i}
                  onClick={() => setStep(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="stage-copy" key={step} aria-live="polite">
              {stages[step][1]}
            </p>
            <a className="underlink" href="#collection">
              Explore the finished pieces <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>
      <section id="notes" className="notes wrap" data-reveal="">
        <div>
          <p className="kicker">From the studio</p>
          <h2>
            Field <em>notes.</em>
          </h2>
        </div>
        <div>
          {notes.map(([num, title, text]) => (
            <details key={num} name="field-notes">
              <summary>
                <small>{num}</small>
                {title}
                <Icon name="plus" />
              </summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
