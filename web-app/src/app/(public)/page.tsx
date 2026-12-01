import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/hero";
import { ServiceCards } from "@/components/site";

export default function Home() {
  return (
    <>
      <Hero />
      <section className="wrap section">
        <div className="section-heading">
          <h2>One app, many services</h2>
          <Link href="/services">View all services ↗</Link>
        </div>
        <ServiceCards />
      </section>
      <section className="wrap section">
        <div className="split feature">
          <div>
            <h2>Your car. Your next move.</h2>
            <p>
              Register vehicles, manage their details and discover how to find
              nearby automotive help. Roadside requests are available through
              the mobile pilot.
            </p>
            <Link className="button" href="/drivers">
              Mechi for drivers
            </Link>
          </div>
          <div className="feature-photo">
            <Image
              src="/images/car.jpg"
              alt="A car parked in an automotive workshop"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>
      <section id="download" className="wrap section">
        <div className="split showcase">
          <div>
            <h2>Mechi on your phone</h2>
            <p>
              See the Driver and Mechanic dashboards from the local Mechi pilot.
              Public iOS and Android downloads will follow when distribution
              opens.
            </p>
            <Link className="button light" href="/how-it-works">
              See how Mechi works
            </Link>
          </div>
          <div className="phones">
            <Image
              src="/images/driver.png"
              width={360}
              height={780}
              alt="Mechi Driver dashboard from the iPhone simulator"
            />
            <Image
              src="/images/mechanic.png"
              width={360}
              height={780}
              alt="Mechi approved Mechanic dashboard from the iPhone simulator"
            />
          </div>
        </div>
      </section>
      <section className="wrap section">
        <div className="split feature reverse">
          <div className="feature-photo">
            <Image
              src="/images/team.jpg"
              alt="Tools in an automotive workshop"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          <div>
            <h2>Mechi for mechanics</h2>
            <p>
              Set up your professional profile, submit qualifications and check
              your verification progress. Approved pilot mechanics can also
              manage the services they offer.
            </p>
            <Link href="/register?role=mechanic" className="button">
              Create a mechanic account
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <div className="safety">
          <h2>How mechanic verification works</h2>
          <p>
            Mechi reviews professional profiles, qualifications and supporting
            evidence. Mechanics can follow review decisions through their
            workspace.
          </p>
          <Link href="/safety" className="button">
            Safety and verification
          </Link>
        </div>
      </section>
    </>
  );
}
