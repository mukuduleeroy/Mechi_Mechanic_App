import type { ReactNode } from "react";
import Link from "next/link";
import { Brand } from "@/components/site";
import { MotionNavigation } from "./navigation";
import "@/styles/motion-home.css";

const footerGroups = [
  {
    label: "Explore",
    links: [
      ["The app", "/#app"],
      ["Services", "/services"],
      ["How it works", "/how-it-works"],
    ],
  },
  {
    label: "Mechi",
    links: [
      ["Mechanics", "/mechanics"],
      ["Safety", "/safety"],
      ["About", "/about"],
    ],
  },
  {
    label: "Support",
    links: [
      ["Help", "/help"],
      ["Contact", "/contact"],
      ["Privacy", "/privacy"],
      ["Terms", "/terms"],
    ],
  },
];

export function PublicShell({
  children,
  home = false,
}: {
  children: ReactNode;
  home?: boolean;
}) {
  return (
    <div className="motion-home">
      <a className="motion-skip" href="#content">
        Skip to content
      </a>
      {!home && <MotionNavigation home={false} />}
      <main id="content" className={home ? undefined : "motion-public-content"}>
        {children}
      </main>
      <footer className="motion-footer">
        <div>
          <Brand className="motion-brand" href="/" />
          <p>Automotive assistance, reimagined.</p>
        </div>
        {footerGroups.map((group) => (
          <div key={group.label}>
            <strong>{group.label}</strong>
            {group.links.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </div>
        ))}
      </footer>
    </div>
  );
}
