const SAFE_URL_PROTOCOLS = /* @__PURE__ */ new Set(["http:", "https:", "mailto:", "tel:"]);

/**
 * Validates that a URL is safe for hyperlink `href` attributes:
 * allows relative paths (`/docs`, `./guide`, `../up`, `#hash`, `?q=1`, `docs/intro`)
 * and explicit `http:`, `https:`, `mailto:`, `tel:` URLs while rejecting dangerous
 * schemes (`javascript:`, `vbscript:`, `data:`, `blob:`, `file:`), embedded ASCII
 * control characters used for scheme obfuscation (`java\tscript:`), and
 * protocol-relative URLs (`//evil.example`).
 */
export const isSafeUrl = (raw: string | null | undefined): boolean => {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  // Reject ASCII control chars (0x00-0x1F, 0x7F) that browsers strip when parsing schemes.
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return false;
  }
  // Reject protocol-relative and mixed-slash URLs (`//example.com`, `\\example.com`, `/\example.com`, `\/example.com`)
  // as well as leading backslashes (`\example.com`), which browsers normalize to host-relative URLs.
  if (/^[/\\]{2}/.test(trimmed) || trimmed.startsWith("\\")) return false;
  // Relative paths starting with `/`, `./`, `../`, `#`, `?` carry no scheme.
  if (/^(?:\/(?![/\\])|\.\/|\.\.\/|#|\?)/.test(trimmed)) return true;
  // Explicit RFC 3986 scheme check.
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed);
  if (schemeMatch) {
    return SAFE_URL_PROTOCOLS.has(`${schemeMatch[1]!.toLowerCase()}:`);
  }
  // Reject any unexpected colon before the first `/`, `?`, or `#` delimiter.
  const firstDelimiter = trimmed.search(/[/?#]/);
  const head = firstDelimiter === -1 ? trimmed : trimmed.slice(0, firstDelimiter);
  if (head.includes(":")) return false;
  return true;
};
