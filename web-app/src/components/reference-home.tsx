"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Brand } from "@/components/site";
import { figmaLayout, navigation, type Layer } from "@/lib/figma-home-layout";

const desktop = figmaLayout(false);
const mobile = figmaLayout(true);

function subscribe(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}

function viewportWidth() {
  return window.innerWidth;
}

function PreviewImage({
  image,
  phone,
}: {
  image: NonNullable<Layer["image"]>;
  phone?: boolean;
}) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  return (
    <div className={phone ? "figma-phone" : "figma-photo"}>
      <div className="figma-screen" data-state={status}>
        {status === "error" ? (
          <span role="img" aria-label={image.alt} className="figma-media-error">
            Preview unavailable
          </span>
        ) : (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={
              phone
                ? "(max-width: 699px) 140px, 330px"
                : "(max-width: 699px) 100vw, 50vw"
            }
            loading={image.eager ? "eager" : "lazy"}
            fetchPriority={image.eager ? "high" : undefined}
            onLoad={() => setStatus("ready")}
            onError={() => setStatus("error")}
          />
        )}
      </div>
      {phone && <span className="figma-island" aria-hidden="true" />}
    </div>
  );
}

const questions = [
  [
    "Is Mechi available now?",
    "The Mechi pilot is available to approved participants. Public app downloads are pending.",
  ],
  [
    "How are mechanics verified?",
    "Mechi reviews mechanic qualifications and private supporting evidence before approving availability.",
  ],
];

function renderLayer(layer: Layer, index: number) {
  const children = layer.children.map(renderLayer);
  const props = { className: "figma-layer", style: layer.style };
  if (layer.section) {
    const section = layer.section;
    const contents = <>{children}</>;
    const id = section.toLowerCase().replaceAll(" ", "-");
    if (section === "Header")
      return (
        <header key={index} {...props} data-section={section}>
          {contents}
        </header>
      );
    if (section === "Footer")
      return (
        <footer key={index} {...props} data-section={section}>
          {contents}
        </footer>
      );
    return (
      <section key={index} id={id} {...props} data-section={section}>
        {contents}
      </section>
    );
  }
  if (layer.logo)
    return (
      <div key={index} {...props}>
        <Brand className="figma-logo" />
      </div>
    );
  if (layer.control === "menu")
    return (
      <details key={index} {...props} className="figma-layer figma-menu">
        <summary>Menu</summary>
        <nav
          aria-label="Mobile navigation"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              event.currentTarget.closest("details")?.removeAttribute("open");
            }
          }}
        >
          {navigation.map(({ label, href }) => (
            <Link href={href} key={href}>
              {label}
            </Link>
          ))}
          <Link href="/login">Sign in</Link>
        </nav>
      </details>
    );
  if (layer.control === "faq")
    return (
      <div key={index} {...props} className="figma-layer figma-faq">
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    );
  if (layer.links)
    return (
      <div key={index} {...props} className="figma-layer figma-links">
        {layer.links.map(({ label, href }) => (
          <Link key={label} href={href}>
            {label}
          </Link>
        ))}
      </div>
    );
  if (layer.href)
    return (
      <Link
        key={index}
        {...props}
        className="figma-layer figma-action"
        href={layer.href}
      >
        {children}
      </Link>
    );
  if (layer.heading === 1)
    return (
      <h1 key={index} {...props}>
        {layer.text}
      </h1>
    );
  if (layer.heading === 2)
    return (
      <h2 key={index} {...props}>
        {layer.text}
      </h2>
    );
  return (
    <div key={index} {...props}>
      {layer.image && <PreviewImage image={layer.image} phone={layer.phone} />}
      {layer.text}
      {children}
    </div>
  );
}

export function ReferenceHome() {
  const viewport = useSyncExternalStore(subscribe, viewportWidth, () => 1440);
  const layout = viewport < 700 ? mobile : desktop;
  const zoom = Math.min(1, viewport / layout.width);
  return (
    <div className="figma-page">
      <main
        className="figma-canvas"
        aria-label="Mechi"
        style={{ width: layout.width, height: layout.height, zoom }}
      >
        {layout.sections.map(renderLayer)}
      </main>
    </div>
  );
}
