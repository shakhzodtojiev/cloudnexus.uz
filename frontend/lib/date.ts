const format = new Intl.DateTimeFormat("uz", {
  dateStyle: "long",
  timeZone: "Asia/Tashkent",
});

/** "2026-12-25T20:00:00Z" -> "26-dekabr, 2026" */
export function formatDate(iso: string): string {
  return format.format(new Date(iso));
}
