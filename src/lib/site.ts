import type { PhotoMetadata } from "@/lib/photo-types";

export const SITE_URL = "https://www.szark.org";
export const SITE_NAME = "Jakob Szarkowicz — Photography & Poems";
export const AUTHOR_NAME = "Jakob Szarkowicz";

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Server-safe version of the image-path formatting used by the client. */
export function formatPhotoImagePath(src: string): string {
  if (!src) {
    return "/placeholder-image.svg";
  }
  if (src.startsWith("http") || src.startsWith("data:")) {
    return src;
  }
  const filename = src.split("/").pop();
  if (filename && /^\d{13}-/.test(filename)) {
    return `/api/photos/${filename}`;
  }
  if (src.startsWith("/api/photos/")) {
    return src;
  }
  if (src.startsWith("/photos/")) {
    return src.replace("/photos/", "/api/photos/");
  }
  if (!src.startsWith("/")) {
    return `/api/photos/${src}`;
  }
  return `/api/photos/${src.split("/").pop()}`;
}

export function photoImageUrl(photo: PhotoMetadata): string {
  return absoluteUrl(formatPhotoImagePath(photo.src));
}

export function photoTitle(photo: PhotoMetadata): string {
  return (photo.title ?? "").trim() || "Untitled photograph";
}

/**
 * Canonical slug for a photo page. Titles are trimmed and slugified so a
 * stored title with a leading space (e.g. " Analog Carnival") no longer
 * produces a leading-hyphen URL. The trailing photo ID keeps old URLs
 * resolvable; the photo page redirects non-canonical slugs to this one.
 */
export function photoSlug(photo: PhotoMetadata): string {
  const slug = photoTitle(photo)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "photo"}-${photo.id}`;
}

export function photoPath(photo: PhotoMetadata): string {
  return `/gallery/${photoSlug(photo)}`;
}

export function photoUrl(photo: PhotoMetadata): string {
  return absoluteUrl(photoPath(photo));
}

function cleanText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

/** Meta description: poem opening plus place/year context, ~160 chars. */
export function buildPhotoDescription(photo: PhotoMetadata): string {
  const poem = cleanText(photo.description ?? "");
  const contextParts = [photo.location?.trim(), photo.year?.trim()].filter(
    Boolean,
  );
  const context = contextParts.length
    ? ` Photograph and poem by ${AUTHOR_NAME}, ${contextParts.join(", ")}.`
    : ` Photograph and poem by ${AUTHOR_NAME}.`;
  if (!poem) {
    return truncate(
      `${photoTitle(photo)}.${context}`,
      160,
    );
  }
  const firstSentence = poem.split(/(?<=[.!?])\s+/)[0] ?? poem;
  const opening = truncate(firstSentence, 160 - context.length);
  return truncate(`${opening}${context}`, 160);
}

/**
 * Meaningful alt text. Stored alt values that merely repeat the title are
 * replaced with a description derived from the poem opening and context.
 */
export function buildPhotoAlt(photo: PhotoMetadata): string {
  const title = photoTitle(photo);
  const storedAlt = cleanText(photo.alt ?? "");
  if (storedAlt && storedAlt.toLowerCase() !== title.toLowerCase()) {
    return storedAlt;
  }
  const poem = cleanText(photo.description ?? "");
  const contextParts = [photo.location?.trim(), photo.year?.trim()].filter(
    Boolean,
  );
  const context = contextParts.length ? ` (${contextParts.join(", ")})` : "";
  if (poem) {
    return truncate(`${title}${context}: ${poem}`, 180);
  }
  return `${title}${context}, photograph by ${AUTHOR_NAME}`;
}
