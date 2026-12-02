"use client";

import { useSyncExternalStore } from "react";
import { Brand } from "@/components/site";
import { figmaLayout, type Layer } from "@/lib/figma-home-layout";

const desktop = figmaLayout(false);
const mobile = figmaLayout(true);

function subscribe(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}

function viewportWidth() {
  return window.innerWidth;
}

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
  if (layer.href)
    return (
      <a key={index} {...props} href={layer.href}>
        {children}
      </a>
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
