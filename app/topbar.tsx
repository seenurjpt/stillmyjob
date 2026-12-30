"use client";

import Link from "next/link";
import Logo from "./logo";

/** `busy` means an assessment is open, so other pages open in a new tab and nothing is lost. */
export default function Topbar({ onHome, busy = false, page }: { onHome?: () => void; busy?: boolean; page: "home" | "steps" | "jobs" | "how" | "privacy" | "other" }) {
  const logo = <Logo />;
  const home = { className: "nav-link", "aria-current": page === "home" ? ("page" as const) : undefined };
  return (
    <header className={`topbar on-${page}`}>
      <nav aria-label="Main">
        {onHome ? <button className="logo" onClick={onHome}>{logo}</button> : <Link className="logo" href="/">{logo}</Link>}
        <div className="links">
          {onHome ? <button {...home} onClick={onHome}>Home</button> : <Link {...home} href="/">Home</Link>}
          <Link
            className="nav-link" href="/jobs" aria-current={page === "jobs" ? "page" : undefined}
            {...(busy ? { target: "_blank", "aria-label": "Jobs, opens in a new tab" } : {})}
          >
            Jobs
          </Link>
          <Link
            className="nav-link nav-privacy" href="/privacy" aria-current={page === "privacy" ? "page" : undefined}
            {...(busy ? { target: "_blank", "aria-label": "Privacy, opens in a new tab" } : {})}
          >
            Privacy
          </Link>
        </div>
      </nav>
    </header>
  );
}
