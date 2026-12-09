import type { Metadata } from "next";
import { getAllPhotos } from "@/lib/photos-server";
import { buildPhotoAlt, photoPath, photoTitle } from "@/lib/site";
import type { PhotoMetadata } from "@/lib/photo-types";
import AboutClient, { type AboutPhoto, type LeicaPanel } from "./AboutClient";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Jakob Szarkowicz, the photographer and poet behind szark.org — modern nostalgia in photographs and poems about light, time and memory, from iPhone captures to analog film to the Leica T.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About — Jakob Szarkowicz Photography",
    description:
      "Photographs and poems about light, time and memory. The story behind szark.org: iPhone, analog film, and the Leica T.",
    url: "/about",
  },
};

/**
 * One line from each Leica T poem, quoted verbatim on the About page's
 * horizontal gallery. Keyed by photo title; photos without an entry
 * (e.g. the hero's "Effigy at the Edge of Day") are not panels.
 */
const POEM_EXCERPTS: Record<string, string> = {
  "Between the Lights":
    "Rain gathers in the streets, turning every signal into a trembling reflection — green, red, gold.",
  "Where the Grass Glows and Time Slows":
    "Each strand of fur catches fire for a heartbeat, and his quiet gaze seems to hold the whole field in place.",
  "Standing Still While the Light Moves On":
    "The rider becomes a dark, wandering thought on the horizon, the bicycle an outline of all the roads already travelled.",
  "Captain of the Sidewalk":
    "A man in a white coat marked ‘PARTY’ drifts through the tourist tide — captain of a strange, asphalt sea.",
  "Midday Pause":
    "Droplets suspended mid-air, glinting like quiet punctuation in the midday heat.",
};

function toAboutPhoto(photo: PhotoMetadata): AboutPhoto {
  return {
    src: photo.src,
    alt: buildPhotoAlt(photo),
    title: photoTitle(photo),
    href: photoPath(photo),
  };
}

function findByTitle(
  photos: PhotoMetadata[],
  title: string,
): PhotoMetadata | undefined {
  return photos.find((photo) => photoTitle(photo) === title);
}

/** Lens part of a camera string like "Leica T (Typ 701) + Yashica ML 50mm f/1.7". */
function lensOf(photo: PhotoMetadata): string {
  const camera = photo.camera ?? "";
  const parts = camera.split("+").map((part) => part.trim());
  return parts.length > 1 ? parts.slice(1).join(" + ") : camera;
}

/**
 * About page: server component that gathers the photo data and hands it
 * to the scroll-driven client scenes. All copy is rendered on the
 * server; the client only animates it (see AboutClient).
 */
export default async function AboutPage() {
  const photos = await getAllPhotos();

  const heroPhoto =
    findByTitle(photos, "Effigy at the Edge of Day") ?? photos[0];
  const campusPhoto = findByTitle(photos, "Campus Light");
  const betweenPhoto = findByTitle(photos, "Between the Lights");
  const focusPhoto = findByTitle(photos, "Where the Light Falls Soft");

  const leicaPanels: LeicaPanel[] = photos
    .filter(
      (photo) =>
        (photo.camera ?? "").includes("Leica T") &&
        POEM_EXCERPTS[photoTitle(photo)],
    )
    .map((photo) => ({
      ...toAboutPhoto(photo),
      lens: lensOf(photo),
      excerpt: POEM_EXCERPTS[photoTitle(photo)],
      location: photo.location ?? "",
      year: photo.year ?? "",
    }));

  // Full years since photography began in October 2024 (2 in Dec 2026).
  const startedAt = new Date(2024, 9, 1).getTime();
  const years = Math.max(
    1,
    Math.floor((Date.now() - startedAt) / (365.25 * 24 * 60 * 60 * 1000)),
  );

  return (
    <AboutClient
      hero={heroPhoto ? toAboutPhoto(heroPhoto) : null}
      campus={campusPhoto ? toAboutPhoto(campusPhoto) : null}
      between={betweenPhoto ? toAboutPhoto(betweenPhoto) : null}
      focus={focusPhoto ? toAboutPhoto(focusPhoto) : null}
      leicaPanels={leicaPanels}
      photoCount={photos.length}
      years={years}
    />
  );
}
