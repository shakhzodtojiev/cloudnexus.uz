import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Cloth } from "@/components/cloth";
import { PostMeta } from "@/components/posts";
import { Prose } from "@/components/prose";
import { getPost } from "@/lib/api";
import { uz } from "@/lib/uz";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      // openGraph to'liq almashtiriladi, umumiy rasm ota sahifadan olinadi.
      images: (await parent).openGraph?.images,
      type: "article",
      siteName: uz.brand,
      locale: "uz_UZ",
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      tags: post.tags.map((tag) => tag.name),
    },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <article>
      <Cloth kind="tasma" seed={post.slug} className="band" />
      <div className="page wrap">
        <h1>{post.title}</h1>
        <p className="lead">{post.summary}</p>
        <PostMeta date={post.published_at} tags={post.tags} />
        <Prose html={post.body_html} />
        <p>
          <Link href="/blog">{uz.blog.all}</Link>
        </p>
      </div>
    </article>
  );
}
