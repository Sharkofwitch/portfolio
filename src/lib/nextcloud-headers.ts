/**
 * Build the headers used by every Nextcloud WebDAV request.
 *
 * When Nextcloud is protected by Cloudflare Access, server-to-server requests
 * must authenticate with an Access service token. The token is optional so
 * local development and non-Access deployments keep working unchanged.
 */
export function getNextcloudHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "*/*",
  };

  const clientId = process.env.CF_ACCESS_CLIENT_ID?.trim();
  const clientSecret = process.env.CF_ACCESS_CLIENT_SECRET?.trim();

  if (clientId && clientSecret) {
    headers["CF-Access-Client-Id"] = clientId;
    headers["CF-Access-Client-Secret"] = clientSecret;
  }

  return headers;
}
