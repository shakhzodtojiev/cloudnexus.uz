import Link from "next/link";

import type { PostSummary, Tag } from "@/lib/api";
import { formatDate } from "@/lib/date";

import { Cloth } from "./cloth";

export function PostMeta({ date, tags }: { date: string; tags: Tag[] }) {
  return (
    <p className="meta">
      <time dateTime={date}>{formatDate(date)}</time>
      {tags.map((tag) => (
        <Link key={tag.slug} href={`/blog?tag=${tag.slug}`}>
          {tag.name}
        </Link>
      ))}
    </p>
  );
}

export function Posts({
  posts,
  layout,
}: {
  posts: PostSummary[];
  layout: "grid" | "list";
}) {
  const Heading = layout === "grid" ? "h3" : "h2";
  return (
    <ul className={`posts posts-${layout}`}>
      {posts.map((post) => (
        <li key={post.slug} className="post">
          <Cloth kind="parcha" seed={post.slug} />
          <div>
            <Heading className="post-title">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </Heading>
            <p>{post.summary}</p>
            <PostMeta date={post.published_at} tags={post.tags} />
          </div>
        </li>
      ))}
    </ul>
  );
}
