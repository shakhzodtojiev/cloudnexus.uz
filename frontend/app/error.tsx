"use client";

import { uz } from "@/lib/uz";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="page wrap">
      <h1>{uz.error.title}</h1>
      <p className="lead">{uz.error.text}</p>
      <button className="button" type="button" onClick={() => retry()}>
        {uz.error.retry}
      </button>
    </div>
  );
}
