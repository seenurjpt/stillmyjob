import Robot from "./robot";

const TRAYS = [
  { kind: "ai", label: "AI can do", cards: ["Data entry", "Tally entries"] },
  { kind: "help", label: "AI helps", cards: ["Monthly report", "Lesson plan"] },
  { kind: "stays", label: "Stays with you", cards: ["Angry customer", "Client trust"] },
];

/** The robot sorts a week's tasks into three trays, once, then rests. */
export default function Hero() {
  return (
    <div className="scene" aria-hidden="true">
      <Robot />
      <div className="trays">
        {TRAYS.map((tray, col) => (
          <div key={tray.kind} className={`tray ${tray.kind}`}>
            {tray.cards.map((card, row) => (
              <span
                key={card}
                className="card"
                style={{ "--from": `${(1 - col) * 108}%`, "--delay": `${0.5 + ((1 - row) * 3 + col) * 0.45}s` } as React.CSSProperties}
              >
                {card}
              </span>
            ))}
            <b>{tray.label}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
