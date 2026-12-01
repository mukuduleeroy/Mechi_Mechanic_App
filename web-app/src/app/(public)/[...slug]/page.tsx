import Link from "next/link";
import { notFound } from "next/navigation";
import { publicPages, services } from "@/lib/content";
import { ServiceCards } from "@/components/site";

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
    <section className="wrap section">
      <div className="article">
        <Link href="/">Home</Link>
        <h1>{title}</h1>
        <p>{text}</p>
        {path === "/drivers" || path === "/mechanics" ? (
          <Link
            className="button"
            href={
              path === "/mechanics"
                ? "/register?role=mechanic"
                : "/register?role=driver"
            }
          >
            Create an account
          </Link>
        ) : null}
        {service && (
          <Link className="button" href="/services">
            All services
          </Link>
        )}
      </div>
      {path === "/services" && <ServiceCards />}
    </section>
  );
}
