import GalleryGrid from "@/components/GalleryGrid";
import type { PhotoMetadata } from "@/lib/photo-types";

interface GalleryClientProps {
  photos: PhotoMetadata[];
}

/**
 * Gallery UI: centered serif headline, one muted line, then the same
 * unified grid as the homepage with every photograph. Photo data
 * arrives from the server component as a prop, so the grid, captions,
 * and links are present in the initial HTML.
 */
export default function GalleryClient({ photos }: GalleryClientProps) {
  return (
    <div className="animate-fade-in">
      <section className="pt-16 md:pt-20 px-6 text-center">
        <h1 className="font-serif text-4xl md:text-5xl font-bold">Gallery</h1>
        <p className="mt-4 text-sm opacity-60">
          Modern Nostalgia — {photos.length}{" "}
          {photos.length === 1 ? "photograph" : "photographs"}
        </p>
        <div
          aria-hidden="true"
          className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-6"
        />
      </section>

      <section className="mt-14">
        {photos.length === 0 ? (
          <p className="text-center opacity-60 py-16">
            No photos found in the gallery.
          </p>
        ) : (
          <GalleryGrid photos={photos} />
        )}
      </section>
    </div>
  );
}
