import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist on szark.org.",
};

/**
 * 404 page in the site's quiet system: small caps label, serif
 * headline, brass rule, one sentence, and the two useful exits —
 * the homepage and the gallery. The root layout supplies the
 * header and footer around it.
 */
export default function NotFound() {
  return (
    <div className="animate-fade-in px-6 pt-24 md:pt-32 pb-10 text-center">
      <p className="text-[11px] tracking-[0.24em] uppercase opacity-60">
        404
      </p>
      <h1 className="font-serif text-4xl md:text-5xl font-bold mt-4">
        This page does not exist.
      </h1>
      <div
        aria-hidden="true"
        className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-6"
      />
      <p className="mt-7 text-[15px] leading-relaxed opacity-75 max-w-md mx-auto">
        The address may have changed, or the page was never here.
        The photographs, however, are all still around.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-4 text-[12px] tracking-[0.14em] uppercase">
        <Link
          href="/"
          className="border-b border-accent pb-1 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          Homepage
        </Link>
        <Link
          href="/gallery"
          className="border-b border-accent pb-1 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          Browse the photographs →
        </Link>
      </div>
    </div>
  );
}
