// QR Code Reed-Solomon Error Correction implementation
// Based on QR Code specification (ISO/IEC 18004)

// Galois Field arithmetic for GF(256)
class GaloisField {
  private expTable: number[] = new Array(512);
  private logTable: number[] = new Array(256);
  private readonly primitive = 0x11d; // x^8 + x^4 + x^3 + x^2 + 1

  constructor() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      this.expTable[i] = x;
      this.logTable[x] = i;
      x <<= 1;
      if (x & 0x100) {
        x ^= this.primitive;
      }
    }
    for (let i = 255; i < 512; i++) {
      this.expTable[i] = this.expTable[i - 255];
    }
  }

  add(a: number, b: number): number {
    return a ^ b;
  }

  mul(a: number, b: number): number {
    if (a === 0 || b === 0) return 0;
    return this.expTable[this.logTable[a] + this.logTable[b]];
  }

  pow(a: number, n: number): number {
    if (a === 0) return 0;
    return this.expTable[(this.logTable[a] * n) % 255];
  }

  inv(a: number): number {
    if (a === 0) throw new Error('Cannot invert 0');
    return this.expTable[255 - this.logTable[a]];
  }
}

const gf = new GaloisField();

// Generator polynomials for Reed-Solomon
function createGeneratorPolynomial(degree: number): number[] {
  const gen = [1];
  for (let i = 0; i < degree; i++) {
    const newGen = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      newGen[j] = gf.add(newGen[j], gen[j]);
      newGen[j + 1] = gf.add(newGen[j + 1], gf.mul(gen[j], gf.pow(2, i)));
    }
    for (let j = 0; j < newGen.length; j++) {
      gen[j] = newGen[j] ?? 0;
    }
    gen.push(0);
  }
  return gen.slice(0, degree + 1);
}

export function reedSolomonEncode(data: number[], ecCodewords: number): number[] {
  const generator = createGeneratorPolynomial(ecCodewords);
  const remainder = [...data, ...new Array(ecCodewords).fill(0)];

  for (let i = 0; i < data.length; i++) {
    const coef = remainder[i];
    if (coef !== 0) {
      for (let j = 0; j < generator.length; j++) {
        remainder[i + j] = gf.add(remainder[i + j], gf.mul(generator[j], coef));
      }
    }
  }

  return remainder.slice(data.length);
}

export function calculateErrorCorrection(data: number[], ecCount: number): number[] {
  return reedSolomonEncode(data, ecCount);
}
