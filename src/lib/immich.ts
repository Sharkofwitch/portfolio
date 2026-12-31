/**
 * Read-only Immich photo access through the site's narrow photo proxy.
 *
 * The proxy only forwards album/asset reads and thumbnail/preview responses.
 * Originals are never requested here: the site always asks for Immich's
 * generated `preview` rendition and returns it with the same public cache
 * headers as the existing image route.
 */

/**
 * Maps website filenames (the public `/api/photos/<filename>` names stored in
 * the database) to their asset filename in the "Portfolio Website" album.
 *
 * Most live photos keep the same filename in Immich. Two were renamed when
 * imported, and four high-resolution film scans are stored in the album under
 * generic scan names; all assignments were verified against the live photos
 * (SHA-1 for identical files, aspect ratio/metadata and visual comparison for
 * the high-resolution originals).
 */
const PHOTO_TO_ALBUM_ASSET: Record<string, string> = {
  "1790414929855-between-the-lights.jpeg":
    "1790414929855-between-the-lights.jpeg",
  "1774214904586-standing-still-while-the-light-moves-on.jpeg":
    "1774214904586-standing-still-while-the-light-moves-on.jpeg",
  "1774215868416-where-the-grass-glows-and-time-slows.jpeg":
    "1774215868416-where-the-grass-glows-and-time-slows.jpeg",
  "1774215209622-effigy-at-the-edge-of-day.jpeg":
    "1774215209622-effigy-at-the-edge-of-day.jpeg",
  "1756312446076-captain-of-the-sidewalk.jpg":
    "1756312446076-captain-of-the-sidewalk.jpg",
  "1756312329608-midday-pause.jpeg": "1756312329608-midday-pause.jpeg",
  "1756312222987-campus-light.jpeg": "image_16.jpg",
  "1756311968632-playground-poise.jpeg": "image_9.jpg",
  "1756309563964--analog-carnival.jpeg": "image_20.jpg",
  "1756309373753-schoolyard-memories.jpeg": "image_13.jpg",
  "1756311081216-where-the-light-falls-soft.jpg": "Foto_2025-07-26_222212.jpg",
  "1756311581288-outlook.jpg": "Foto_2025-07-26_221819.jpg",
  "profile.jpg": "profile.jpg",
};

const IMMICH_ALBUM_NAME =
  process.env.IMMICH_ALBUM_NAME?.trim() || "Portfolio Website";
const ALBUM_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_PREVIEW_BYTES = 10 * 1024 * 1024;

type ImmichConfig = {
  proxyUrl: string;
  apiKey: string;
  accessClientId?: string;
  accessClientSecret?: string;
};

type AlbumSummary = {
  id: string;
  albumName?: string;
};

type AlbumAsset = {
  id: string;
  originalFileName?: string;
};

type AlbumCache = {
  expiresAt: number;
  assetsByFilename: Map<string, string>;
};

let albumCache: AlbumCache | null = null;
let albumCacheRequest: Promise<Map<string, string>> | null = null;

export function isImmichPhotoSource(): boolean {
  return process.env.PHOTO_SOURCE?.trim().toLowerCase() !== "nextcloud";
}

export function isNextcloudFallbackEnabled(): boolean {
  return (
    process.env.NEXTCLOUD_FALLBACK_ENABLED?.trim().toLowerCase() !== "false"
  );
}

function getImmichConfig(): ImmichConfig | null {
  const proxyUrl = process.env.IMMICH_PROXY_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.IMMICH_API_KEY?.trim();
  if (!proxyUrl || !apiKey) {
    return null;
  }

  // The photo proxy reuses the same Cloudflare Access service token as the
  // Nextcloud fallback (shared CF_ACCESS_CLIENT_ID / CF_ACCESS_CLIENT_SECRET).
  const accessClientId = process.env.CF_ACCESS_CLIENT_ID?.trim();
  const accessClientSecret = process.env.CF_ACCESS_CLIENT_SECRET?.trim();

  if (
    (accessClientId && !accessClientSecret) ||
    (!accessClientId && accessClientSecret)
  ) {
    console.error(
      "[Immich] Incomplete Access service token configuration; skipping Immich.",
    );
    return null;
  }

  // In production-like environments the proxy must be HTTPS. Allow plain
  // HTTP only for local development proxies.
  const isLocalHttp =
    process.env.NODE_ENV === "development" &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(proxyUrl);
  if (!/^https:\/\//.test(proxyUrl) && !isLocalHttp) {
    console.error("[Immich] Photo proxy URL must use HTTPS.");
    return null;
  }

  return { proxyUrl, apiKey, accessClientId, accessClientSecret };
}

function buildHeaders(
  config: ImmichConfig,
  extra: Record<string, string> = {},
): Record<string, string> {
  const headers: Record<string, string> = {
    ...extra,
    "x-api-key": config.apiKey,
  };
  if (config.accessClientId && config.accessClientSecret) {
    headers["CF-Access-Client-Id"] = config.accessClientId;
    headers["CF-Access-Client-Secret"] = config.accessClientSecret;
  }
  return headers;
}

async function requestJson<T>(
  config: ImmichConfig,
  path: string,
  init: { method: "GET" | "POST"; body?: unknown },
): Promise<T | null> {
  const response = await fetch(`${config.proxyUrl}${path}`, {
    method: init.method,
    headers: buildHeaders(
      config,
      init.body === undefined
        ? { Accept: "application/json" }
        : { Accept: "application/json", "Content-Type": "application/json" },
    ),
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    console.error(`[Immich] Proxy request failed with HTTP ${response.status}`);
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    console.error("[Immich] Proxy returned a non-JSON response");
    return null;
  }

  return (await response.json()) as T;
}

async function loadAlbumAssetMap(
  config: ImmichConfig,
): Promise<Map<string, string>> {
  const albums = await requestJson<AlbumSummary[]>(config, "/api/albums", {
    method: "GET",
  });
  if (!Array.isArray(albums)) {
    throw new Error("Immich album list unavailable");
  }

  const album = albums.find((item) => item.albumName === IMMICH_ALBUM_NAME);
  if (!album?.id) {
    throw new Error("Immich photo album not found");
  }

  const assets = new Map<string, string>();
  const maxPages = 10;
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await requestJson<{
      assets?: { items?: AlbumAsset[]; total?: number };
    }>(config, "/api/search/metadata", {
      method: "POST",
      body: {
        albumIds: [album.id],
        size: 100,
        page,
        withExif: false,
      },
    });
    if (!result) {
      throw new Error("Immich album assets unavailable");
    }

    const items = result.assets?.items ?? [];
    for (const item of items) {
      if (item.id && item.originalFileName) {
        assets.set(item.originalFileName, item.id);
      }
    }

    const total = result.assets?.total ?? items.length;
    if (items.length === 0 || assets.size >= total) {
      break;
    }
  }

  return assets;
}

async function getAlbumAssetMap(
  config: ImmichConfig,
): Promise<Map<string, string>> {
  if (albumCache && albumCache.expiresAt > Date.now()) {
    return albumCache.assetsByFilename;
  }

  if (!albumCacheRequest) {
    albumCacheRequest = loadAlbumAssetMap(config)
      .then((assets) => {
        albumCache = {
          expiresAt: Date.now() + ALBUM_CACHE_TTL_MS,
          assetsByFilename: assets,
        };
        return assets;
      })
      .finally(() => {
        albumCacheRequest = null;
      });
  }

  return albumCacheRequest;
}

export type ImmichPreview = {
  buffer: Buffer;
  contentType: string;
};

/**
 * Fetch the web-sized Immich preview for a public website filename.
 * Returns null when the photo is unmapped, Immich is unavailable, or the
 * response is not a valid image so the caller can use its fallback.
 */
export async function fetchImmichPreview(
  filename: string,
): Promise<ImmichPreview | null> {
  const albumAssetName = PHOTO_TO_ALBUM_ASSET[filename];
  if (!albumAssetName) {
    return null;
  }

  const config = getImmichConfig();
  if (!config) {
    return null;
  }

  try {
    const assets = await getAlbumAssetMap(config);
    const assetId = assets.get(albumAssetName);
    if (!assetId) {
      console.error(
        `[Immich] Mapped album asset not found for website file: ${filename}`,
      );
      return null;
    }

    const response = await fetch(
      `${config.proxyUrl}/api/assets/${encodeURIComponent(assetId)}/thumbnail?size=preview`,
      {
        method: "GET",
        headers: buildHeaders(config, { Accept: "image/*" }),
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      },
    );

    if (!response.ok) {
      console.error(
        `[Immich] Preview unavailable for ${filename} (HTTP ${response.status})`,
      );
      return null;
    }

    const contentType = (response.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (!contentType.startsWith("image/")) {
      console.error(
        `[Immich] Preview for ${filename} was not an image response`,
      );
      return null;
    }

    const declaredLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_PREVIEW_BYTES) {
      console.error(`[Immich] Preview for ${filename} exceeds size limit`);
      return null;
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length === 0 || buffer.length > MAX_PREVIEW_BYTES) {
      console.error(`[Immich] Preview for ${filename} has invalid size`);
      return null;
    }

    return { buffer, contentType };
  } catch (error) {
    console.error(
      `[Immich] Preview fetch failed for ${filename}: ${
        error instanceof Error ? error.name : "unknown error"
      }`,
    );
    return null;
  }
}
