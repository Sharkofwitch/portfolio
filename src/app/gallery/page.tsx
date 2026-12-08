import type { Metadata } from "next";
import { getAllPhotos } from "@/lib/photos-server";
import {
  AUTHOR_NAME,
  buildPhotoAlt,
  photoImageUrl,
  photoTitle,
  photoUrl,
} from "@/lib/site";
import GalleryClient from "./GalleryClient";

export const dynamic = "force-dynamic";

const galleryDescription =
  "The Modern Nostalgia gallery: photographs paired with poems by Jakob Szarkowicz, from iPhone captures to analog film and the Leica T.";

export async function generateMetadata(): Promise<Metadata> {
  const photos = await getAllPhotos();
  const firstPhoto = photos[0];

  return {
    title: "Gallery",
    description: galleryDescription,
    alternates: { canonical: "/gallery" },
    openGraph: {
      title: `Gallery — ${AUTHOR_NAME} Photography`,
      description: galleryDescription,
      url: "/gallery",
      type: "website",
      ...(firstPhoto
        ? {
            images: [
              {
                url: photoImageUrl(firstPhoto),
                alt: buildPhotoAlt(firstPhoto),
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `Gallery — ${AUTHOR_NAME} Photography`,
      description: galleryDescription,
      ...(firstPhoto ? { images: [photoImageUrl(firstPhoto)] } : {}),
    },
  };
}

export default async function GalleryPage() {
  const photos = await getAllPhotos();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Modern Nostalgia — photographs and poems by Jakob Szarkowicz",
    numberOfItems: photos.length,
    itemListElement: photos.map((photo, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: photoUrl(photo),
      name: photoTitle(photo),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GalleryClient photos={photos} />
    </>
  );
}
