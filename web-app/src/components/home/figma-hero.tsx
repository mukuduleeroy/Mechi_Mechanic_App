import Image from "next/image";
import Link from "next/link";
import "@/styles/figma-hero.css";

const navigation = [
  ["Services", "/services"],
  ["For mechanics", "/mechanics"],
  ["Safety", "/safety"],
  ["About", "/about"],
] as const;

export function FigmaHero() {
  return (
    <section id="top" className="figma-hero" aria-labelledby="hero-title">
      <div className="figma-hero-canvas">
        <header className="figma-hero-header">
          <Link
            href="/"
            className="figma-hero-logo"
            aria-label="Mechi home"
            data-node-id="29:3"
          >
            <Image
              src="/images/figma-hero/logo.png"
              alt="Mechi"
              fill
              sizes="105px"
            />
          </Link>
          <nav
            className="figma-hero-nav"
            aria-label="Main navigation"
            data-node-id="20:93"
          >
            {navigation.map(([label, path]) => (
              <Link key={path} href={path}>
                {label}
              </Link>
            ))}
          </nav>
          <details className="figma-hero-menu">
            <summary>Menu</summary>
            <nav aria-label="Mobile navigation">
              {navigation.map(([label, path]) => (
                <Link key={path} href={path}>
                  {label}
                </Link>
              ))}
            </nav>
          </details>
          <Link
            href="#app"
            className="figma-hero-download"
            data-node-id="20:99"
          >
            Download the App
          </Link>
        </header>
        <div className="figma-hero-wordmark" data-node-id="20:95">
          <span aria-hidden="true">Mechi</span>
          <h1 id="hero-title">Mechi</h1>
        </div>
        <Image
          className="figma-hero-shadow"
          src="/images/figma-hero/shadow.svg"
          alt=""
          width={870}
          height={60}
          data-node-id="20:96"
          unoptimized
        />
        <div className="figma-hero-photo" data-node-id="25:6">
          <Image
            src="/images/figma-hero/mechanic.png"
            alt="Mechanic inspecting an SUV engine"
            fill
            sizes="(max-width: 699px) 93vw, 53vw"
            preload
          />
        </div>
        <p className="figma-hero-question" data-node-id="20:97">
          Car trouble?
        </p>
        <p className="figma-hero-support" data-node-id="20:98">
          Help on your terms.
        </p>
      </div>
    </section>
  );
}
