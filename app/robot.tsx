"use client";

import { useEffect, useRef } from "react";

export type Mood = "happy" | "thinking" | "calm" | "concerned";

const FACE: Record<Mood, { brows: string; mouth: string }> = {
  happy: { brows: "M72 58Q80 53 88 58M112 58Q120 53 128 58", mouth: "M88 93H112A12 11 0 0 1 88 93Z" },
  calm: { brows: "M73 57H87M113 57H127", mouth: "M90 97Q100 103 110 97" },
  thinking: { brows: "M73 58H87M112 56Q120 51 128 56", mouth: "M94 99H106" },
  concerned: { brows: "M72 59L86 55M128 59L114 55", mouth: "M90 101Q100 94 110 101" },
};

/** How far a pupil can move inside its eye, and how far away the cursor must be for a full look. */
const REACH = { x: 5, y: 6 };
const FULL_LOOK = 140;

/** Remembered between screens, so a new robot already looks the right way. */
let cursor: { x: number; y: number } | null = null;

/** The site's guide, dressed for the office. Its eyes follow the cursor. Purely decorative, so it is hidden from screen readers. */
export default function Robot({ mood = "happy", className = "" }: { mood?: Mood; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const pupils = useRef<SVGGElement>(null);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      if (!cursor || !svg.current || !pupils.current) return;
      const box = svg.current.getBoundingClientRect();
      const dx = cursor.x - (box.left + box.width / 2);
      const dy = cursor.y - (box.top + box.height * (76 / 214));
      const distance = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, distance / FULL_LOOK) / distance;
      pupils.current.style.transform = `translate(${dx * pull * REACH.x}px, ${dy * pull * REACH.y}px)`;
      pupils.current.classList.add("following");
    };
    const track = (event: PointerEvent) => {
      cursor = { x: event.clientX, y: event.clientY };
      queue();
    };
    const queue = () => { frame ||= requestAnimationFrame(look); };

    queue();
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerdown", track, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerdown", track);
      window.removeEventListener("scroll", queue);
    };
  }, []);

  return (
    <svg ref={svg} className={`robot ${mood} ${className}`} viewBox="0 0 200 214" aria-hidden="true">
      <ellipse className="shadow" cx="104" cy="208" rx="34" ry="4" fill="#14302f" />
      <g className="robot-body">
        {/* Waves hello when happy, otherwise the arm hangs down. */}
        <g transform={`rotate(${mood === "happy" ? 45 : 165} 149 146)`}>
          <g className="arm outlined">
            <rect x="142" y="110" width="14" height="42" rx="7" fill="#1f7a6d" />
            <rect x="134" y="98" width="14" height="6" rx="3" fill="#fff" transform="rotate(35 146 101)" />
            <path d="M140 104V95A3 3 0 0 1 146 95V92A3 3 0 0 1 152 92V95A3 3 0 0 1 158 95V104A9 9 0 0 1 140 104Z" fill="#fff" />
          </g>
        </g>

        <g className="outlined">
          <rect x="42" y="138" width="14" height="38" rx="7" fill="#1f7a6d" transform="rotate(12 56 144)" />
          <path d="M33 186V179H49V186" fill="none" />
          <rect x="21" y="185" width="40" height="24" rx="5" fill="#c23b22" />
          <circle cx="41" cy="178" r="7" fill="#fff" />
        </g>
        <g className="fine">
          <path d="M21 195H61" />
          <rect x="37" y="191" width="8" height="8" rx="2" fill="#f3b63a" />
        </g>

        <g className="outlined">
          <rect x="88" y="120" width="24" height="16" fill="#fff" />
          <rect x="58" y="132" width="84" height="60" rx="18" fill="#1f7a6d" />
        </g>
        <path d="M59 174A17 17 0 0 0 76 191H124A17 17 0 0 0 141 174A17 11 0 0 1 124 184H76A17 11 0 0 1 59 174Z" fill="#175f55" />
        <g className="outlined">
          <path d="M82 132H118L100 160Z" fill="#fff" />
          <path d="M97 141H103L108 165L100 173L92 165Z" fill="#c23b22" />
          <path d="M94 133H106L103 142H97Z" fill="#c23b22" />
        </g>
        <g className="fine">
          <rect x="65" y="156" width="6" height="10" rx="2" fill="#c23b22" />
          <rect x="73" y="156" width="6" height="10" rx="2" fill="#f3b63a" />
          <rect x="81" y="156" width="6" height="10" rx="2" fill="#fff" />
          <path d="M123 146V153" />
          <rect x="114" y="152" width="18" height="22" rx="3" fill="#fff" />
          <circle cx="123" cy="160" r="3.5" fill="#f3b63a" />
          <path d="M118 169H128" />
        </g>

        <path className="signal" d="M84 5A16 16 0 0 0 84 23M116 5A16 16 0 0 1 116 23" fill="none" stroke="#14302f" strokeWidth="3" strokeLinecap="round" />
        <g className="outlined">
          <rect x="97" y="20" width="6" height="14" fill="#fff" />
          <circle className="bulb" cx="100" cy="14" r="9" fill="#c23b22" />
          <rect x="86" y="30" width="28" height="12" rx="4" fill="#fff" />
          <rect x="17" y="71" width="12" height="20" rx="4" fill="#fff" />
          <rect x="171" y="71" width="12" height="20" rx="4" fill="#fff" />
          <rect x="26" y="62" width="18" height="38" rx="7" fill="#c23b22" />
          <rect x="156" y="62" width="18" height="38" rx="7" fill="#c23b22" />
          <rect x="38" y="36" width="124" height="88" rx="28" fill="#1f7a6d" />
        </g>
        <circle cx="97" cy="11" r="2.5" fill="#fff" />
        <path d="M39 96A27 27 0 0 0 66 123H134A27 27 0 0 0 161 96A27 20 0 0 1 134 116H66A27 20 0 0 1 39 96Z" fill="#175f55" />
        <path d="M45 62A18 18 0 0 1 62 43H78" fill="none" stroke="#7cc4b5" strokeWidth="4" strokeLinecap="round" />
        <rect x="50" y="49" width="100" height="61" rx="20" fill="#14302f" />
        <path d="M133 55A12 12 0 0 1 144 66" fill="none" stroke="#4a7370" strokeWidth="3" strokeLinecap="round" />

        <g className="eyes">
          <g fill="#fff">
            <ellipse cx="80" cy="76" rx="13" ry="14" />
            <ellipse cx="120" cy="76" rx="13" ry="14" />
          </g>
          <g ref={pupils} className="pupils">
            <g fill="#14302f">
              <circle cx="80" cy="76" r="7" />
              <circle cx="120" cy="76" r="7" />
            </g>
            <g fill="#fff">
              <circle cx="77.5" cy="73.5" r="2.3" />
              <circle cx="117.5" cy="73.5" r="2.3" />
            </g>
          </g>
        </g>
        <g fill="#ef7a5f">
          <ellipse cx="64" cy="95" rx="5.5" ry="3.5" />
          <ellipse cx="136" cy="95" rx="5.5" ry="3.5" />
        </g>
        <path d={FACE[mood].brows} fill="none" stroke="#f3b63a" strokeWidth="3.5" strokeLinecap="round" />
        <path d={FACE[mood].mouth} fill={mood === "happy" ? "#c23b22" : "none"} stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>

  );
}
