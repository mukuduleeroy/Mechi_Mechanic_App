import Image from "next/image";
import Link from "next/link";
import { services } from "@/lib/content";

const sections = [
  {
    title: "Services",
    items: [{ path: "/services", title: "All services" }, ...services],
  },
  {
    title: "Drivers",
    items: [
      { path: "/drivers", title: "Mechi for drivers" },
      { path: "/how-it-works", title: "How it works" },
    ],
  },
  {
    title: "Mechanics",
    items: [
      { path: "/mechanics", title: "Mechi for mechanics" },
      { path: "/register?role=mechanic", title: "Join as a mechanic" },
    ],
  },
  {
    title: "Company",
    items: [
      { path: "/about", title: "About" },
      { path: "/safety", title: "Safety" },
      { path: "/help", title: "Help" },
      { path: "/contact", title: "Contact" },
    ],
  },
];

export function Brand({
  className = "brand",
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link href={href} aria-label="Mechi home" className={className}>
      <Image
        src="/images/mechi-symbol.png"
        alt="Mechi"
        width={64}
        height={64}
        priority
      />
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav aria-label="Main navigation" className="site-nav">
          {sections.map(({ title, items }) => (
            <details key={title}>
              <summary>{title}</summary>
              <div className="menu">
                {items.map(({ path, title }) => (
                  <Link key={path} href={path}>
                    {title}
                  </Link>
                ))}
              </div>
            </details>
          ))}
        </nav>
        <div className="header-actions">
          <Link href="/login">Sign in</Link>
          <Link href="/#download" className="button">
            Get the app
          </Link>
        </div>
        <details className="mobile-menu">
          <summary>Menu</summary>
          <nav aria-label="Mobile navigation" className="menu">
            {sections.map(({ title, items }) => (
              <Link key={title} href={items[0].path}>
                {title}
              </Link>
            ))}
            <Link href="/safety">Safety</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/#download">Get the app</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p>Automotive assistance for drivers and mechanics.</p>
        </div>
        {sections.map(({ title, items }) => (
          <div key={title}>
            <h2>{title}</h2>
            {items.map(({ path, title }) => (
              <Link key={path} href={path}>
                {title}
              </Link>
            ))}
          </div>
        ))}
        <div>
          <h2>Legal</h2>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}

export function ServiceCards() {
  return (
    <div className="cards">
      {services.map(({ path, title, photo, alt, text }) => (
        <Link className="service-card" href={path} key={path}>
          <div className="card-image">
            <Image
              src={photo}
              alt={alt}
              fill
              sizes="(max-width: 650px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
            <span>
              Explore service <span aria-hidden="true">↗</span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
