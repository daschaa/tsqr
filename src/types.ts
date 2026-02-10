export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface QRCodeOptions {
  /** QR Code content/text */
  text: string;
  /** Error correction level (L=7%, M=15%, Q=25%, H=30%) */
  errorCorrectionLevel?: ErrorCorrectionLevel;
  /** QR Code version (1-40), auto-detected if not specified */
  version?: number;
  /** Size in pixels */
  size?: number;
  /** Margin in modules */
  margin?: number;
  /** Foreground color */
  colorDark?: string;
  /** Background color */
  colorLight?: string;
}

export interface ImageOverlayOptions {
  /** Image URL, data URI, or HTMLImageElement */
  image: string | HTMLImageElement;
  /** Image width percentage of QR code (default: 0.2 = 20%) */
  widthPercent?: number;
  /** Margin around the image (in pixels) */
  margin?: number;
  /** Whether to hide QR modules behind the image (default: false) */
  hideModules?: boolean;
  /** Background color for the image area (default: transparent) */
  backgroundColor?: string;
  /** Border radius for the image container (default: 0) */
  borderRadius?: number;
}

export interface RenderOptions extends QRCodeOptions {
  /** Image overlay options */
  imageOverlay?: ImageOverlayOptions;
  /** Output format */
  output?: RenderOutput;
}

export interface QRCodeData {
  /** 2D boolean array representing the QR code modules */
  modules: boolean[][];
  /** QR Code version used */
  version: number;
  /** Error correction level used */
  errorCorrectionLevel: ErrorCorrectionLevel;
  /** Size in modules */
  moduleCount: number;
}

export type RenderOutput = 'svg' | 'canvas' | 'dataurl' | 'modules';
