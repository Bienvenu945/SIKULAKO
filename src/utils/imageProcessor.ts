export interface ProcessedImageResult {
  dataUrl: string;
  thumbnailUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  width: number;
  height: number;
}

const MAX_INPUT_BYTES = 20 * 1024 * 1024; // 20 MB before client-side compression
const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
  'image/heic',
  'image/heif',
];

export function isSupportedImageFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  // Explicitly block SVG uploads to prevent embedded script vectors
  if (mime === 'image/svg+xml' || /\.svgz?$/i.test(file.name)) {
    return false;
  }
  if (ACCEPTED_TYPES.includes(mime)) return true;
  if (!mime && /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name)) {
    return true;
  }
  return false;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('IMAGE_LOAD_ERROR'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('FILE_READ_ERROR'));
    reader.readAsDataURL(file);
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const base64Len = commaIdx >= 0 ? dataUrl.length - commaIdx - 1 : dataUrl.length;
  return Math.round((base64Len * 3) / 4);
}

function canvasToOptimizedDataUrl(
  canvas: HTMLCanvasElement,
  quality: number,
): {dataUrl: string; mimeType: string} {
  // Prefer WebP when supported; fall back smoothly to JPEG
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return {dataUrl: webp, mimeType: 'image/webp'};
  }
  return {dataUrl: canvas.toDataURL('image/jpeg', quality), mimeType: 'image/jpeg'};
}

export async function processUploadedImage(
  file: File,
  maxDimension = 1600,
  thumbDimension = 480,
): Promise<ProcessedImageResult> {
  if (!isSupportedImageFile(file)) {
    throw new Error('INVALID_TYPE');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  const rawUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawUrl);

  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const mainCanvas = document.createElement('canvas');
  mainCanvas.width = width;
  mainCanvas.height = height;
  const ctx = mainCanvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_ERROR');
  ctx.drawImage(img, 0, 0, width, height);

  const main = canvasToOptimizedDataUrl(mainCanvas, 0.82);

  // Thumbnail generation for snappy mobile grid loading
  const tScale = Math.min(1, thumbDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const tW = Math.max(1, Math.round(img.naturalWidth * tScale));
  const tH = Math.max(1, Math.round(img.naturalHeight * tScale));
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = tW;
  thumbCanvas.height = tH;
  const tCtx = thumbCanvas.getContext('2d');
  if (!tCtx) throw new Error('CANVAS_ERROR');
  tCtx.drawImage(img, 0, 0, tW, tH);
  const thumb = canvasToOptimizedDataUrl(thumbCanvas, 0.74);

  return {
    dataUrl: main.dataUrl,
    thumbnailUrl: thumb.dataUrl,
    mimeType: main.mimeType,
    fileSizeBytes: estimateDataUrlBytes(main.dataUrl),
    width,
    height,
  };
}

// Bespoke vector cards for clearly labeled demo memories (no unauthorized personal photos)
export function createDemoArtworkDataUrl(
  variant: 'orbit' | 'horizon' | 'monogram',
  title: string,
  subtitle: string,
): string {
  const safeTitle = title.replace(/[<>&"']/g, '');
  const safeSub = subtitle.replace(/[<>&"']/g, '');

  const ornament =
    variant === 'orbit'
      ? `
        <circle cx="480" cy="300" r="185" fill="none" stroke="#D9E0E7" stroke-opacity="0.22" stroke-width="1.2"/>
        <circle cx="480" cy="300" r="132" fill="none" stroke="#A9B5C2" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="5 9"/>
        <circle cx="480" cy="300" r="78" fill="none" stroke="#F2F5F8" stroke-opacity="0.38" stroke-width="1.2"/>
        <path d="M480 184 L490 290 L596 300 L490 310 L480 416 L470 310 L364 300 L470 290 Z" fill="url(#silver)"/>
        <circle cx="480" cy="300" r="10" fill="#071426"/>
        <circle cx="480" cy="115" r="4" fill="#F2F5F8"/>
      `
      : variant === 'horizon'
        ? `
        <path d="M80 430 Q 480 210 880 430" fill="none" stroke="#D9E0E7" stroke-opacity="0.28" stroke-width="1.5"/>
        <path d="M80 458 Q 480 265 880 458" fill="none" stroke="#A9B5C2" stroke-opacity="0.18" stroke-width="1.1"/>
        <circle cx="480" cy="240" r="64" fill="url(#silver)" fill-opacity="0.14" stroke="#D9E0E7" stroke-opacity="0.45" stroke-width="1.2"/>
        <circle cx="480" cy="240" r="18" fill="url(#silver)"/>
        <line x1="200" y1="430" x2="760" y2="430" stroke="#A9B5C2" stroke-opacity="0.22" stroke-width="1"/>
      `
        : `
        <rect x="280" y="135" width="400" height="330" rx="22" fill="none" stroke="#D9E0E7" stroke-opacity="0.24" stroke-width="1.2"/>
        <rect x="306" y="161" width="348" height="278" rx="14" fill="none" stroke="#A9B5C2" stroke-opacity="0.18" stroke-width="1"/>
        <text x="480" y="318" text-anchor="middle" font-family="Georgia, serif" font-size="112" fill="url(#silver)" letter-spacing="10">SL</text>
        <circle cx="480" cy="196" r="3" fill="#F2F5F8" fill-opacity="0.8"/>
      `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 680" width="960" height="680">
    <defs>
      <radialGradient id="bg" cx="50%" cy="40%" r="72%">
        <stop offset="0%" stop-color="#173A63"/>
        <stop offset="56%" stop-color="#102B49"/>
        <stop offset="100%" stop-color="#071426"/>
      </radialGradient>
      <linearGradient id="silver" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F2F5F8"/>
        <stop offset="55%" stop-color="#D9E0E7"/>
        <stop offset="100%" stop-color="#A9B5C2"/>
      </linearGradient>
    </defs>
    <rect width="960" height="680" fill="url(#bg)"/>
    <rect x="28" y="28" width="904" height="624" rx="20" fill="none" stroke="#A9B5C2" stroke-opacity="0.2" stroke-width="1"/>
    ${ornament}
    <text x="480" y="548" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="#F2F5F8" letter-spacing="1">${safeTitle}</text>
    <text x="480" y="586" text-anchor="middle" font-family="system-ui, sans-serif" font-size="15" fill="#A9B5C2" letter-spacing="3">${safeSub.toUpperCase()}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
