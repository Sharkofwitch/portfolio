import type { MetadataRoute } from "next";
import { getAllPhotos } from "@/lib/photos-server";
import { photoUrl, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const photos = await getAllPhotos();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/gallery`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/legal`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const photoRoutes: MetadataRoute.Sitemap = photos.map((photo) => ({
    url: photoUrl(photo),
    lastModified: photo.updatedAt,
    changeFrequency: "yearly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...photoRoutes];
}
