import { useState } from "react";
import { revealOnScroll } from "@/shared/lib/revealOnScroll";
import { Icon } from "@/shared/ui";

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

export default function Studio() {
  const [step, setStep] = useState(0);

  return (
    <section id="studio" className="studio">
      <div className="wrap" ref={revealOnScroll} data-reveal="">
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
  );
}
