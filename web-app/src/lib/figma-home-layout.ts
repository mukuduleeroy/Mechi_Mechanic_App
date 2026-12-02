import type { CSSProperties } from "react";

export type Layer = {
  style: CSSProperties;
  children: Layer[];
  text?: string;
  section?: string;
  logo?: boolean;
  href?: string;
  heading?: 1 | 2;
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
  t(e, "Image placeholder: " + n, 15, 15, w - 30, 13, false, white);
  return e;
}

function phone(a: Layer, x: number, y: number, k: number, mechanic: boolean) {
  const e = layer(a, x, y, 250 * k, 510 * k, {
    background: "#121317",
    borderRadius: 39 * k + "px",
    overflow: "hidden",
  });
  const r = (
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    rad: number,
  ) =>
    layer(e, x * k, y * k, w * k, h * k, {
      background: c,
      borderRadius: rad * k + "px",
    });
  const q = (
    s: string,
    x: number,
    y: number,
    w: number,
    z: number,
    b = false,
    c = ink,
  ) => t(e, s, x * k, y * k, w * k, z * k, b, c);
  r(7, 7, 236, 496, paper, 32);
  r(7, 7, 236, 155, ink, 30);
  r(91, 14, 68, 17, "#08090b", 9);
  q(
    mechanic ? "Mechanic workspace" : "Good afternoon",
    22,
    49,
    205,
    19,
    true,
    white,
  );
  q(
    mechanic ? "Professional profile" : "Mazda Axela • 2016",
    22,
    82,
    205,
    11,
    false,
    "#ccd0d8",
  );
  r(22, 110, 206, 72, "#34445e", 15);
  q(
    mechanic ? "Available for work" : "Your vehicle",
    34,
    135,
    185,
    16,
    true,
    white,
  );
  for (let i = 0; i < 2; i++) {
    r(22 + i * 106, 194, 100, 82, white, 15);
    q(
      i ? "8 min" : mechanic ? "Verified" : "AFT 2034",
      31 + i * 106,
      211,
      84,
      16,
      true,
    );
    q(
      i ? "Nearby help" : mechanic ? "Profile" : "Registration",
      31 + i * 106,
      240,
      84,
      10,
    );
  }
  const map = r(
    22,
    287,
    206,
    103,
    "linear-gradient(90deg,#fff 42%,#d9d8d4)",
    16,
  );
  t(
    map,
    mechanic ? "Operating area" : "Find closest mechanics",
    10 * k,
    12 * k,
    130 * k,
    13 * k,
    true,
  );
  layer(map, 10 * k, 64 * k, 115 * k, 26 * k, {
    background: navy,
    borderRadius: 13 * k + "px",
  });
  t(map, "View map", 20 * k, 70 * k, 95 * k, 10 * k, true, white);
  layer(map, 163 * k, 35 * k, 22 * k, 22 * k, {
    background: "#245bf5",
    borderRadius: "50%",
  });
  q("Quick actions", 22, 403, 206, 14, true);
  r(43, 453, 164, 35, "#121317", 18);
  q("Home     Map     Profile", 55, 464, 145, 10, false, white);
}
function extraPhone(a: Layer) {
  const f = layer(a, 814, -415, 330, 610, {
    background: ink,
    borderRadius: "43px",
    overflow: "hidden",
  });
  const s = layer(f, 9, 9, 312, 592, {
    background: "#f3f4f7",
    borderRadius: "35px",
  });
  layer(s, 108, 9, 96, 24, { background: ink, borderRadius: "14px" });
  t(s, "9:41", 20, 15, 40, 12);
  t(s, "100%", 253, 15, 40, 10);
  logo(s, 20, 54, 37);
  t(s, "MECHANIC", 218, 63, 80, 9, true, "#5c6373");
  t(s, "Your next opportunity.", 20, 101, 280, 21, true);
  t(s, "A great day to get things moving.", 20, 131, 280, 11, false, "#5c6373");
  let d = layer(s, 16, 161, 280, 102, {
    background: navy,
    borderRadius: "16px",
  });
  t(d, "YOU’RE READY TO WORK", 16, 15, 240, 9, true, white);
  t(d, "Available for bookings", 16, 36, 250, 17, true, white);
  t(d, "Your profile is live and looking good.", 16, 68, 250, 11, false, white);
  d = layer(s, 16, 275, 280, 62, { background: white, borderRadius: "12px" });
  t(d, "100%", 16, 11, 100, 19, true, navy);
  t(d, "Profile complete", 16, 36, 130, 10);
  t(d, "3", 170, 11, 30, 19, true, navy);
  t(d, "Services offered", 170, 36, 100, 10);
  t(s, "Your services", 20, 358, 150, 16, true);
  t(s, "Manage", 245, 362, 60, 10, false, navy);
  d = layer(s, 16, 387, 280, 109, { background: white, borderRadius: "12px" });
  t(d, "Vehicle diagnostics", 14, 13, 250, 12);
  t(d, "Find the cause. Get it sorted.", 14, 32, 250, 10);
  layer(d, 14, 53, 252, 1, { background: "#dee3eb" });
  t(d, "Servicing & maintenance", 14, 65, 250, 12);
  t(d, "Keep every journey running smoothly.", 14, 84, 250, 10);
  d = layer(s, 16, 513, 280, 39, { background: navy, borderRadius: "20px" });
  t(d, "View your profile", 85, 12, 120, 12, true, white);
  layer(s, 106, 576, 100, 4, { background: ink, borderRadius: "2px" });
}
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
  t(
    a,
    m
      ? "Menu"
      : "Services ⌄      Earn with Mechi ⌄      Support ⌄      Safety      About us",
    m ? 155 : 300,
    32,
    m ? 70 : 850,
    m ? 14 : 15,
    true,
  );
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
      "linear-gradient(90deg,rgba(18,19,23,.961),rgba(23,44,72,.69) 45%,rgba(36,91,245,.063))",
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
  b(a, "Discover Mechi ↗", p, m ? 475 : 460, 210, "#9ea8c3");
  t(
    a,
    "Assistance    Services    Mechanics    Our mission",
    p,
    m ? 570 : 690,
    cw,
    m ? 11 : 16,
    true,
    white,
  );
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
    t(
      f,
      "For vehicle owners   ↗\n\nFor mechanics   ↗",
      24,
      m ? 325 : 395,
      card - 48,
      16,
      true,
    );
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
      phone(f, m ? 28 : 62, m ? 32 : 6, m ? 0.56 : 0.8, false);
      phone(f, m ? 166 : 300, m ? 52 : 45, m ? 0.56 : 0.8, true);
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
  t(
    a,
    "Is Mechi available now?   ⌄\n\nHow are mechanics verified?   ⌄",
    p,
    195,
    m ? cw : 620,
    18,
    true,
  );
  if (!m) extraPhone(a);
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
    t(a, v[1], x, y + 35, fw - 10, 14, false, "#b8bac2");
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
