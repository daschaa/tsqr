import type { QRCodeData, RenderOptions } from '../types.js';
import { createCanvas, loadImage } from 'canvas';
import jsqr from 'jsqr';

export interface NodeRenderOptions {
  size?: number;
  margin?: number;
  colorDark?: string;
  colorLight?: string;
  imageOverlay?: {
    image: string;
    widthPercent?: number;
    margin?: number;
    hideModules?: boolean;
    backgroundColor?: string;
    borderRadius?: number;
  };
}

/**
 * Render QR code to canvas using Node.js canvas library (for testing)
 */
export async function renderToCanvasNode(
  qrData: QRCodeData,
  options: NodeRenderOptions = {}
): Promise<Buffer> {
  const { modules } = qrData;
  const size = options.size || 256;
  const margin = options.margin ?? 4;
  const colorDark = options.colorDark || '#000000';
  const colorLight = options.colorLight || '#FFFFFF';
  const imageOverlay = options.imageOverlay;

  const moduleCount = modules.length;
  const moduleSize = size / (moduleCount + margin * 2);
  const totalSize = size;

  const canvas = createCanvas(totalSize, totalSize);
  const ctx = canvas.getContext('2d');

  // Fill background
  ctx.fillStyle = colorLight;
  ctx.fillRect(0, 0, totalSize, totalSize);

  // Draw modules (with optional holes for image)
  ctx.fillStyle = colorDark;
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (modules[row][col]) {
        const x = (col + margin) * moduleSize;
        const y = (row + margin) * moduleSize;

        // Check if this module should be hidden (behind image)
        if (imageOverlay?.hideModules && isInImageArea(x, y, moduleSize, totalSize, imageOverlay)) {
          continue;
        }

        ctx.fillRect(x, y, moduleSize, moduleSize);
      }
    }
  }

  // Draw image overlay if provided
  if (imageOverlay) {
    await drawImageOverlayNode(ctx, totalSize, imageOverlay);
  }

  return canvas.toBuffer('image/png');
}

function isInImageArea(
  x: number,
  y: number,
  moduleSize: number,
  totalSize: number,
  imageOverlay: NonNullable<NodeRenderOptions['imageOverlay']>
): boolean {
  const widthPercent = imageOverlay.widthPercent ?? 0.2;
  const imgMargin = imageOverlay.margin ?? 4;
  const imgSize = totalSize * widthPercent;
  const imgX = (totalSize - imgSize) / 2;
  const imgY = (totalSize - imgSize) / 2;

  const marginPx = imgMargin;
  return (
    x + moduleSize > imgX - marginPx &&
    x < imgX + imgSize + marginPx &&
    y + moduleSize > imgY - marginPx &&
    y < imgY + imgSize + marginPx
  );
}

async function drawImageOverlayNode(
  ctx: any,
  totalSize: number,
  imageOverlay: NonNullable<NodeRenderOptions['imageOverlay']>
): Promise<void> {
  const {
    image,
    widthPercent = 0.2,
    margin = 4,
    backgroundColor,
    borderRadius = 0,
  } = imageOverlay;

  const imgSize = totalSize * widthPercent;
  const imgX = (totalSize - imgSize) / 2;
  const imgY = (totalSize - imgSize) / 2;

  // Draw background for image area if specified
  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    if (borderRadius > 0) {
      ctx.beginPath();
      ctx.roundRect(
        imgX - margin,
        imgY - margin,
        imgSize + margin * 2,
        imgSize + margin * 2,
        borderRadius
      );
      ctx.fill();
    } else {
      ctx.fillRect(imgX - margin, imgY - margin, imgSize + margin * 2, imgSize + margin * 2);
    }
  }

  // Load and draw image
  const img = await loadImage(image);

  if (borderRadius > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgSize, imgSize, borderRadius);
    ctx.clip();
  }

  ctx.drawImage(img, imgX, imgY, imgSize, imgSize);

  if (borderRadius > 0) {
    ctx.restore();
  }
}

/**
 * Decode QR code from PNG buffer
 */
export function decodeQRFromBuffer(buffer: Buffer): string | null {
  const { createCanvas, loadImage } = require('canvas');
  const jsqr = require('jsqr');
  
  return loadImage(buffer).then((img: any) => {
    const canvas = createCanvas(img.width, img.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsqr(imageData.data, imageData.width, imageData.height);
    return code?.data || null;
  });
}
