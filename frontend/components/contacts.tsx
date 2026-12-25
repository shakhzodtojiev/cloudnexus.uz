import type { Site } from "@/lib/api";
import { uz } from "@/lib/uz";

/** Faqat admin panelda to'ldirilgan aloqa ma'lumotlari ko'rsatiladi. */
export function Contacts({ site }: { site: Site }) {
  const { phone, telegram, email, address } = site;
  if (!(phone || telegram || email || address)) return null;
  const username = telegram.replace(/^@/, "");
  return (
    <dl className="contacts">
      {phone && (
        <div>
          <dt>{uz.contact.phone}</dt>
          <dd>
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>
          </dd>
        </div>
      )}
      {telegram && (
        <div>
          <dt>{uz.contact.telegram}</dt>
          <dd>
            <a href={`https://t.me/${username}`}>@{username}</a>
          </dd>
        </div>
      )}
      {email && (
        <div>
          <dt>{uz.contact.email}</dt>
          <dd>
            <a href={`mailto:${email}`}>{email}</a>
          </dd>
        </div>
      )}
      {address && (
        <div>
          <dt>{uz.contact.address}</dt>
          <dd>{address}</dd>
        </div>
      )}
    </dl>
  );
}
