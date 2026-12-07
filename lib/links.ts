// Links to other sites (live demos, profiles) are shown only when they are complete https addresses,
// so an empty, mistyped or unsafe entry in the content files never becomes a broken link.
export function httpsUrl(value?: string): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' && url.hostname.includes('.') ? trimmed : null;
  } catch {
    return null;
  }
}
