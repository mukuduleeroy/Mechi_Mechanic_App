import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicPages, services } from "@/lib/content";
import { MotionServiceCards } from "@/components/home/service-cards";

export const dynamicParams = false;
export function generateStaticParams() {
  return [
    ...Object.keys(publicPages),
    ...services.map((service) => service.path),
  ].map((path) => ({ slug: path.slice(1).split("/") }));
}
export default async function PublicPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const path = "/" + (await params).slug.join("/");
  const service = services.find((item) => item.path === path);
  const page = publicPages[path as keyof typeof publicPages];
  if (!service && !page) notFound();
  const [title, text] = service ? [service.title, service.text] : page;
  return (
    <section className="motion-wrap motion-public-page">
      <div className="motion-public-hero" data-photo={!!service}>
        {service && (
          <Image
            src={service.photo}
            alt=""
            fill
            sizes="(max-width: 800px) 100vw, 90vw"
            preload
          />
        )}
        <div className="motion-public-copy">
          <nav aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            {service && (
              <>
                <span aria-hidden="true"> / </span>
                <Link href="/services">Services</Link>
              </>
            )}
          </nav>
          <h1>{title}</h1>
          <p>{text}</p>
          {(path === "/drivers" || path === "/mechanics") && (
            <Link
              className="motion-pill"
              href={`/register?role=${path === "/mechanics" ? "mechanic" : "driver"}`}
            >
              Create an account <span aria-hidden="true">↗</span>
            </Link>
          )}
          {service && (
            <Link className="motion-pill motion-light" href="/services">
              All services <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div>
      {path === "/services" && (
        <MotionServiceCards
          items={services.map((item) => ({
            ...item,
            image: item.photo.replace("/images/", ""),
          }))}
        />
      )}
    </section>
  );
}
