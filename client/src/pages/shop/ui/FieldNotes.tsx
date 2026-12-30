import { revealOnScroll } from "@/shared/lib/revealOnScroll";
import { Icon } from "@/shared/ui";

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

export default function FieldNotes() {
  return (
    <section
      id="notes"
      className="notes wrap"
      ref={revealOnScroll}
      data-reveal=""
    >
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
  );
}
