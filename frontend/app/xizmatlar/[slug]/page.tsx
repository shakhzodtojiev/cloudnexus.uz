import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Prose } from "@/components/prose";
import { getService } from "@/lib/api";
import { uz } from "@/lib/uz";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getService((await params).slug);
  if (!service) notFound();
  return {
    title: service.title,
    description: service.summary,
    alternates: { canonical: `/xizmatlar/${service.slug}` },
  };
}

export default async function ServicePage({ params }: Props) {
  const service = await getService((await params).slug);
  if (!service) notFound();
  return (
    <article className="page wrap">
      <h1>{service.title}</h1>
      <p className="lead">{service.summary}</p>
      <Prose html={service.body_html} />
      <p>
        <Link href="/xizmatlar">{uz.services.all}</Link>
      </p>
    </article>
  );
}
