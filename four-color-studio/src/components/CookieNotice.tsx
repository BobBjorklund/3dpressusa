"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SpecPlate from "@/components/SpecPlate";

// Not a consent prompt: we only store what the site needs to work, so no consent is
// required. This is a one-time "we don't track you" note. "Don't show this again" is
// remembered in localStorage; plain close hides it until the next visit.
const DISMISSED_KEY = "cookie-notice-dismissed";

export default function CookieNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISSED_KEY) !== "1" && sessionStorage.getItem(DISMISSED_KEY) !== "1") setOpen(true);
    } catch {
      // storage blocked (private mode etc.): just don't show it
    }
  }, []);

  if (!open) return null;

  const close = (forever: boolean) => {
    try {
      (forever ? localStorage : sessionStorage).setItem(DISMISSED_KEY, "1");
    } catch {}
    setOpen(false);
  };

  return (
    <div role="region" aria-label="Cookie notice" className="fixed inset-x-0 bottom-0 z-50 p-4 sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-md sm:p-0">
      <SpecPlate accent="blue" className="relative px-5 py-4 shadow-2xl">
        <button
          type="button"
          onClick={() => close(false)}
          aria-label="Close"
          className="absolute right-2 top-2 rounded-sm px-2 text-lg leading-none text-brushed-aluminum transition hover:text-white"
        >
          &times;
        </button>
        <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-brushed-aluminum">About cookies</div>
        <p className="pr-4 text-sm leading-6 text-white/90">
          Hey, we know you&apos;re used to seeing a page asking for permission to do things you
          don&apos;t really want done. We don&apos;t do that. In fact, we didn&apos;t have to show
          you this notice, <strong className="text-white">because we don&apos;t do anything even close to that.</strong>{" "}
          But we still wanted to put your mind at ease.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => close(true)}
            className="rounded-sm bg-federal-blue px-4 py-2 font-display text-sm uppercase tracking-wide text-white transition hover:bg-federal-blue/85"
          >
            Don&apos;t show this again
          </button>
          <Link href="/legal/cookies" className="text-sm text-brushed-aluminum underline underline-offset-2 transition hover:text-white">
            What we actually store
          </Link>
        </div>
      </SpecPlate>
    </div>
  );
}
