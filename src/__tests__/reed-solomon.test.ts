import { describe, it, expect } from 'vitest';
import { reedSolomonEncode } from '../reed-solomon.js';

describe('Reed-Solomon Error Correction', () => {
  it('should encode data without error', () => {
    const data = [0x10, 0x20, 0x30, 0x40];
    const ecCodewords = 10;
    
    const result = reedSolomonEncode(data, ecCodewords);
    
    expect(result).toBeDefined();
    expect(result.length).toBe(ecCodewords);
  });

  it('should generate consistent results for same input', () => {
    const data = [0x01, 0x02, 0x03, 0x04, 0x05];
    const ecCodewords = 7;
    
    const result1 = reedSolomonEncode(data, ecCodewords);
    const result2 = reedSolomonEncode(data, ecCodewords);
    
    expect(result1).toEqual(result2);
  });

  it('should generate different results for different data', () => {
    const data1 = [0x01, 0x02, 0x03];
    const data2 = [0x01, 0x02, 0x04];
    const ecCodewords = 5;
    
    const result1 = reedSolomonEncode(data1, ecCodewords);
    const result2 = reedSolomonEncode(data2, ecCodewords);
    
    expect(result1).not.toEqual(result2);
  });

  it('should handle empty data', () => {
    const data: number[] = [];
    const ecCodewords = 10;
    
    const result = reedSolomonEncode(data, ecCodewords);
    
    expect(result.length).toBe(ecCodewords);
  });

  it('should generate different length EC for different sizes', () => {
    const data = [0x01, 0x02, 0x03];
    
    const result5 = reedSolomonEncode(data, 5);
    const result10 = reedSolomonEncode(data, 10);
    const result15 = reedSolomonEncode(data, 15);
    
    expect(result5.length).toBe(5);
    expect(result10.length).toBe(10);
    expect(result15.length).toBe(15);
  });

  it('should match snapshot for known data', () => {
    const data = [0x40, 0xD1, 0x11, 0x21, 0x11, 0x11, 0xE1, 0x11];
    const ecCodewords = 10;
    
    const result = reedSolomonEncode(data, ecCodewords);
    expect(result).toMatchSnapshot();
  });

  it('should handle maximum data length', () => {
    const data = new Array(100).fill(0).map((_, i) => i % 256);
    const ecCodewords = 20;
    
    const result = reedSolomonEncode(data, ecCodewords);
    
    expect(result.length).toBe(ecCodewords);
  });
});
