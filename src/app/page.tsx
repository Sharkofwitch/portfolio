import type { Metadata } from "next";
import { getAllPhotos } from "@/lib/photos-server";
import {
  AUTHOR_NAME,
  buildPhotoAlt,
  photoImageUrl,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

const homeDescription =
  "Photographs paired with poems by Jakob Szarkowicz — modern nostalgia through iPhone captures, analog film, and the Leica T.";

export async function generateMetadata(): Promise<Metadata> {
  const photos = await getAllPhotos();
  const firstPhoto = photos[0];

  return {
    title: { absolute: SITE_NAME },
    description: homeDescription,
    alternates: { canonical: "/" },
    openGraph: {
      title: SITE_NAME,
      description: homeDescription,
      url: "/",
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
      title: SITE_NAME,
      description: homeDescription,
      ...(firstPhoto ? { images: [photoImageUrl(firstPhoto)] } : {}),
    },
  };
}

export default async function HomePage() {
  const photos = await getAllPhotos();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description: homeDescription,
        author: { "@id": `${SITE_URL}/#jakob-szarkowicz` },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#jakob-szarkowicz`,
        name: AUTHOR_NAME,
        url: SITE_URL,
        jobTitle: "Photographer",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient photos={photos} />
    </>
  );
}
