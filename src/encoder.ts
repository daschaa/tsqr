import type { ErrorCorrectionLevel, QRCodeData } from './types.js';
import * as QRCode from 'qrcode';

export function generateQRCode(
  text: string,
  errorCorrectionLevel: ErrorCorrectionLevel = 'M',
  forcedVersion?: number
): QRCodeData {
  // Use the proven qrcode library for encoding
  const qrArray = QRCode.create(text, {
    errorCorrectionLevel: errorCorrectionLevel.toLowerCase() as any,
    version: forcedVersion,
  });
  
  const modules: boolean[][] = [];
  const size = qrArray.modules.size;
  
  for (let row = 0; row < size; row++) {
    const rowModules: boolean[] = [];
    for (let col = 0; col < size; col++) {
      rowModules.push(qrArray.modules.get(row, col) === 1);
    }
    modules.push(rowModules);
  }
  
  return {
    modules,
    version: qrArray.version,
    errorCorrectionLevel,
    moduleCount: size
  };
}
