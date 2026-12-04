"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const steps = [
  {
    title: "Tell us what happened.",
    label: "Request assistance",
    body: "Choose your vehicle and describe the problem. Share your location when you’re ready.",
  },
  {
    title: "See who’s nearby.",
    label: "Discover mechanics",
    body: "Explore eligible mechanics in the service area.",
  },
  {
    title: "Receive offers.",
    label: "Review offers",
    body: "See proposed help from available mechanics in the pilot.",
  },
  {
    title: "Compare your options.",
    label: "Compare price and arrival",
    body: "Review quoted prices and estimated arrival times when available.",
  },
  {
    title: "Choose your mechanic.",
    label: "Select an offer",
    body: "Confirm the offer that fits your needs.",
  },
  {
    title: "Follow their arrival.",
    label: "Track arrival",
    body: "See the assignment status and location updates when they’re shared.",
  },
  {
    title: "Get back on the road.",
    label: "Complete the service",
    body: "Review the completed job and leave feedback where available.",
  },
];

const route = "M320 74 L264 113 L232 161 L150 149 L70 208";
const markers = [
  [320, 74],
  [320, 74],
  [320, 74],
  [320, 74],
  [320, 74],
  [232, 161],
  [70, 208],
];

export function ScrollStory() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 900px)", () => {
      root.current
        ?.querySelectorAll<HTMLElement>("[data-story-step]")
        .forEach((item, index) => {
          ScrollTrigger.create({
            trigger: item,
            start: "top 62%",
            end: "bottom 62%",
            onEnter: () => setActive(index),
            onEnterBack: () => setActive(index),
          });
        });
    });
    return () => media.revert();
  }, []);

  function select(index: number) {
    setActive(index);
    if (window.matchMedia("(min-width: 900px)").matches) {
      root.current
        ?.querySelectorAll("[data-story-step]")
        [index]?.scrollIntoView({
          block: "center",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
    }
  }

  return (
    <section id="how" className="motion-story" ref={root}>
      <div className="motion-wrap motion-story-grid">
        <div className="motion-story-sticky">
          <p className="motion-eyebrow">The marketplace journey</p>
          <h2>
            Help, on
            <br />
            your terms.
          </h2>
          <div className="motion-map" data-step={active + 1}>
            <svg
              viewBox="0 0 400 270"
              role="img"
              aria-label="Illustrative service map"
            >
              <g stroke="#ffffff20" strokeWidth="11" fill="none">
                <path d="M0 45L400 220M0 220L400 50M60 0L250 270M320 0L120 270M0 120L400 120M0 170L400 170" />
              </g>
              <path
                className="motion-route"
                d={route}
                pathLength="100"
                fill="none"
                stroke="#b8ccff"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="100"
                strokeDashoffset={active < 4 ? 100 : active === 4 ? 47 : 0}
              />
              <circle
                cx="70"
                cy="208"
                r="9"
                fill="#a6b7d7"
                stroke="white"
                strokeWidth="3"
              />
              {active >= 1 && (
                <>
                  <circle
                    className="motion-marker"
                    cx={markers[active][0]}
                    cy={markers[active][1]}
                    r="22"
                    fill="#f47b35"
                  />
                  <circle
                    cx={markers[active][0]}
                    cy={markers[active][1]}
                    r="8"
                    fill="#f47b35"
                    stroke="white"
                    strokeWidth="3"
                  />
                </>
              )}
              {active > 0 && active < 4 && (
                <g fill="#a6b7d7" stroke="white" strokeWidth="2">
                  <circle cx="172" cy="77" r="6" />
                  <circle cx="266" cy="199" r="6" />
                </g>
              )}
              <text x="84" y="231" fill="white" fontSize="13">
                Your vehicle
              </text>
            </svg>
            <div className="motion-map-card" aria-live="polite">
              <small>Illustrative journey · {active + 1} of 7</small>
              <strong>{steps[active].label}</strong>
            </div>
          </div>
          <div
            className="motion-map-controls"
            role="group"
            aria-label="Preview journey step"
          >
            <button
              type="button"
              onClick={() => select(active - 1)}
              disabled={active === 0}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => select(active + 1)}
              disabled={active === steps.length - 1}
            >
              Next
            </button>
          </div>
        </div>
        <ol className="motion-steps">
          {steps.map((step, index) => (
            <li
              key={step.label}
              data-story-step
              aria-current={active === index ? "step" : undefined}
            >
              <b>
                {String(index + 1).padStart(2, "0")} / {step.label}
              </b>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
