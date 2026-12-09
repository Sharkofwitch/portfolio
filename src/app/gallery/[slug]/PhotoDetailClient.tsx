"use client";

import React from "react";
import Link from "next/link";
import { SocialActions } from "@/components/SocialInteractions";
import type { PhotoMetadata } from "@/lib/photo-types";
import { usePhotoViewStats } from "@/lib/photo-view-stats";
import { buildPhotoAlt, photoTitle } from "@/lib/site";
import ZoomImage from "@/components/ZoomImage";

interface PhotoNavTarget {
  href: string;
  title: string;
}

interface PhotoDetailClientProps {
  photo: PhotoMetadata;
  previousPhoto?: PhotoNavTarget | null;
  nextPhoto?: PhotoNavTarget | null;
}

/**
 * Interactive photo detail view. The photo data is fetched on the server
 * and passed in as a prop, so the title, poem, metadata, and image are
 * part of the initial server-rendered HTML; this component only adds
 * client behaviour (zoom, social actions, view recording).
 *
 * The root layout already renders the site Header, Footer, and <main>
 * landmark, so this component renders only the photo content itself.
 */
export default function PhotoDetailClient({
  photo,
  previousPhoto = null,
  nextPhoto = null,
}: PhotoDetailClientProps) {
  const { recordView } = usePhotoViewStats();
  const viewRecorded = React.useRef(false);

  React.useEffect(() => {
    if (!viewRecorded.current) {
      viewRecorded.current = true;
      const timer = setTimeout(() => {
        try {
          const referrer =
            typeof document !== "undefined"
              ? document.referrer || "direct"
              : "direct";
          recordView(photo.id, referrer);
        } catch (err) {
          console.error("Error recording view:", err);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [photo.id, recordView]);

  const title = photoTitle(photo);
  const metaLine = [photo.location?.trim(), photo.year?.trim()]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="px-6 pt-14 md:pt-20 animate-fade-in">
      <article className="max-w-[720px] mx-auto text-center">
        {metaLine && (
          <p className="text-[11px] tracking-[0.16em] uppercase opacity-60">
            {metaLine}
          </p>
        )}
        <h1 className="font-serif text-4xl md:text-[38px] font-bold mt-3 leading-tight">
          {title}
        </h1>
        <div
          aria-hidden="true"
          className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-5"
        />

        <figure className="mt-10">
          <ZoomImage
            src={photo.src}
            alt={buildPhotoAlt(photo)}
            width={photo.width}
            height={photo.height}
          />
        </figure>

        {photo.description && (
          <div className="max-w-[480px] mx-auto mt-10 text-left">
            <p className="font-serif italic text-[17px] leading-[1.8] whitespace-pre-line">
              {photo.description}
            </p>
          </div>
        )}

        {photo.camera && (
          <p className="mt-9 text-[11px] tracking-[0.16em] uppercase opacity-60">
            {photo.camera}
          </p>
        )}

        <div className="mt-8">
          <SocialActions photoId={photo.id} photoTitle={title} />
        </div>

        {(previousPhoto || nextPhoto) && (
          <nav
            aria-label="More photographs"
            className="mt-14 flex items-start justify-between gap-6 text-[11px] tracking-[0.12em] uppercase"
          >
            {previousPhoto ? (
              <Link
                href={previousPhoto.href}
                aria-label={`Previous photo: ${previousPhoto.title}`}
                className="border-b border-accent pb-1 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                ← Previous
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            {nextPhoto ? (
              <Link
                href={nextPhoto.href}
                aria-label={`Next photo: ${nextPhoto.title}`}
                className="border-b border-accent pb-1 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                Next →
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
          </nav>
        )}
      </article>
    </div>
  );
}
