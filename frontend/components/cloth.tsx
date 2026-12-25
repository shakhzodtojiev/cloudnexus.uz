/** Seed'dan to'qilgan abr naqshi. Bezak, shuning uchun alt matni yo'q. */
export function Cloth({
  kind,
  seed,
  className,
}: {
  kind: "bosh" | "tasma" | "parcha";
  seed: string;
  className?: string;
}) {
  return (
    <img
      className={`cloth ${className ?? ""}`}
      src={`/naqsh/${kind}/${seed}`}
      alt=""
      loading={kind === "parcha" ? "lazy" : "eager"}
    />
  );
}
