"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function MotionEffects() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils
        .toArray<HTMLElement>("[data-motion-reveal]")
        .forEach((element) => {
          if (element.getBoundingClientRect().top < window.innerHeight) return;
          const children = element.querySelectorAll(":scope > [data-stagger]");
          gsap.from(children.length ? [...children] : element, {
            y: children.length ? 24 : 36,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 89%", once: true },
          });
        });
      gsap.to(".motion-scroll-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: true },
      });
    });
    media.add(
      "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.fromTo(
          ".motion-device-depth",
          { y: 24 },
          {
            y: -24,
            ease: "none",
            scrollTrigger: {
              trigger: ".motion-stage",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      },
    );
    return () => media.revert();
  }, []);
  return <div className="motion-scroll-progress" aria-hidden="true" />;
}
