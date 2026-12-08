import { cache } from "react";
import prisma from "@/lib/prisma";
import photoData from "@/data/photos.json";
import type { PhotoMetadata } from "@/lib/photo-types";
import { formatPhotoImagePath } from "@/lib/site";

/**
 * Server-side photo data access.
 *
 * Mirrors the behaviour of GET /api/photos (database first, bundled
 * photos.json as fallback) so server-rendered pages, metadata, and the
 * sitemap all draw from the same source as the client previously fetched.
 * If the database is unreachable, the fallback keeps pages renderable
 * instead of failing the whole route.
 */

type PhotoRecord = {
  id: string;
  src: string;
  title: string | null;
  alt: string | null;
  width: number;
  height: number;
  year: string | null;
  location: string | null;
  camera: string | null;
  description: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
};

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function normalizePhoto(photo: PhotoRecord): PhotoMetadata {
  return {
    id: photo.id,
    src: formatPhotoImagePath(photo.src),
    title: (photo.title ?? "").trim() || "Untitled photograph",
    alt: (photo.alt ?? "").trim(),
    width: photo.width,
    height: photo.height,
    year: photo.year ?? undefined,
    location: photo.location ?? undefined,
    camera: photo.camera ?? undefined,
    description: photo.description ?? undefined,
    createdAt: toIsoString(photo.createdAt),
    updatedAt: toIsoString(photo.updatedAt),
  };
}

function fallbackPhotos(): PhotoMetadata[] {
  return photoData.photos.map((photo) =>
    normalizePhoto({
      ...photo,
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    }),
  );
}

export const getAllPhotos = cache(async (): Promise<PhotoMetadata[]> => {
  try {
    const dbPhotos = await prisma.photo.findMany({
      orderBy: { createdAt: "desc" },
    });
    if (dbPhotos.length > 0) {
      return dbPhotos.map(normalizePhoto);
    }
  } catch (error) {
    console.error("Server photo fetch failed, using fallback data:", error);
  }
  return fallbackPhotos();
});

export const getPhotoById = cache(
  async (id: string): Promise<PhotoMetadata | null> => {
    try {
      const photo = await prisma.photo.findUnique({ where: { id } });
      if (photo) {
        return normalizePhoto(photo);
      }
    } catch (error) {
      console.error("Server photo lookup failed, using fallback data:", error);
    }
    return fallbackPhotos().find((photo) => photo.id === id) ?? null;
  },
);

/** Photo routes are /gallery/<slug>-<id>; the trailing segment is the ID. */
export function photoIdFromSlug(slug: string): string {
  const parts = slug.split("-");
  return parts[parts.length - 1] ?? slug;
}

export const getPhotoBySlug = cache(
  async (slug: string): Promise<PhotoMetadata | null> =>
    getPhotoById(photoIdFromSlug(slug)),
);
