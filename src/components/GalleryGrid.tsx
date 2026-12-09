import Image from "next/image";
import Link from "next/link";
import type { PhotoMetadata } from "@/lib/photo-types";
import {
  buildPhotoAlt,
  formatPhotoImagePath,
  photoPath,
  photoTitle,
} from "@/lib/site";

interface GalleryGridProps {
  photos: PhotoMetadata[];
}

/**
 * Unified photo grid used by the homepage and /gallery: square-cornered
 * images with the caption centered BELOW each photo (location · year,
 * serif title, short brass rule). Text never sits on the photograph,
 * titles wrap instead of truncating, and the only hover effect is the
 * title turning brass. Every card is a real crawlable link.
 */
export default function GalleryGrid({ photos }: GalleryGridProps) {
  if (photos.length === 0) {
    return (
      <p className="text-center opacity-60 py-16">No photos found.</p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 px-6 max-w-6xl mx-auto">
      {photos.map((photo, index) => (
        <PhotoCard key={photo.id} photo={photo} eager={index < 3} />
      ))}
    </div>
  );
}

function PhotoCard({
  photo,
  eager = false,
}: {
  photo: PhotoMetadata;
  eager?: boolean;
}) {
  const title = photoTitle(photo);
  const captionMeta = [photo.location?.trim(), photo.year?.trim()]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={photoPath(photo)}
      aria-label={`View photo: ${title}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-foreground/5">
        <Image
          src={formatPhotoImagePath(photo.src)}
          alt={buildPhotoAlt(photo)}
          fill
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <div className="text-center pt-5 px-2">
        {captionMeta && (
          <p className="text-[11px] tracking-[0.08em] opacity-60">
            {captionMeta}
          </p>
        )}
        <h3 className="font-serif text-[16px] font-bold mt-1.5 group-hover:text-accent transition-colors">
          {title}
        </h3>
        <div
          aria-hidden="true"
          className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-3"
        />
      </div>
    </Link>
  );
}
