import type { Metadata } from "next";
import Link from "next/link";
import Footer from "./footer";
import Topbar from "./topbar";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Topbar page="other" />
      <main className="guide">
        <h1>We could not find that page</h1>
        <p className="lead">The link may be old or mistyped.</p>
        <div className="actions"><Link className="primary" href="/">Go to the home page</Link><Link href="/jobs">See all jobs</Link></div>
      </main>
      <Footer />
    </>
  );
}
