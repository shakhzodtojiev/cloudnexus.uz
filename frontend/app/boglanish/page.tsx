import { Contacts } from "@/components/contacts";
import { getSite } from "@/lib/api";
import { uz } from "@/lib/uz";

import { LeadForm } from "./form";

export const metadata = {
  title: uz.contact.title,
  description: uz.contact.intro,
  alternates: { canonical: "/boglanish" },
};

export default async function ContactPage() {
  const site = await getSite();
  return (
    <div className="page wrap">
      <h1>{uz.contact.title}</h1>
      <p className="lead">{uz.contact.intro}</p>
      <div className="contact-grid">
        <LeadForm />
        <Contacts site={site} />
      </div>
    </div>
  );
}
