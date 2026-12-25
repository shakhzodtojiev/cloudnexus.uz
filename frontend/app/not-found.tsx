import Link from "next/link";

import { uz } from "@/lib/uz";

export const metadata = { title: uz.notFound.title };

export default function NotFound() {
  return (
    <div className="page wrap">
      <h1>{uz.notFound.title}</h1>
      <p className="lead">{uz.notFound.text}</p>
      <p className="actions">
        <Link href="/">{uz.notFound.home}</Link>
        <Link href="/blog">{uz.blog.title}</Link>
      </p>
    </div>
  );
}
