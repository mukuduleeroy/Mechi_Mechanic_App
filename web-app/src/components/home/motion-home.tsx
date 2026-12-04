import Image from "next/image";
import Link from "next/link";
import { FigmaHero } from "./figma-hero";
import { PublicShell } from "./public-shell";
import { MotionEffects } from "./motion-effects";
import { ProductShowcase } from "./product-showcase";
import { ScrollStory } from "./scroll-story";

function MechanicRecruitment() {
  return (
    <section className="motion-wrap" id="mechanics">
      <div className="motion-banner" data-motion-reveal>
        <Image
          src="/images/team.jpg"
          alt=""
          fill
          sizes="(max-width: 800px) 100vw, 90vw"
        />
        <div className="motion-banner-copy">
          <p className="motion-eyebrow">For professionals</p>
          <h2>
            Your skills.
            <br />
            Your opportunity.
          </h2>
          <p>
            Build your professional profile, complete verification, and manage
            when you’re available. In the pilot, eligible mechanics can review
            nearby requests, submit offers and see assigned jobs.
          </p>
          <Link
            className="motion-pill motion-light"
            href="/register?role=mechanic"
          >
            Join as a mechanic <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="motion-recruit-preview">
          <Image
            src="/images/motion/mechanic-profile.webp"
            alt="Mechi mechanic professional profile"
            fill
            sizes="(max-width: 800px) 160px, 230px"
          />
        </div>
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section id="safety" className="motion-wrap motion-trust">
      <div className="motion-intro" data-motion-reveal>
        <p className="motion-eyebrow">Built around trust</p>
        <h2>
          Confidence comes
          <br />
          as standard.
        </h2>
        <p>
          Professional qualifications and private evidence are reviewed during
          mechanic onboarding. Drivers can review available offers and decide
          who to work with.
        </p>
        <Link className="motion-pill" href="/safety">
          Safety and verification <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}

export function MotionHome() {
  return (
    <PublicShell home>
      <MotionEffects />
      <FigmaHero />
      <ProductShowcase />
      <ScrollStory />
      <MechanicRecruitment />
      <TrustSection />
      <section className="motion-final">
        <div data-motion-reveal>
          <p className="motion-eyebrow">The road ahead</p>
          <h2>Meet Mechi.</h2>
          <p>
            A more connected automotive experience, designed for drivers and
            mechanics.
          </p>
          <div className="motion-actions">
            <Link className="motion-pill" href="#app">
              Explore the app ↗
            </Link>
            <Link
              className="motion-pill motion-light"
              href="/register?role=mechanic"
            >
              Join as a mechanic ↗
            </Link>
          </div>
          <p className="motion-caption">
            Mechi is in pilot development. Public app downloads are pending.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
