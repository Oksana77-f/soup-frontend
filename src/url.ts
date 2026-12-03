const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/** Returns the address if a visitor may open it, otherwise null. */
export function safeHref(url: string | null): string | null {
  const parsed = parse(url);
  return parsed && SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.href : null;
}

export type ImageSource =
  | { type: 'local'; src: string }
  | { type: 'remote'; href: string; host: string };

/**
 * An image from our own server is shown on the page. An image on another server
 * becomes a link: the page itself must not send requests to third parties.
 */
export function imageSource(image: string | null): ImageSource | null {
  const parsed = parse(image, document.baseURI);
  if (!parsed || !/^https?:$/.test(parsed.protocol)) return null;
  return parsed.origin === location.origin
    ? { type: 'local', src: parsed.href }
    : { type: 'remote', href: parsed.href, host: parsed.host };
}

function parse(url: string | null, base?: string): URL | null {
  if (url === null) return null;
  try {
    return new URL(url, base);
  } catch {
    return null;
  }
}
