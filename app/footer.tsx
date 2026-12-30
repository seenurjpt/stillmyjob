import Link from "next/link";
import { BRAND } from "@/lib/brand";

export default function Footer() {
  return (
    <footer className="footer">
      <nav aria-label="Footer">
        <Link href="/">Take the test</Link>
        <Link href="/jobs">Jobs and AI</Link>
        <Link href="/how-it-works">How it works</Link>
        <Link href="/privacy">Privacy</Link>
      </nav>
      <p>{BRAND} gives estimates about tasks, not predictions about your job.</p>
    </footer>
  );
}
