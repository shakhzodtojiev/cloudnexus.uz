import Link from "next/link";

import type { Site } from "@/lib/api";
import { uz } from "@/lib/uz";

import { Contacts } from "./contacts";
import { NavLinks } from "./nav";

export function Footer({ site }: { site: Site }) {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-lead">
          <h2>{uz.footer.title}</h2>
          <Link className="button" href="/boglanish">
            {uz.contact.title}
          </Link>
        </div>
        <Contacts site={site} />
        <nav className="nav footer-nav" aria-label={uz.brand}>
          <NavLinks site={site} />
        </nav>
      </div>
    </footer>
  );
}
