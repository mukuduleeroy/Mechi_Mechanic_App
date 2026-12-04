"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/site";

const links = [
  ["The app", "#app", "/#app"],
  ["Services", "/services"],
  ["How it works", "#how", "/how-it-works"],
  ["Mechanics", "#mechanics", "/mechanics"],
  ["Safety", "#safety", "/safety"],
];

export function MotionNavigation({ home }: { home: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const marker = document.querySelector("#hero-start");
    if (!marker) return;
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting),
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className="motion-nav"
      data-scrolled={!home || scrolled}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        event.currentTarget.querySelector("button")?.focus();
      }}
    >
      <Brand className="motion-brand" href={home ? "#top" : "/"} />
      <button
        type="button"
        className="motion-menu"
        aria-expanded={open}
        aria-controls="motion-nav-links"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="motion-nav-links" aria-label="Main navigation" data-open={open}>
        {links.map(([label, anchor, page]) => {
          const href = home ? anchor : (page ?? anchor);
          return (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          );
        })}
        <Link href="/login" onClick={() => setOpen(false)}>
          Sign in
        </Link>
      </nav>
      <Link
        className="motion-pill motion-light motion-nav-cta"
        href={home ? "#app" : "/#app"}
      >
        Explore Mechi <span aria-hidden="true">↗</span>
      </Link>
    </header>
  );
}
