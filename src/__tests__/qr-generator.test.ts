import { describe, it, expect } from 'vitest';
import { generateQRCode } from '../encoder.js';
import { renderQRCode } from '../renderer.js';
import type { QRCodeData } from '../types.js';

describe('QR Code Generation', () => {
  describe('generateQRCode', () => {
    it('should generate a QR code for simple text', () => {
      const result = generateQRCode('Hello World');
      
      expect(result).toBeDefined();
      expect(result.modules).toBeDefined();
      expect(Array.isArray(result.modules)).toBe(true);
      expect(result.version).toBeGreaterThanOrEqual(1);
      expect(result.errorCorrectionLevel).toBe('M');
    });

    it('should generate different versions for different text lengths', () => {
      const shortText = generateQRCode('A');
      const longText = generateQRCode('This is a much longer text that should require a larger QR code version to encode properly');
      
      expect(longText.version).toBeGreaterThan(shortText.version);
    });

    it('should support different error correction levels', () => {
      const l = generateQRCode('Test', 'L');
      const m = generateQRCode('Test', 'M');
      const q = generateQRCode('Test', 'Q');
      const h = generateQRCode('Test', 'H');
      
      expect(l.errorCorrectionLevel).toBe('L');
      expect(m.errorCorrectionLevel).toBe('M');
      expect(q.errorCorrectionLevel).toBe('Q');
      expect(h.errorCorrectionLevel).toBe('H');
    });

    it('should generate numeric mode for numbers only', () => {
      const result = generateQRCode('1234567890');
      expect(result.modules.length).toBeGreaterThan(0);
    });

    it('should generate alphanumeric mode for alphanumeric text', () => {
      const result = generateQRCode('HELLO WORLD');
      expect(result.modules.length).toBeGreaterThan(0);
    });

    it('should generate byte mode for unicode text', () => {
      const result = generateQRCode('Hello 🌍 World');
      expect(result.modules.length).toBeGreaterThan(0);
    });

    it('should respect forced version', () => {
      const result = generateQRCode('Test', 'M', 5);
      expect(result.version).toBe(5);
    });
  });

  describe('QR Code Structure', () => {
    it('should have correct module count for version', () => {
      const v1 = generateQRCode('Test', 'M', 1);
      expect(v1.moduleCount).toBe(21); // Version 1 = 21x21
      expect(v1.modules.length).toBe(21);
      expect(v1.modules[0].length).toBe(21);

      const v2 = generateQRCode('Test', 'M', 2);
      expect(v2.moduleCount).toBe(25); // Version 2 = 25x25
      expect(v2.modules.length).toBe(25);
    });

    it('should have finder patterns at corners', () => {
      const result = generateQRCode('Test', 'M', 1);
      const { modules } = result;
      
      // Top-left finder pattern (7x7)
      expect(modules[0][0]).toBe(true);
      expect(modules[0][6]).toBe(true);
      expect(modules[6][0]).toBe(true);
      expect(modules[6][6]).toBe(true);
      
      // Top-right finder pattern
      const size = modules.length;
      expect(modules[0][size - 1]).toBe(true);
      expect(modules[0][size - 7]).toBe(true);
      expect(modules[6][size - 1]).toBe(true);
      expect(modules[6][size - 7]).toBe(true);
      
      // Bottom-left finder pattern
      expect(modules[size - 1][0]).toBe(true);
      expect(modules[size - 1][6]).toBe(true);
      expect(modules[size - 7][0]).toBe(true);
      expect(modules[size - 7][6]).toBe(true);
    });

    it('should have separator patterns', () => {
      const result = generateQRCode('Test', 'M', 1);
      const { modules } = result;
      
      // Separators should be white (false)
      expect(modules[7][0]).toBe(false);
      expect(modules[0][7]).toBe(false);
    });

    it('should have timing patterns', () => {
      const result = generateQRCode('Test', 'M', 1);
      const { modules } = result;
      
      // Timing pattern at row 6 should alternate
      expect(modules[6][8]).toBe(true);
      expect(modules[6][9]).toBe(false);
      expect(modules[6][10]).toBe(true);
      
      // Timing pattern at col 6 should alternate
      expect(modules[8][6]).toBe(true);
      expect(modules[9][6]).toBe(false);
      expect(modules[10][6]).toBe(true);
    });

    it('should have dark module', () => {
      const result = generateQRCode('Test', 'M', 1);
      const { modules } = result;
      const size = modules.length;
      
      // Dark module at (4*version + 9, 8)
      expect(modules[4 * 1 + 9][8]).toBe(true);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for simple text', () => {
      const result = generateQRCode('Hello', 'M', 1);
      expect(result.modules).toMatchSnapshot();
    });

    it('should match snapshot for numeric data', () => {
      const result = generateQRCode('123456789012345', 'M', 1);
      expect(result.modules).toMatchSnapshot();
    });

    it('should match snapshot for alphanumeric data', () => {
      const result = generateQRCode('ABC123', 'M', 1);
      expect(result.modules).toMatchSnapshot();
    });

    it('should match snapshot for different error correction levels', () => {
      const l = generateQRCode('TEST', 'L', 1);
      const m = generateQRCode('TEST', 'M', 1);
      const q = generateQRCode('TEST', 'Q', 1);
      const h = generateQRCode('TEST', 'H', 1);
      
      expect({ L: l.modules, M: m.modules, Q: q.modules, H: h.modules }).toMatchSnapshot();
    });

    it('should match snapshot for different versions', () => {
      const v1 = generateQRCode('Test', 'M', 1);
      const v2 = generateQRCode('Test', 'M', 2);
      const v3 = generateQRCode('Test', 'M', 3);
      
      expect({ 
        v1: v1.modules, 
        v2: v2.modules, 
        v3: v3.modules 
      }).toMatchSnapshot();
    });
  });
});

describe('QR Code Rendering', () => {
  describe('Module Output', () => {
    it('should return modules when output is modules', () => {
      const qrData = generateQRCode('Test');
      const result = renderQRCode(qrData, { output: 'modules' });
      
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('SVG Output', () => {
    it('should generate valid SVG', () => {
      const qrData = generateQRCode('Test', 'M', 1);
      const svg = renderQRCode(qrData, { output: 'svg', size: 200 }) as string;
      
      expect(svg).toContain('<?xml version="1.0"');
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(svg).toContain('width="200"');
      expect(svg).toContain('height="200"');
    });

    it('should include correct number of rect elements', () => {
      const qrData = generateQRCode('Test', 'M', 1);
      const svg = renderQRCode(qrData, { output: 'svg' }) as string;
      
      const rectCount = (svg.match(/<rect/g) || []).length;
      // Should have at least finder patterns
      expect(rectCount).toBeGreaterThan(100);
    });

    it('should apply colors correctly', () => {
      const qrData = generateQRCode('Test', 'M', 1);
      const svg = renderQRCode(qrData, { 
        output: 'svg', 
        colorDark: '#FF0000', 
        colorLight: '#00FF00' 
      }) as string;
      
      expect(svg).toContain('fill="#FF0000"');
      expect(svg).toContain('fill="#00FF00"');
    });

    it('should match SVG snapshot', () => {
      const qrData = generateQRCode('Snapshot Test', 'M', 2);
      const svg = renderQRCode(qrData, { 
        output: 'svg', 
        size: 100,
        colorDark: '#000000',
        colorLight: '#FFFFFF'
      }) as string;
      
      expect(svg).toMatchSnapshot();
    });
  });

  describe('Canvas Output', () => {
    it('should return canvas element', () => {
      // Skip in Node environment
      if (typeof document === 'undefined') {
        return;
      }
      
      const qrData = generateQRCode('Test', 'M', 1);
      
      // Skip canvas test in environments without 2D context support
      const canvas = document.createElement('canvas');
      if (!canvas.getContext('2d')) {
        return;
      }
      
      const result = renderQRCode(qrData, { output: 'canvas', size: 200 }) as HTMLCanvasElement;
      
      expect(result).toBeInstanceOf(HTMLCanvasElement);
      expect(result.width).toBe(200);
      expect(result.height).toBe(200);
    });
  });
});
