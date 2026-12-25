import type { Site } from "@/lib/api";
import { uz } from "@/lib/uz";

import { NavLink } from "./nav-link";

/** Bo'sh bo'limlarga (xizmatlar, biz haqimizda) havola berilmaydi. */
export function NavLinks({ site }: { site: Site }) {
  return (
    <>
      {site.has_services && <NavLink href="/xizmatlar">{uz.nav.services}</NavLink>}
      <NavLink href="/blog">{uz.nav.blog}</NavLink>
      {site.about_html && <NavLink href="/biz-haqimizda">{uz.nav.about}</NavLink>}
      <NavLink href="/boglanish">{uz.nav.contact}</NavLink>
    </>
  );
}
