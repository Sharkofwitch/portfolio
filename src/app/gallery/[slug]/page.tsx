import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import PhotoPageErrorBoundary from "@/components/PhotoPageErrorBoundary";
import { getAllPhotos, getPhotoBySlug } from "@/lib/photos-server";
import {
  AUTHOR_NAME,
  buildPhotoAlt,
  buildPhotoDescription,
  photoImageUrl,
  photoPath,
  photoSlug,
  photoTitle,
  photoUrl,
  SITE_URL,
} from "@/lib/site";
import PhotoDetailClient from "./PhotoDetailClient";

export const dynamic = "force-dynamic";

interface PhotoPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PhotoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const photo = await getPhotoBySlug(slug);

  if (!photo) {
    return {
      title: "Photo not found",
      robots: { index: false, follow: false },
    };
  }

  const title = photoTitle(photo);
  const description = buildPhotoDescription(photo);
  const canonical = photoPath(photo);
  const imageUrl = photoImageUrl(photo);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: `${title} — ${AUTHOR_NAME}`,
      description,
      url: canonical,
      // Stored width/height are uniform defaults and do not match the
      // real files, so no width/height are declared for the OG image.
      images: [{ url: imageUrl, alt: buildPhotoAlt(photo) }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${AUTHOR_NAME}`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PhotoPage({ params }: PhotoPageProps) {
  const { slug } = await params;
  const photo = await getPhotoBySlug(slug);

  if (!photo) {
    notFound();
  }

  // Canonicalise legacy slugs (e.g. the old "-analog-carnival" URL from a
  // title with a leading space) to the corrected slug for the same photo.
  if (slug !== photoSlug(photo)) {
    permanentRedirect(photoPath(photo));
  }

  // Adjacent photographs in the canonical list order (newest first)
  // for the Previous / Next navigation at the foot of the page.
  const allPhotos = await getAllPhotos();
  const index = allPhotos.findIndex((p) => p.id === photo.id);
  const toNav = (p: (typeof allPhotos)[number] | undefined) =>
    p ? { href: photoPath(p), title: photoTitle(p) } : null;
  const previousPhoto = index > 0 ? toNav(allPhotos[index - 1]) : null;
  const nextPhoto =
    index >= 0 && index < allPhotos.length - 1
      ? toNav(allPhotos[index + 1])
      : null;

  const title = photoTitle(photo);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Photograph",
    name: title,
    description: buildPhotoDescription(photo),
    contentUrl: photoImageUrl(photo),
    url: photoUrl(photo),
    ...(photo.year ? { dateCreated: photo.year } : {}),
    ...(photo.location
      ? {
          locationCreated: {
            "@type": "Place",
            name: photo.location,
          },
        }
      : {}),
    creator: {
      "@type": "Person",
      name: AUTHOR_NAME,
      url: SITE_URL,
    },
  };

  return (
    <PhotoPageErrorBoundary>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PhotoDetailClient
        photo={photo}
        previousPhoto={previousPhoto}
        nextPhoto={nextPhoto}
      />
    </PhotoPageErrorBoundary>
  );
}
