"use client";

import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { site } from "@/lib/site";
import { Check } from "./Icons";

const NAMES = { windows: "Windows", mac: "Mac" };
type Platform = keyof typeof NAMES;
/** What this browser already said: the page is in two places, and a visitor comes back. */
type Said = { wanted: Platform[]; emailed: Platform[] };

const KEY = "pickadee-interest";
const CHANGED = "pickadee-interest-changed";
const NOTHING: Said = { wanted: [], emailed: [] };

function read(): Said {
  try {
    return { ...NOTHING, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return NOTHING;
  }
}

function write(said: Said) {
  try {
    localStorage.setItem(KEY, JSON.stringify(said));
  } catch {
    // A private window: the click still counted, the page just won't remember it.
  }
  window.dispatchEvent(new Event(CHANGED));
}

async function post(path: string, body: object) {
  const answer = await fetch(site.interest + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!answer.ok) throw new Error(String(answer.status));
}

const list = (platforms: Platform[]) => platforms.map((p) => NAMES[p]).join(" and ");

/** "I want it on Windows / Mac": a click is counted, then the visitor may leave an email address. */
export function Interest({ dark, children }: { dark?: boolean; children?: ReactNode }) {
  const [said, setSaid] = useState(NOTHING);
  const [failed, setFailed] = useState(false);
  const button = dark ? "button button--dark" : "button";

  useEffect(() => {
    const sync = () => setSaid(read());
    sync();
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);

  /** The request first: a click shows as counted only once it is. */
  async function send(path: string, bodies: object[], next: Said) {
    setFailed(false);
    try {
      await Promise.all(bodies.map((body) => post(path, body)));
      write(next);
    } catch {
      setFailed(true);
    }
  }

  const waiting = said.wanted.filter((p) => !said.emailed.includes(p));

  function email(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = new FormData(event.currentTarget).get("email");
    void send(
      "/email",
      waiting.map((platform) => ({ platform, email: address })),
      { ...said, emailed: said.wanted },
    );
  }

  return (
    <div className="interest">
      <div className="interest__row">
        <span className="interest__ask">I want it on</span>
        {(Object.keys(NAMES) as Platform[]).map((platform) =>
          said.wanted.includes(platform) ? (
            <button key={platform} className="button button--done" type="button" disabled aria-label={`Counted for ${NAMES[platform]}`}>
              <Check size={15} />
              {NAMES[platform]}
            </button>
          ) : (
            <button key={platform} className={button} type="button" aria-label={`I want it on ${NAMES[platform]}`} onClick={() => void send("/want", [{ platform }], { ...said, wanted: [...said.wanted, platform] })}>
              {NAMES[platform]}
            </button>
          ),
        )}
      </div>
      {waiting.length > 0 && (
        <form className="interest__row" onSubmit={email}>
          <input type="email" name="email" required maxLength={254} autoComplete="email" placeholder="Email me when it’s ready" aria-label={`Your email address, for one email when Pickadee is ready for ${list(waiting)}`} />
          <button className={button} type="submit">Email me</button>
        </form>
      )}
      <p className="interest__done" role="status">
        {failed ? "That didn’t go through. Please try again." : said.emailed.length > 0 && waiting.length === 0 && <><Check size={15} />Thanks. One email will come when Pickadee is ready for {list(said.emailed)}.</>}
      </p>
      {children}
    </div>
  );
}
