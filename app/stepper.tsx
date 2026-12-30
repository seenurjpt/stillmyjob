const STEPS = ["Your work", "Your tasks", "Questions", "Report"];

/** Shows where you are. `part` (0 to 1) fills the current step. */
export default function Stepper({ current, part = 0 }: { current: number; part?: number }) {
  return (
    <ol className="stepper">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === current ? "step" : undefined} className={i < current ? "done" : i === current ? "now" : ""}>
          <i aria-hidden="true"><b style={{ width: i < current ? "100%" : i === current ? `${Math.max(12, part * 100)}%` : 0 }} /></i>
          {label}
        </li>
      ))}
    </ol>
  );
}
