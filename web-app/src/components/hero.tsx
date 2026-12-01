"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const slides = [
  {
    title: "Help for the road ahead.",
    text: "Mechi brings drivers and automotive professionals together, from everyday servicing to roadside assistance.",
    image: "/images/service.jpg",
    path: "/services",
    action: "Explore services",
  },
  {
    title: "Put your expertise to work.",
    text: "Build a professional profile and follow your verification as part of the Mechi mechanic pilot.",
    image: "/images/team.jpg",
    path: "/mechanics",
    action: "Mechi for mechanics",
  },
] as const;

export function Hero() {
  const [index, setIndex] = useState(0);
  const { title, text, image, path, action } = slides[index];
  return (
    <section aria-label="Discover Mechi" className="hero wrap">
      <Image src={image} alt="" fill sizes="100vw" preload={index === 0} />
      <div className="hero-shade" />
      <div className="hero-copy" aria-live="polite">
        <h1>{title}</h1>
        <p>{text}</p>
        <Link className="button light" href={path}>
          {action} <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className="hero-controls" aria-label="Choose a featured slide">
        {slides.map((slide, i) => (
          <button
            type="button"
            key={slide.title}
            aria-label={slide.title}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}
