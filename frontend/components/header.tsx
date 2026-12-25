import Link from "next/link";

import mark from "@/app/icon.svg";
import type { Site } from "@/lib/api";
import { uz } from "@/lib/uz";

import { NavLinks } from "./nav";

export function Header({ site }: { site: Site }) {
  return (
    <header className="header wrap">
      <Link className="brand" href="/">
        <img src={mark.src} alt="" width={28} height={32} />
        {uz.brand}
      </Link>
      <nav className="nav" aria-label={uz.nav.label}>
        <NavLinks site={site} />
      </nav>
    </header>
  );
}
