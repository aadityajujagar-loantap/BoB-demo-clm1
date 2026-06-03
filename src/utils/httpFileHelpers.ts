export function parseFilenameFromContentDisposition(cd?: string | null): string | null {
  if (!cd) return null;
  // RFC 5987 & basic fallback
  // filename*=UTF-8''... OR filename="..."
  const utf8FilenameRegex = /filename\*\s*=\s*UTF-8''([^;]+)/i;
  const asciiFilenameRegex = /filename\s*=\s*("?)([^";]+)\1/i;

  const utf8Match = cd.match(utf8FilenameRegex);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {}
    return utf8Match[1];
  }

  const asciiMatch = cd.match(asciiFilenameRegex);
  if (asciiMatch?.[2]) {
    return asciiMatch[2];
  }
  return null;
}

export type FilePayload = {
  blob: Blob;
  filename: string;
  contentType: string;
  docName?: string;
  docType?: string;
  ext?: string;
};

export function buildFilePayload(
  blob: Blob,
  headers: Headers,
  fallbackName = 'download.bin'
): FilePayload {
  const contentType = headers.get('content-type') || 'application/octet-stream';
  const cd = headers.get('content-disposition');
  const xName = headers.get('x-doc-name') || undefined;
  const xType = headers.get('x-doc-type') || undefined;
  const xExt  = headers.get('x-doc-extension') || undefined;

  let filename =
    parseFilenameFromContentDisposition(cd) ||
    (xType && xExt ? `${xType}.${xExt}` : fallbackName);

  // sanitize filename minimally
  filename = filename.replace(/[\/\\?%*:|"<>]+/g, '_');

  return { blob, filename, contentType, docName: xName, docType: xType, ext: xExt };
}
