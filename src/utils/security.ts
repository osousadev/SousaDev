export function stripControlChars(input: string, allowNewlines: boolean = false): string {
  let cleaned = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '');

  if (!allowNewlines) {
    cleaned = cleaned.replace(/[\r\n]+/g, ' ');
  }
  return cleaned;
}

export function sanitizeExternalUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = stripControlChars(rawUrl).trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
