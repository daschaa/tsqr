import type { QRCodeOptions, RenderOptions, RenderOutput, QRCodeData } from './types.js';
import { generateQRCode } from './encoder.js';
import { renderQRCode, renderCanvasWithImage } from './renderer.js';

export * from './types.js';
export { generateQRCode } from './encoder.js';
export { renderQRCode, renderCanvasWithImage } from './renderer.js';

/**
 * Generate a QR code and render it to the specified output format
 */
export function createQRCode(
  options: RenderOptions & { output: 'modules' }
): boolean[][];
export function createQRCode(
  options: RenderOptions & { output: 'svg' }
): string;
export function createQRCode(
  options: RenderOptions & { output: 'canvas' }
): HTMLCanvasElement;
export function createQRCode(
  options: RenderOptions & { output: 'dataurl' }
): string;
export function createQRCode(
  options: RenderOptions
): string;
export function createQRCode(
  options: RenderOptions
): boolean[][] | string | HTMLCanvasElement {
  const qrData = generateQRCode(
    options.text,
    options.errorCorrectionLevel,
    options.version
  );
  
  return renderQRCode(qrData, options);
}

/**
 * Generate a QR code with an image overlay
 * Note: This returns a Promise because image loading is async
 */
export async function createQRCodeWithImage(
  options: RenderOptions & { output?: 'dataurl' }
): Promise<string>;
export async function createQRCodeWithImage(
  options: RenderOptions & { output: 'canvas' }
): Promise<HTMLCanvasElement>;
export async function createQRCodeWithImage(
  options: RenderOptions
): Promise<string | HTMLCanvasElement> {
  if (!options.imageOverlay) {
    throw new Error('imageOverlay is required when using createQRCodeWithImage');
  }
  
  const qrData = generateQRCode(
    options.text,
    options.errorCorrectionLevel,
    options.version
  );
  
  const output = options.output || 'dataurl';
  return renderCanvasWithImage(qrData, { ...options, output: output as 'canvas' | 'dataurl' });
}
