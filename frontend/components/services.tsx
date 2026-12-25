import Link from "next/link";

import type { ServiceSummary } from "@/lib/api";

export function Services({
  services,
  heading: Heading,
}: {
  services: ServiceSummary[];
  heading: "h2" | "h3";
}) {
  return (
    <ul className="services">
      {services.map((service) => (
        <li key={service.slug} className="service">
          <Heading className="service-title">
            <Link href={`/xizmatlar/${service.slug}`}>{service.title}</Link>
          </Heading>
          <p>{service.summary}</p>
        </li>
      ))}
    </ul>
  );
}
