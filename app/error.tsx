"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="grid min-h-[80vh] place-items-center px-[6vw] pt-28 text-center">
      <div>
        <p className="h-big">Error</p>
        <button type="button" className="btn mt-8" onClick={reset}>
          ↻
        </button>
      </div>
    </section>
  );
}
