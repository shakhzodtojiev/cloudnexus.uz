import { Services } from "@/components/services";
import { getServices } from "@/lib/api";
import { uz } from "@/lib/uz";

export const metadata = {
  title: uz.services.title,
  description: uz.services.description,
  alternates: { canonical: "/xizmatlar" },
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <div className="page wrap">
      <h1>{uz.services.title}</h1>
      {services.length > 0 ? (
        <Services services={services} heading="h2" />
      ) : (
        <p className="lead">{uz.services.empty}</p>
      )}
    </div>
  );
}
