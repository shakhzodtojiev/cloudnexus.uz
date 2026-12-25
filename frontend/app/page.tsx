import Link from "next/link";

import { Cloth } from "@/components/cloth";
import { Posts } from "@/components/posts";
import { Services } from "@/components/services";
import { getPosts, getServices } from "@/lib/api";
import { uz } from "@/lib/uz";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [services, posts] = await Promise.all([getServices(), getPosts()]);
  const latest = posts.results.slice(0, 3);
  return (
    <>
      <section className="hero wrap">
        <div className="hero-text">
          <h1>{uz.home.title}</h1>
          <p className="lead">{uz.home.intro}</p>
          <p className="actions">
            <Link className="button" href="/boglanish">
              {uz.contact.title}
            </Link>
            {latest.length > 0 && <Link href="/blog">{uz.home.readBlog}</Link>}
          </p>
          <p className="hero-note">{uz.home.pattern}</p>
        </div>
        <Cloth kind="bosh" seed="bulut" className="hero-cloth" />
      </section>

      {services.length > 0 && (
        <section className="section wrap">
          <h2>{uz.services.title}</h2>
          <Services services={services} heading="h3" />
        </section>
      )}

      {latest.length > 0 && (
        <section className="section wrap">
          <h2>{uz.home.latest}</h2>
          <Posts posts={latest} layout="grid" />
          {posts.count > latest.length && (
            <p>
              <Link href="/blog">{uz.blog.all}</Link>
            </p>
          )}
        </section>
      )}
    </>
  );
}
