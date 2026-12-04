import Image from "next/image";
import Link from "next/link";

type ServiceCard = { title: string; image: string; path: string; text: string };

export function MotionServiceCards({
  items,
}: {
  items: readonly ServiceCard[];
}) {
  return (
    <div className="motion-service-grid" data-motion-reveal>
      {items.map((service) => (
        <article key={service.title} className="motion-service" data-stagger>
          <Image
            src={`/images/${service.image}`}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
          />
          <div>
            <h3>{service.title}</h3>
            <p>{service.text}</p>
            <Link
              href={service.path}
              aria-label={`Explore ${service.title.toLowerCase()}`}
            >
              Explore <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
