import { type Cloth, weave } from "@/lib/abr";

const CLOTHS = new Map<string, Cloth>([
  ["bosh", { width: 760, height: 820, thread: 3, repeat: 330, animated: true }],
  ["tasma", { width: 1600, height: 240, thread: 3, repeat: 250 }],
  ["parcha", { width: 300, height: 200, thread: 2, repeat: 130 }],
]);

type Context = { params: Promise<{ cloth: string; seed: string }> };

/** /naqsh/parcha/docker-nima -> shu maqolaga xos naqsh, SVG ko'rinishida. */
export async function GET(_request: Request, { params }: Context) {
  const { cloth: name, seed } = await params;
  const cloth = CLOTHS.get(name);
  if (!cloth || !/^[\w-]{1,200}$/.test(seed)) {
    return new Response(null, { status: 404 });
  }
  return new Response(weave(seed, cloth), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
