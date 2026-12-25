import { Prose } from "@/components/prose";
import { getSite } from "@/lib/api";
import { uz } from "@/lib/uz";

export const metadata = {
  title: uz.about.title,
  alternates: { canonical: "/biz-haqimizda" },
};

export default async function AboutPage() {
  const site = await getSite();
  return (
    <div className="page wrap">
      <h1>{uz.about.title}</h1>
      {site.about_html ? (
        <Prose html={site.about_html} />
      ) : (
        <p className="lead">{uz.home.intro}</p>
      )}
    </div>
  );
}
