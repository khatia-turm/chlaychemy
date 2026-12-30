import { Icon } from "@/shared/ui";

export function BotanicalBranch({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`botanical-branch ${className}`}
      viewBox="0 0 170 280"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M65 275C100 200 80 115 123 17" />
      <path
        d="M84 225C46 221 19 194 22 171c36 3 58 25 62 54ZM89 191c34-13 58-38 52-61-32 10-49 31-52 61ZM91 158C57 150 38 127 43 105c29 9 46 29 48 53ZM97 119c28-8 50-32 46-54-27 7-45 27-46 54ZM108 80C80 67 70 42 78 23c24 12 32 33 30 57ZM123 18c2 26 10 38 14 42 16-24 11-43-1-54-5 2-10 6-13 12Z"
        fill="currentColor"
        fillOpacity=".09"
      />
      <path
        d="m84 225-45-39m50 5 40-43m-38 10-36-37m42-2 35-38m-24-1L87 38"
        strokeOpacity=".5"
      />
    </svg>
  );
}

export function Bumblebee() {
  return (
    <svg
      className="bee"
      viewBox="0 0 172 112"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path
        className="trail"
        strokeDasharray="3 6"
        d="M4 94c46 12 91-56 54-54-31 1-1 70 66 2"
      />
      <g className="buzz">
        <g transform="translate(138 32) rotate(-33)">
          <g className="wings" fill="#fffdf5">
            <path d="M0-4C-22-10-15-29-6-22Q-1-19 0-4Z" />
            <path d="M0-3C0-33 22-25 13-13Q10-8 0-3Z" />
          </g>
          <ellipse rx="13" ry="9" fill="#e0b365" />
          <path d="M-6-7Q-10 0-6 7M2-8Q-1 0 2 8" strokeWidth="3.6" />
          <circle cx="11" cy="0" r="5.8" fill="currentColor" />
          <path d="M12-3q1-8 8-8m-6 9q6-4 9-1M-13 0h-4" />
        </g>
      </g>
    </svg>
  );
}

export function MakerSeal() {
  return (
    <div className="maker-seal" aria-label="Made with earth, meant to be kept">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <path
            id="seal-circle"
            d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"
          />
        </defs>
        <text>
          <textPath href="#seal-circle" textLength="267">
            MADE WITH EARTH · MEANT TO BE KEPT ·{" "}
          </textPath>
        </text>
      </svg>
      <Icon name="leaf" />
    </div>
  );
}
