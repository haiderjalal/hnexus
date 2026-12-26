import type { ReactElement } from "react";

/** Layout-preserving skeleton shown while a route segment loads. */
export default function Loading(): ReactElement {
  return (
    <section
      aria-busy="true"
      aria-label="Loading"
      className="mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 lg:px-8"
    >
      <div className="h-4 w-48 rounded-full bg-line motion-safe:animate-pulse" />
      <div className="mt-6 h-14 w-full max-w-2xl rounded-xl bg-line motion-safe:animate-pulse" />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="aspect-[4/5] rounded-xl bg-surface motion-safe:animate-pulse"
          />
        ))}
      </div>
    </section>
  );
}
