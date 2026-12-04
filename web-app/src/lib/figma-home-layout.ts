import type { CSSProperties } from "react";

export type Layer = {
  style: CSSProperties;
  children: Layer[];
  text?: string;
  section?: string;
  logo?: boolean;
  href?: string;
  heading?: 1 | 2;
  image?: { src: string; alt: string; eager?: boolean };
  phone?: boolean;
  links?: { label: string; href: string }[];
  control?: "menu" | "faq";
};

const ink = "#1c1d22";
const navy = "#2b3960";
const paper = "#eeeff3";
const white = "#fff";
const actionLinks: Record<string, string> = {
  "Get the app": "#app-showcase",
  "Get the app ↗": "/how-it-works",
  "Discover Mechi ↗": "#app-showcase",
  "Learn more ↗": "/safety",
  "Become a mechanic ↗": "/register?role=mechanic",
};

function layer(
  parent: Layer,
  x: number,
  y: number,
  width: number,
  height: number,
  css: CSSProperties = {},
  text?: string,
) {
  const item: Layer = {
    style: { left: x, top: y, width, height, ...css },
    children: [],
    text,
  };
  parent.children.push(item);
  return item;
}

function logo(parent: Layer, x: number, y: number, height: number) {
  layer(parent, x, y, (height * 819) / 776, height).logo = true;
}
function t(
  a: Layer,
  s: string,
  x: number,
  y: number,
  w: number,
  z: number,
  b = false,
  col = ink,
  head = false,
) {
  return layer(
    a,
    x,
    y,
    w,
    z * 4,
    {
      height: "auto",
      fontSize: z + "px",
      fontWeight: b ? 700 : 400,
      color: col,
      fontFamily: head ? "Irish Grover, serif" : "Inter, Arial, sans-serif",
    },
    s,
  );
}
function b(a: Layer, s: string, x: number, y: number, w: number, color = navy) {
  const e = layer(a, x, y, w, 54, { background: color, borderRadius: "27px" });
  t(e, s, 16, 16, w - 32, 16, true, white);
  e.href = actionLinks[s];
  return e;
}
function photo(
  a: Layer,
  n: string,
  x: number,
  y: number,
  w: number,
  h: number,
  bg = "#555b65",
) {
  const e = layer(a, x, y, w, h, {
    background: bg,
    borderRadius: "24px",
    overflow: "hidden",
  });
  const src = photoAssets[n];
  e.image = { src: "/images/" + src, alt: n, eager: n === "Automotive hero" };
  return e;
}

const photoAssets: Record<string, string> = {
  "Automotive hero": "service.jpg",
  "For vehicle owners": "car.jpg",
  "For mechanics": "team.jpg",
  "For the road ahead": "car.jpg",
  "Breakdown assistance": "garage.jpg",
  "Vehicle servicing": "team.jpg",
  "Vehicle diagnostics": "service.jpg",
  "Your digital garage": "car.jpg",
  "Safety photograph": "service.jpg",
  "Mechanics photograph": "team.jpg",
};

function phone(
  parent: Layer,
  x: number,
  y: number,
  width: number,
  height: number,
  image: NonNullable<Layer["image"]>,
) {
  // Center the iPhone 14 Pro Max body inside the reference slot.
  const aspect = 77.6 / 160.7;
  const bodyWidth = Math.min(width, height * aspect);
  const bodyHeight = bodyWidth / aspect;
  const frame = layer(
    parent,
    x + (width - bodyWidth) / 2,
    y + (height - bodyHeight) / 2,
    bodyWidth,
    bodyHeight,
  );
  frame.phone = true;
  frame.image = image;
}

export const navigation = [
  { label: "Services", href: "#services" },
  { label: "Earn with Mechi", href: "#mechanics" },
  { label: "Support", href: "#support" },
  { label: "Safety", href: "#safety" },
  { label: "About us", href: "#our-vision" },
];

const linkTargets: Record<string, string> = {
  Breakdown: "/services/breakdown-assistance",
  Servicing: "/services/vehicle-servicing",
  Diagnostics: "/services/diagnostics",
  "Join as a mechanic": "/register?role=mechanic",
  "Professional profile": "/app/mechanic/profile",
  Verification: "/safety",
  "Trust and safety": "/safety",
  "About us": "/about",
  "Our vision": "#our-vision",
  "Help centre": "/help",
  FAQs: "#support",
};

export function figmaLayout(m: boolean) {
  const w = m ? 390 : 1440;
  const p = m ? 20 : 72;
  const cw = w - 2 * p;
  const canvas: Layer = { style: {}, children: [] };
  let height = 0;
  function sec(name: string, size: number, bg = white, clip = true) {
    const item = layer(canvas, 0, height, w, size, {
      background: bg,
      overflow: clip ? "hidden" : "visible",
    });
    item.section = name;
    height += size;
    return item;
  }
  let a = sec("Header", 84);
  logo(a, p, 18, 46);
  a.style.overflow = "visible";
  a.style.zIndex = 2;
  const nav = t(
    a,
    "",
    m ? 155 : 300,
    m ? 20 : 32,
    m ? 70 : 850,
    m ? 14 : 15,
    true,
  );
  if (m) nav.control = "menu";
  else nav.links = [...navigation, { label: "Sign in", href: "/login" }];
  b(a, "Get the app", w - 150, 15, 130);
  a = sec("Hero", m ? 620 : 750, ink);
  photo(
    a,
    "Automotive hero",
    0,
    0,
    w,
    m ? 620 : 750,
    "linear-gradient(90deg,#4a5058,#f1f4fc)",
  );
  layer(a, 0, 0, w, m ? 620 : 750, {
    background:
      "linear-gradient(90deg,rgba(18,19,23,.96),rgba(23,44,72,.69) 45%,rgba(36,91,245,.06))",
    pointerEvents: "none",
  });
  t(
    a,
    "Car trouble.\nHelp on your terms.",
    p,
    m ? 290 : 210,
    cw,
    m ? 46 : 94,
    false,
    white,
    true,
  ).heading = 1;
  b(a, "Discover Mechi ↗", p, m ? 475 : 460, 210);
  t(a, "", p, m ? 570 : 690, cw, m ? 11 : 16, true, white).links = [
    { label: "Assistance", href: "/services/breakdown-assistance" },
    { label: "Services", href: "#services" },
    { label: "Mechanics", href: "#mechanics" },
    { label: "Our mission", href: "#our-vision" },
  ];
  a = sec("Our vision", m ? 1280 : 650);
  t(a, "Our vision", p, 50, cw, 14, true);
  t(
    a,
    "Better choices for every journey.",
    p,
    80,
    cw,
    m ? 38 : 64,
    false,
    ink,
    true,
  ).heading = 2;
  const sw = m ? cw : 420;
  [
    [
      "For vehicle owners",
      "More choice when car trouble strikes.",
      "#dfe1e5",
      "#d6deea",
    ],
    [
      "For mechanics",
      "Put your professional skills to work.",
      "#c9d3e4",
      "#8b9db5",
    ],
    [
      "For the road ahead",
      "A simpler automotive experience.",
      "#b3c2da",
      "#586270",
    ],
  ].forEach((v, i) => {
    const f = photo(
      a,
      v[0],
      p + (m ? 0 : i * 438),
      m ? 220 + i * 340 : 210,
      sw,
      320,
      `linear-gradient(90deg,${v[2]},${v[3]} 60%,#121317)`,
    );
    t(f, v[0], 20, 210, sw - 40, 26, true, white);
    t(f, v[1], 20, 250, sw - 40, 16, false, white);
  });
  a = sec("Services", m ? 2020 : 1260);
  t(a, "Mechi app", p, 50, cw, 14, true);
  t(
    a,
    "One app, many services",
    p,
    80,
    cw,
    m ? 38 : 64,
    false,
    ink,
    true,
  ).heading = 2;
  const card = m ? cw : 638;
  [
    [
      "Breakdown assistance",
      "Find professional help when your vehicle lets you down.",
    ],
    ["Vehicle servicing", "Manage maintenance and find the right expertise."],
    [
      "Vehicle diagnostics",
      "Connect with professionals to investigate faults.",
    ],
    [
      "Your digital garage",
      "Keep your vehicle information in one convenient place.",
    ],
  ].forEach((v, i) => {
    const f = layer(
      a,
      p + (m ? 0 : (i % 2) * 658),
      200 + (m ? i : Math.floor(i / 2)) * (m ? 450 : 510),
      card,
      m ? 430 : 490,
      { background: paper, borderRadius: "28px", overflow: "hidden" },
    );
    photo(f, v[0], 0, 0, card, m ? 190 : 270);
    t(f, v[0], 24, m ? 205 : 285, card - 48, 28, true);
    t(f, v[1], 24, m ? 245 : 325, card - 48, 18);
    t(f, "", 24, m ? 325 : 395, card - 48, 16, true).links = [
      {
        label: "For vehicle owners ↗",
        href: [
          "/services/breakdown-assistance",
          "/services/vehicle-servicing",
          "/services/diagnostics",
          "/app/driver/vehicles",
        ][i],
      },
      { label: "For mechanics ↗", href: "/mechanics" },
    ];
  });
  function split(
    n: string,
    label: string,
    heading: string,
    body: string,
    cta: string,
    bg: string,
    reverse = false,
  ) {
    const a = sec(n, m ? 800 : 620, bg),
      tw = m ? cw : 632,
      tx = m ? p : reverse ? 736 : 72,
      px = m ? p : reverse ? 72 : 736;
    t(a, label, tx, 50, tw, 14, true);
    t(a, heading, tx, 85, tw, m ? 40 : 60, false, ink, true).heading = 2;
    t(a, body, tx, m ? 220 : 260, tw, 18);
    b(a, cta, tx, m ? 340 : 420, 240);
    if (n === "App showcase") {
      const f = layer(
        a,
        m ? 20 : 720,
        m ? 420 : 85,
        m ? 350 : 648,
        m ? 340 : 455,
        {
          background: "linear-gradient(90deg,#f1f1f1 2.4%,#8e97b4 55%,#1e2740)",
          borderRadius: "24px",
          overflow: "hidden",
        },
      );
      const scale = m ? 0.56 : 0.8;
      phone(f, m ? 28 : 62, m ? 32 : 6, 250 * scale, 510 * scale, {
        src: "/images/iphone14-pro-max-driver.png",
        alt: "Mechi Driver dashboard on iPhone 14 Pro Max",
      });
      phone(f, m ? 166 : 300, m ? 52 : 45, 250 * scale, 510 * scale, {
        src: "/images/iphone14-pro-max-mechanic.png",
        alt: "Mechi Mechanic dashboard on iPhone 14 Pro Max",
      });
    } else if (n === "Safety" || m)
      photo(a, n + " photograph", px, m ? 420 : 80, tw, m ? 340 : 460);
  }
  split(
    "App showcase",
    "The Mechi experience",
    "Your garage.\nAlways with you.",
    "Manage your vehicles, explore assistance and switch between Driver and Mechanic profiles.",
    "Get the app ↗",
    paper,
  );
  split(
    "Safety",
    "Safety",
    "Built around your peace of mind.",
    "Professional verification matters. Mechi’s mechanic onboarding includes qualifications, private evidence and operator review. Only eligible mechanics can become available.",
    "Learn more ↗",
    white,
    true,
  );
  split(
    "Mechanics",
    "Earn with Mechi",
    "Your skills.\nYour opportunity.",
    "Build your professional profile, manage qualifications and select the services you provide.",
    "Become a mechanic ↗",
    paper,
  );
  a = sec("Support", 340, white, false);
  t(
    a,
    "Here to help.",
    p,
    50,
    m ? cw : 620,
    m ? 40 : 64,
    false,
    ink,
    true,
  ).heading = 2;
  t(a, "Support for vehicle owners and mechanics.", p, 140, m ? cw : 620, 18);
  t(a, "", p, 195, m ? cw : 620, 18, true).control = "faq";
  if (!m)
    phone(a, 814, -415, 330, 610, {
      src: "/images/iphone14-pro-max-mechanic-profile.png",
      alt: "Mechi Mechanic professional profile on iPhone 14 Pro Max",
    });
  a = sec("Footer", m ? 650 : 360, "linear-gradient(90deg,#121317,#172c48)");
  logo(a, p, 40, 48);
  const fw = m ? cw / 2 : cw / 5;
  [
    ["Services", "Breakdown\nServicing\nDiagnostics"],
    ["Earn with Mechi", "Join as a mechanic\nProfessional profile"],
    ["Safety", "Verification\nTrust and safety"],
    ["Company", "About us\nOur vision"],
    ["Support", "Help centre\nFAQs"],
  ].forEach((v, i) => {
    const x = p + (m ? i % 2 : i) * fw,
      y = 110 + (m ? Math.floor(i / 2) * 145 : 0);
    t(a, v[0], x, y, fw - 10, 16, true, white);
    t(a, "", x, y + 35, fw - 10, 14, false, "#b8bac2").links = v[1]
      .split("\n")
      .map((label) => ({ label, href: linkTargets[label] }));
  });
  t(
    a,
    "Mechi website concept • Local development only • Not a live service",
    p,
    m ? 590 : 300,
    cw,
    13,
    false,
    "#aaa",
  );
  return { width: w, height, sections: canvas.children };
}
