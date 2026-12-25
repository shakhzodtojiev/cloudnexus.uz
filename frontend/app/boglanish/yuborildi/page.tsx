import Link from "next/link";

import { uz } from "@/lib/uz";

export const metadata = { title: uz.contact.sentTitle, robots: { index: false } };

export default function SentPage() {
  return (
    <div className="page wrap">
      <h1>{uz.contact.sentTitle}</h1>
      <p className="lead">{uz.contact.sent}</p>
      <p className="actions">
        <Link href="/">{uz.notFound.home}</Link>
        <Link href="/blog">{uz.blog.title}</Link>
      </p>
    </div>
  );
}
