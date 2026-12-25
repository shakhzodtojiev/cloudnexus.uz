import type { MetadataRoute } from "next";

import { getSite, getSitemap, SITE_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, { services, posts }] = await Promise.all([getSite(), getSitemap()]);
  const pages = ["/", "/blog", "/boglanish"];
  if (site.has_services) pages.push("/xizmatlar");
  if (site.about_html) pages.push("/biz-haqimizda");
  return [
    ...pages.map((path) => ({ url: SITE_URL + path })),
    ...services.map((slug) => ({ url: `${SITE_URL}/xizmatlar/${slug}` })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updated_at,
    })),
  ];
}
