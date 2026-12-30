"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BRAND, TAGLINE } from "@/lib/brand";
import type { Band, Fate } from "@/lib/scoring";
import { drawShareImage, IMAGE_SIZE, type ImageShape } from "@/lib/share-image";
import Logo from "./logo";
import Robot, { type Mood } from "./robot";

/** The headline in the person's own voice, because they are the one posting it. */
const SAY: Record<Band, string> = {
  low: "Mostly no. My work is hard to hand over.",
  medium: "Not all of it. But part of my week is changing.",
  high: "A big part of it could change.",
  very_high: "Most of my tasks are under real pressure.",
};
type App = { name: string; icon: ReactNode; link: (message: string, site: string) => string };
const APPS: App[] = [
  {
    name: "Instagram", link: () => "https://www.instagram.com/",
    icon: <g fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><path d="M17 7h.01" strokeLinecap="round" strokeWidth="2.6" /></g>,
  },
  {
    name: "WhatsApp", link: (message) => `https://wa.me/?text=${encodeURIComponent(message)}`,
    icon: <><path d="M3.5 20.5l1.3-4.5A8.8 8.8 0 1 1 8.2 19.300z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><path d="M8.600 8c-.6 3 3.900 7.700 7.200 7.200l.7-1.700-2.200-1.300-1 .9c-.9-.4-1.700-1.200-2.100-2.100l.9-1L10.800 7.600z" fill="currentColor" /></>,
  },
  {
    name: "X", link: (message) => `https://x.com/intent/post?text=${encodeURIComponent(message)}`,
    icon: <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" fill="currentColor" />,
  },
  {
    name: "Threads", link: (message) => `https://www.threads.com/intent/post?text=${encodeURIComponent(message)}`,
    icon: <text x="12" y="18" textAnchor="middle" fontSize="21" fontWeight="700" fill="currentColor">@</text>,
  },
  {
    name: "Facebook", link: (_, site) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(site)}`,
    icon: <path d="M14 22v-8.500h2.800l.5-3.300H14V8.300c0-1 .4-1.800 1.900-1.800h1.500V3.600a18 18 0 0 0-2.600-.2c-2.600 0-4.300 1.600-4.300 4.500v2.300H7.600v3.300h2.900V22z" fill="currentColor" />,
  },
];

export default function Share({ value, band, mood, shares, jobTitle, name }: {
  value: number; band: Band; mood: Mood; shares: Record<Fate, number>; jobTitle: string; name: string;
}) {
  const [showName, setShowName] = useState(true); // they typed it for this, and the picture shows it before they share
  const [showJob, setShowJob] = useState(false);
  const [shape, setShape] = useState<ImageShape>("post");
  const [image, setImage] = useState<{ key: string; file: File; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [phone, setPhone] = useState(false); // the phone's own share menu can send the picture to any app
  const [note, setNote] = useState("");
  const art = useRef<HTMLDivElement>(null);
  const { ai, help, stays } = shares;
  const job = showJob ? jobTitle : "";
  const person = [showName ? name : "", job].filter(Boolean).join(", ");
  // Only the picture that matches the current choices may be shared, never an older one with a name or job title in it.
  const key = `${shape}|${person}`;
  const ready = !failed && image?.key === key;

  const site = typeof window === "undefined" ? "" : window.location.origin;
  const message = `${TAGLINE.replace("?", job ? ` (${job})?` : "?")} ${SAY[band]} AI could take on about ${value}% of my work. Check yours on ${BRAND}: ${site}`;

  useEffect(() => {
    const robot = art.current?.querySelector<SVGSVGElement>(".robot");
    const logo = art.current?.querySelector<SVGSVGElement>(".wordmark");
    if (!robot || !logo) return;
    let gone = false;
    const { hostname, host } = window.location;
    const local = /^(localhost|[\d.]+)$/.test(hostname);
    drawShareImage({
      shape, band, value, robot, logo, headline: SAY[band], shares: { ai, help, stays }, person,
      footer: local ? `Check yours on ${BRAND}` : `Check yours at ${host.replace(/^www\./, "")}`,
    }).then((blob) => {
      if (gone) return;
      const file = new File([blob], `stillmyjob-${shape}.png`, { type: "image/png" });
      setImage({ key, file, url: URL.createObjectURL(blob) });
      setFailed(false);
      setPhone(window.matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: [file] }));
    }).catch((error) => {
      console.error("Share picture failed", error);
      if (!gone) setFailed(true);
    });
    return () => {
      gone = true;
    };
  }, [shape, band, value, ai, help, stays, person, key]);

  // Free each picture once a newer one has taken its place.
  useEffect(() => () => { if (image) URL.revokeObjectURL(image.url); }, [image]);

  function download() {
    if (!image || !ready) return;
    const link = document.createElement("a");
    link.href = image.url;
    link.download = image.file.name;
    link.click();
  }

  async function shareFromPhone() {
    if (!image || !ready) return;
    setNote("");
    try {
      // Only the picture: some apps, Instagram included, may refuse a picture that comes with text.
      await navigator.share({ files: [image.file] });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote("Your phone could not open the share menu. Download the image instead.");
    }
  }

  /** Websites cannot attach a picture to a post, so copy it first and open the app ready for a paste. */
  async function shareTo(app: App) {
    if (!image || !ready) return;
    let done = "Image copied. Paste it into your post";
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": image.file })]);
    } catch {
      download();
      done = "Image downloaded. Add it to your post";
    }
    const tab = window.open(app.link(message, site), "_blank");
    if (tab) tab.opener = null;
    setNote(tab ? `${done} on ${app.name}.` : `${done}. Your browser blocked the new tab, so open ${app.name} yourself.`);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(message);
      setNote("Text copied.");
    } catch {
      setNote("Could not copy. Select the text above instead.");
    }
  }

  return (
    <section lang="en" aria-labelledby="share">
      <h2 id="share">Share your result</h2>
      <div ref={art} hidden><Robot mood={mood} /><Logo /></div>
      <div className="share">
        <div className={`share-image ${shape}`}>
          {image && !failed
            ? <img src={image.url} {...IMAGE_SIZE[shape]} alt={`Picture to share: ${value}% of my work could be done by AI. ${SAY[band]}${person ? ` ${person}.` : ""}`} />
            : <p className="quiet">{failed ? "We could not make the picture in this browser. You can still copy the text." : "Making your picture"}</p>}
        </div>
        <div>
          <div className="chips" role="group" aria-label="Picture size">
            <button aria-pressed={shape === "post"} onClick={() => setShape("post")}>Post</button>
            <button aria-pressed={shape === "story"} onClick={() => setShape("story")}>Story or status</button>
          </div>
          {name && (
            <label className="check">
              <input type="checkbox" checked={showName} onChange={(e) => { setShowName(e.target.checked); setNote(""); }} />
              <span>Include my name</span>
            </label>
          )}
          <label className="check">
            <input type="checkbox" checked={showJob} onChange={(e) => { setShowJob(e.target.checked); setNote(""); }} />
            <span>Include my job title</span>
          </label>
          {phone ? (
            <>
              <button className="primary big" disabled={!ready} onClick={shareFromPhone}>Share image</button>
              <p className="quiet">Pick Instagram, WhatsApp, X, Threads, Facebook or any other app on your phone.</p>
            </>
          ) : (
            <>
              <p className="label">Share image on</p>
              <div className="apps">
                {APPS.map((app) => (
                  <button key={app.name} disabled={!ready} onClick={() => shareTo(app)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">{app.icon}</svg>{app.name}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="actions">
            <button className={phone ? "resume" : "primary"} disabled={!ready} onClick={download}>Download image</button>
            <button className="text" onClick={copyText}>Copy text</button>
          </div>
          <p className="share-note" role="status">{note}</p>
          <p className="preview">{message}</p>
        </div>
      </div>
    </section>
  );
}
