"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

const copy = {
  Both: [
    "Your road. Your choice.",
    "A digital garage for drivers and a dedicated marketplace for mechanics.",
  ],
  Driver: [
    "Your garage. Always with you.",
    "Keep vehicle information together and explore assistance when you need it.",
  ],
  Mechanic: [
    "Your skills. Your business.",
    "Manage availability, professional details and nearby job opportunities.",
  ],
} as const;
type Mode = keyof typeof copy;
type Screen = { src: string; label: string };

const driver: Screen[] = [
  { src: "driver", label: "Driver dashboard" },
  { src: "garage", label: "Vehicle management" },
  { src: "discovery", label: "Mechanic discovery map" },
  { src: "profile", label: "Mechanic profile" },
  { src: "assistance", label: "Assistance request" },
  { src: "offers", label: "Mechanic offers" },
];
const mechanic: Screen[] = [
  { src: "mechanic", label: "Mechanic workspace and availability" },
  { src: "verification", label: "Professional verification" },
  { src: "services", label: "Supported services" },
  { src: "requests", label: "Nearby requests" },
  { src: "quote", label: "Quotation form" },
  { src: "job", label: "Assigned job" },
  { src: "mechanic-profile", label: "Professional profile" },
];

export function DeviceMockup({ screen }: { screen: Screen }) {
  return (
    <div className="motion-phone">
      <Image
        src={`/images/motion/${screen.src}.webp?v=2`}
        alt={`Mechi ${screen.label}`}
        unoptimized
        fill
        sizes="(max-width: 600px) 190px, 280px"
      />
      <span className="motion-island" aria-hidden="true" />
    </div>
  );
}

export function ProductShowcase() {
  const [mode, setMode] = useState<Mode>("Both");
  const [screen, setScreen] = useState(0);
  const reduced = useReducedMotion();
  const activeScreens = mode === "Mechanic" ? mechanic : driver;
  const duration = reduced ? 0 : 0.32;
  return (
    <section className="motion-wrap" id="app">
      <div className="motion-intro" data-motion-reveal>
        <p className="motion-eyebrow">Meet your automotive companion</p>
        <h2>
          Two sides.
          <br />
          One smoother journey.
        </h2>
        <p>
          From finding assistance to managing professional jobs, explore the
          Mechi experience.
        </p>
      </div>
      <div
        className="motion-stage"
        data-mode={mode.toLowerCase()}
        data-motion-reveal
      >
        <div className="motion-stage-copy">
          <p className="motion-eyebrow">The Mechi app</p>
          <div className="motion-role-copy" aria-live="polite">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration }}
              >
                <h3>{copy[mode][0]}</h3>
                <p>{copy[mode][1]}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div
            className="motion-tabs"
            role="group"
            aria-label="App preview role"
          >
            {(Object.keys(copy) as Mode[]).map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={mode === item}
                onClick={() => {
                  setMode(item);
                  setScreen(0);
                }}
              >
                {item}
              </button>
            ))}
          </div>
          {mode !== "Both" && (
            <div className="motion-screen-picker">
              <button
                type="button"
                aria-label="Previous app screen"
                onClick={() =>
                  setScreen(
                    (screen + activeScreens.length - 1) % activeScreens.length,
                  )
                }
              >
                ←
              </button>
              <span aria-live="polite">{activeScreens[screen].label}</span>
              <button
                type="button"
                aria-label="Next app screen"
                onClick={() => setScreen((screen + 1) % activeScreens.length)}
              >
                →
              </button>
            </div>
          )}
          <Link className="motion-pill" href="#how">
            See how it works <span aria-hidden="true">↗</span>
          </Link>
          <p className="motion-caption">
            Mechi app captures with fictional demonstration data.
          </p>
        </div>
        <div className="motion-phones">
          <div className="motion-device-depth">
            {(["driver", "mechanic"] as const).map((role) => {
              const screens = role === "driver" ? driver : mechanic;
              const current =
                mode.toLowerCase() === role
                  ? (screens[screen] ?? screens[0])
                  : screens[0];
              return (
                <div key={role} className={`motion-device device-${role}`}>
                  <AnimatePresence initial={false} mode="wait">
                    <motion.div
                      key={current.src}
                      className="motion-screen-transition"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration }}
                    >
                      <DeviceMockup screen={current} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
