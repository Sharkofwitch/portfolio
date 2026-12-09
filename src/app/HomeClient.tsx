import Image from "next/image";
import Link from "next/link";
import type { PhotoMetadata } from "@/lib/photo-types";
import {
  buildPhotoAlt,
  formatPhotoImagePath,
  photoPath,
  photoTitle,
} from "@/lib/site";
import GalleryGrid from "@/components/GalleryGrid";

interface HomeClientProps {
  photos: PhotoMetadata[];
}

/**
 * Homepage, variant D (Hybrid): centered headline, one short intro
 * line, the newest photograph large, then the unified grid with the
 * remaining photographs. Photo data is fetched on the server and
 * passed in, so everything is present in the initial HTML.
 */
export default function HomeClient({ photos }: HomeClientProps) {
  const featured = photos[0];
  // The homepage is a selection, not the archive: the featured photo
  // plus the six most recent ones. The full set lives on /gallery,
  // so the two pages do not duplicate each other.
  const recent = photos.slice(1, 7);

  return (
    <div className="animate-fade-in">
      {/* Headline + intro line */}
      <section className="pt-16 md:pt-24 px-6 text-center">
        <h1 className="font-serif text-4xl md:text-[44px] font-bold leading-[1.15] max-w-2xl mx-auto">
          Photographs &amp; poems about light, time and memory.
        </h1>
        <p className="mt-5 text-sm md:text-[15px] leading-relaxed opacity-70 max-w-xl mx-auto">
          Modern Nostalgia — from iPhone captures to analog film, each
          photograph paired with a poem.
        </p>
      </section>

      {/* Featured photograph: always the newest one */}
      {featured && (
        <section className="max-w-5xl mx-auto px-6 mt-12 md:mt-16">
          <Link
            href={photoPath(featured)}
            aria-label={`View photo: ${photoTitle(featured)}`}
            className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
          >
            <div className="relative aspect-[16/9.5] overflow-hidden bg-foreground/5">
              <Image
                src={formatPhotoImagePath(featured.src)}
                alt={buildPhotoAlt(featured)}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 1024px"
              />
            </div>
            <div className="text-center pt-5 px-2">
              <p className="text-[11px] tracking-[0.08em] opacity-60">
                {[featured.location?.trim(), featured.year?.trim()]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <h2 className="font-serif text-[19px] font-bold mt-1.5 group-hover:text-accent transition-colors">
                {photoTitle(featured)}
              </h2>
              <div
                aria-hidden="true"
                className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-3"
              />
            </div>
          </Link>
        </section>
      )}

      {/* Recent photographs: a selection of six; the complete
          archive is on the gallery page */}
      {recent.length > 0 && (
        <section className="mt-20 md:mt-24">
          <h2 className="text-center text-[11px] tracking-[0.22em] uppercase opacity-55 mb-10">
            Recent photographs
          </h2>
          <GalleryGrid photos={recent} />
        </section>
      )}

      <div className="text-center mt-16">
        <Link
          href="/gallery"
          className="inline-block text-[12px] tracking-[0.14em] uppercase border-b border-accent pb-1 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          View the full gallery — all {photos.length} photographs →
        </Link>
      </div>
    </div>
  );
}
