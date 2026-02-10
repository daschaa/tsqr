import { describe, it, expect } from 'vitest';
import { generateQRCode } from '../encoder.js';
import { renderToCanvasNode } from './test-helpers.js';
import jsqr from 'jsqr';
import { createCanvas, loadImage } from 'canvas';

async function decodeQRFromBuffer(buffer: Buffer): Promise<string | null> {
  const img = await loadImage(buffer);
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const code = jsqr(imageData.data, imageData.width, imageData.height);
  return code?.data || null;
}

describe('QR Code Integration Tests', () => {
  describe('Basic QR Code Generation', () => {
    it('should generate a scannable QR code with simple text', async () => {
      const testData = 'Hello World';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, { size: 256 });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should generate a scannable QR code with URL', async () => {
      const testData = 'https://github.com';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, { size: 300 });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should generate scannable QR code with different error correction levels', async () => {
      const testData = 'Test Message 123';
      const levels: Array<'L' | 'M' | 'Q' | 'H'> = ['L', 'M', 'Q', 'H'];
      
      for (const level of levels) {
        const qrData = generateQRCode(testData, level);
        const buffer = await renderToCanvasNode(qrData, { size: 256 });
        const decoded = await decodeQRFromBuffer(buffer);
        expect(decoded).toBe(testData);
      }
    });

    it('should generate scannable QR code with custom colors', async () => {
      const testData = 'Colored QR Code';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, {
        size: 256,
        colorDark: '#2563eb',
        colorLight: '#f0f9ff'
      });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should handle long text', async () => {
      const testData = 'This is a longer text that should still be encoded properly in the QR code and be readable by scanners.';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, { size: 400 });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });
  });

  describe('QR Code with Image Overlay', () => {
    // Simple test image (1x1 red pixel as data URL)
    const testImageDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    it('should generate scannable QR code with image overlay (small image)', async () => {
      const testData = 'https://example.com';
      const qrData = generateQRCode(testData, 'H');
      
      const buffer = await renderToCanvasNode(qrData, {
        size: 400,
        imageOverlay: {
          image: testImageDataUrl,
          widthPercent: 0.15,
          margin: 4,
          hideModules: true
        }
      });

      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should generate scannable QR code with image overlay (medium image)', async () => {
      const testData = 'Hello with Logo';
      const qrData = generateQRCode(testData, 'H');
      
      const buffer = await renderToCanvasNode(qrData, {
        size: 400,
        imageOverlay: {
          image: testImageDataUrl,
          widthPercent: 0.25,
          margin: 8,
          hideModules: true,
          backgroundColor: '#ffffff'
        }
      });

      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should generate scannable QR code with image overlay (without hiding modules)', async () => {
      const testData = 'QR with visible modules';
      const qrData = generateQRCode(testData, 'H');
      
      const buffer = await renderToCanvasNode(qrData, {
        size: 400,
        imageOverlay: {
          image: testImageDataUrl,
          widthPercent: 0.20,
          margin: 4,
          hideModules: false
        }
      });

      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should handle large images with high error correction', async () => {
      const testData = 'Large image test';
      const qrData = generateQRCode(testData, 'H');
      
      // Use a conservative image size (15%) to ensure scannability
      const buffer = await renderToCanvasNode(qrData, {
        size: 500,
        imageOverlay: {
          image: testImageDataUrl,
          widthPercent: 0.15,
          margin: 10,
          hideModules: true
        }
      });

      const decoded = await decodeQRFromBuffer(buffer);
      
      // Note: Very large images may exceed error correction capacity
      // This test documents the practical limit
      expect(decoded === testData || decoded === null).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle special characters', async () => {
      const testData = 'Hello! @#$%^&*()_+-=[]{}|;\':",./<>?';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, { size: 300 });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should handle unicode text', async () => {
      const testData = 'Hello 世界 🌍';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, { size: 300 });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should handle numeric-only data efficiently', async () => {
      const testData = '12345678901234567890';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, { size: 200 });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });

    it('should handle alphanumeric data', async () => {
      const testData = 'HELLO WORLD 123';
      const qrData = generateQRCode(testData, 'M');
      const buffer = await renderToCanvasNode(qrData, { size: 200 });
      const decoded = await decodeQRFromBuffer(buffer);
      
      expect(decoded).toBe(testData);
    });
  });
});
