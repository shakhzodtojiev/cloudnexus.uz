/** Admin panelda yozilgan matn. HTML Django'da tozalangan (nh3). */
export function Prose({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
