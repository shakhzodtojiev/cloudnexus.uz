import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";

import { Posts } from "@/components/posts";
import { getPosts, getTags, type PostFilter, toQuery } from "@/lib/api";
import { uz } from "@/lib/uz";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function readFilter(searchParams: Props["searchParams"]) {
  const params = await searchParams;
  const one = (name: string) => {
    const value = params[name];
    return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
  };
  return { q: one("q"), tag: one("tag"), page: one("page") };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q, tag, page } = await readFilter(searchParams);
  return {
    title: uz.blog.title,
    description: uz.blog.description,
    alternates: { canonical: `/blog${toQuery({ tag, page })}` },
    // Qidiruv natijalari qidiruv tizimlariga kerak emas.
    robots: q ? { index: false } : undefined,
  };
}

export default async function BlogPage({ searchParams }: Props) {
  const filter: PostFilter = await readFilter(searchParams);
  const { q, tag } = filter;
  const [posts, tags] = await Promise.all([getPosts(filter), getTags()]);
  const link = (change: PostFilter) => `/blog${toQuery({ q, tag, ...change })}`;
  const filtered = Boolean(q || tag);

  return (
    <div className="page wrap">
      <h1>{uz.blog.title}</h1>

      {(posts.count > 0 || filtered) && (
        <div className="filters">
          {/* key: orqaga qaytilganda maydon manzildagi so'rovga mos bo'lsin */}
          <Form key={q} className="search" action="/blog" role="search">
            {tag && <input type="hidden" name="tag" value={tag} />}
            <input
              type="search"
              name="q"
              defaultValue={q}
              maxLength={100}
              placeholder={uz.blog.search}
              aria-label={uz.blog.search}
            />
            <button className="button" type="submit">
              {uz.blog.submit}
            </button>
          </Form>
          {tags.length > 0 && (
            <nav className="tags" aria-label={uz.blog.tags}>
              <Link href={link({ tag: "" })} aria-current={tag ? undefined : "true"}>
                {uz.blog.allTags}
              </Link>
              {tags.map(({ name, slug }) => (
                <Link
                  key={slug}
                  href={link({ tag: slug })}
                  aria-current={slug === tag ? "true" : undefined}
                >
                  {name}
                </Link>
              ))}
            </nav>
          )}
        </div>
      )}

      {q && posts.count > 0 && (
        <p className="found">
          {uz.blog.found(posts.count)}. <Link href="/blog">{uz.blog.all}</Link>
        </p>
      )}

      {posts.count > 0 ? (
        <Posts posts={posts.results} layout="list" />
      ) : filtered ? (
        <p className="lead">
          {uz.blog.nothing} <Link href="/blog">{uz.blog.all}</Link>
        </p>
      ) : (
        <p className="lead">{uz.blog.empty}</p>
      )}

      {posts.pages > 1 && (
        <nav className="pages" aria-label={uz.blog.pages}>
          {posts.page > 1 && (
            <Link rel="prev" href={link({ page: String(posts.page - 1) })}>
              {uz.blog.newer}
            </Link>
          )}
          <span>{uz.blog.page(posts.page, posts.pages)}</span>
          {posts.page < posts.pages && (
            <Link rel="next" href={link({ page: String(posts.page + 1) })}>
              {uz.blog.older}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
