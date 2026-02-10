import type { QRCodeData, RenderOptions, RenderOutput } from './types.js';

export function renderQRCode(
  qrData: QRCodeData,
  options: Omit<RenderOptions, 'text'> & { output?: RenderOutput }
): string | boolean[][] | HTMLCanvasElement {
  const { output = 'dataurl' } = options;
  const { modules } = qrData;
  const size = options.size || 256;
  const margin = options.margin ?? 4;
  const colorDark = options.colorDark || '#000000';
  const colorLight = options.colorLight || '#FFFFFF';
  
  if (output === 'modules') {
    return modules;
  }
  
  if (output === 'svg') {
    return renderSVG(modules, size, margin, colorDark, colorLight);
  }
  
  if (output === 'canvas') {
    return renderCanvas(modules, size, margin, colorDark, colorLight, options.imageOverlay);
  }
  
  // Default to data URL
  const canvas = renderCanvas(modules, size, margin, colorDark, colorLight, options.imageOverlay);
  return canvas.toDataURL('image/png');
}

function renderSVG(
  modules: boolean[][],
  size: number,
  margin: number,
  colorDark: string,
  colorLight: string
): string {
  const moduleCount = modules.length;
  const moduleSize = size / (moduleCount + margin * 2);
  const totalSize = size;
  
  let svg = `<?xml version="1.0" encoding="UTF-8"?>`;
  svg += `<svg xmlns="http://www.w3.org/2000/svg" width="${totalSize}" height="${totalSize}" viewBox="0 0 ${totalSize} ${totalSize}">`;
  svg += `<rect width="100%" height="100%" fill="${colorLight}"/>`;
  
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (modules[row][col]) {
        const x = (col + margin) * moduleSize;
        const y = (row + margin) * moduleSize;
        svg += `<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}" fill="${colorDark}"/>`;
      }
    }
  }
  
  svg += `</svg>`;
  return svg;
}

export function renderCanvas(
  modules: boolean[][],
  size: number,
  margin: number,
  colorDark: string,
  colorLight: string,
  imageOverlay?: RenderOptions['imageOverlay']
): HTMLCanvasElement {
  const moduleCount = modules.length;
  const moduleSize = size / (moduleCount + margin * 2);
  const totalSize = size;
  
  const canvas = document.createElement('canvas');
  canvas.width = totalSize;
  canvas.height = totalSize;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }
  
  // Fill background
  ctx.fillStyle = colorLight;
  ctx.fillRect(0, 0, totalSize, totalSize);
  
  // Draw modules
  ctx.fillStyle = colorDark;
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (modules[row][col]) {
        const x = (col + margin) * moduleSize;
        const y = (row + margin) * moduleSize;
        ctx.fillRect(x, y, moduleSize, moduleSize);
      }
    }
  }
  
  return canvas;
}

export async function renderCanvasWithImage(
  qrData: QRCodeData,
  options: Omit<RenderOptions, 'text'> & { output: 'canvas' | 'dataurl' }
): Promise<HTMLCanvasElement | string> {
  const { modules } = qrData;
  const size = options.size || 256;
  const margin = options.margin ?? 4;
  const colorDark = options.colorDark || '#000000';
  const colorLight = options.colorLight || '#FFFFFF';
  const imageOverlay = options.imageOverlay;
  
  const moduleCount = modules.length;
  const moduleSize = size / (moduleCount + margin * 2);
  const totalSize = size;
  
  const canvas = document.createElement('canvas');
  canvas.width = totalSize;
  canvas.height = totalSize;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }
  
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
    await drawImageOverlay(ctx, totalSize, imageOverlay);
  }
  
  if (options.output === 'dataurl') {
    return canvas.toDataURL('image/png');
  }
  
  return canvas;
}

function isInImageArea(x: number, y: number, moduleSize: number, totalSize: number, imageOverlay: NonNullable<RenderOptions['imageOverlay']>): boolean {
  const widthPercent = imageOverlay.widthPercent ?? 0.2;
  const imgMargin = imageOverlay.margin ?? 4;
  const imgSize = totalSize * widthPercent;
  const imgX = (totalSize - imgSize) / 2;
  const imgY = (totalSize - imgSize) / 2;
  
  // Add margin to image area
  const marginPx = imgMargin;
  return x + moduleSize > imgX - marginPx && 
         x < imgX + imgSize + marginPx && 
         y + moduleSize > imgY - marginPx && 
         y < imgY + imgSize + marginPx;
}

async function drawImageOverlay(
  ctx: CanvasRenderingContext2D,
  totalSize: number,
  imageOverlay: NonNullable<RenderOptions['imageOverlay']>
): Promise<void> {
  const { image, widthPercent = 0.2, margin = 4, backgroundColor, borderRadius = 0 } = imageOverlay;
  
  const imgSize = totalSize * widthPercent;
  const imgX = (totalSize - imgSize) / 2;
  const imgY = (totalSize - imgSize) / 2;
  
  // Draw background for image area if specified
  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    if (borderRadius > 0) {
      ctx.beginPath();
      ctx.roundRect(imgX - margin, imgY - margin, imgSize + margin * 2, imgSize + margin * 2, borderRadius);
      ctx.fill();
    } else {
      ctx.fillRect(imgX - margin, imgY - margin, imgSize + margin * 2, imgSize + margin * 2);
    }
  }
  
  // Load and draw image
  let img: HTMLImageElement;
  if (typeof image === 'string') {
    img = await loadImage(image);
  } else {
    img = image;
  }
  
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

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
