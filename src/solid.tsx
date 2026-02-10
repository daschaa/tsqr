import type { Accessor, Component, JSX } from 'solid-js';
import { createSignal, createEffect, createMemo, mergeProps, Show } from 'solid-js';
import type { RenderOptions, QRCodeData } from './types.js';
import { generateQRCode, renderCanvasWithImage, renderQRCode } from './index.js';

export interface QRCodeProps extends Omit<RenderOptions, 'text' | 'output'> {
  /** QR Code content */
  text: string | Accessor<string>;
  /** Callback when QR code is generated */
  onGenerated?: (data: QRCodeData) => void;
  /** Styling for the container */
  style?: JSX.CSSProperties;
  /** Class name for the container */
  class?: string;
  /** Whether to use SVG or Canvas rendering (default: 'canvas') */
  renderMode?: 'svg' | 'canvas';
  /** Alt text for accessibility */
  alt?: string;
}

export const QRCode: Component<QRCodeProps> = (props) => {
  const merged = mergeProps(
    {
      size: 256,
      margin: 4,
      colorDark: '#000000',
      colorLight: '#FFFFFF',
      errorCorrectionLevel: 'M' as const,
      renderMode: 'canvas' as const,
    },
    props
  );
  
  const [canvasRef, setCanvasRef] = createSignal<HTMLCanvasElement | null>(null);
  
  const qrData = createMemo(() => {
    const text = typeof merged.text === 'function' ? merged.text() : merged.text;
    return generateQRCode(text, merged.errorCorrectionLevel, merged.version);
  });
  
  createEffect(() => {
    const data = qrData();
    
    if (merged.onGenerated) {
      merged.onGenerated(data);
    }
    
    if (merged.renderMode === 'canvas') {
      const canvas = canvasRef();
      if (canvas) {
        renderToCanvas(canvas, data, merged);
      }
    }
  });
  
  const renderToCanvas = async (
    canvas: HTMLCanvasElement,
    data: QRCodeData,
    options: typeof merged
  ) => {
    if (options.imageOverlay) {
      const result = await renderCanvasWithImage(data, {
        output: 'canvas',
        size: options.size,
        margin: options.margin,
        colorDark: options.colorDark,
        colorLight: options.colorLight,
        imageOverlay: options.imageOverlay,
      });
      
      if (result instanceof HTMLCanvasElement) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(result, 0, 0);
        }
      }
    } else {
      const result = renderQRCode(data, {
        output: 'canvas',
        size: options.size,
        margin: options.margin,
        colorDark: options.colorDark,
        colorLight: options.colorLight,
      });
      
      if (result instanceof HTMLCanvasElement) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(result, 0, 0);
        }
      }
    }
  };
  
  const svgContent = createMemo(() => {
    if (merged.renderMode === 'svg') {
      const data = qrData();
      return renderQRCode(data, {
        output: 'svg',
        size: merged.size,
        margin: merged.margin,
        colorDark: merged.colorDark,
        colorLight: merged.colorLight,
      }) as string;
    }
    return '';
  });
  
  return (
    <Show
      when={merged.renderMode === 'svg'}
      fallback={
        <canvas
          ref={setCanvasRef}
          width={merged.size}
          height={merged.size}
          style={merged.style}
          class={merged.class}
          aria-label={merged.alt || `QR Code: ${typeof merged.text === 'function' ? merged.text() : merged.text}`}
        />
      }
    >
      <div
        style={merged.style}
        class={merged.class}
        innerHTML={svgContent()}
        role="img"
        aria-label={merged.alt || `QR Code: ${typeof merged.text === 'function' ? merged.text() : merged.text}`}
      />
    </Show>
  );
};

export interface QRCodeImageProps extends QRCodeProps {
  /** Image URL or data URI to overlay */
  image: string;
  /** Width of image as percentage of QR code (default: 0.2) */
  imageWidthPercent?: number;
  /** Margin around image in pixels (default: 4) */
  imageMargin?: number;
  /** Whether to hide QR modules behind the image (default: false) */
  hideModules?: boolean;
  /** Background color for image area (default: transparent) */
  imageBackgroundColor?: string;
  /** Border radius for image container (default: 0) */
  borderRadius?: number;
}

export const QRCodeWithImage: Component<QRCodeImageProps> = (props) => {
  const merged = mergeProps(
    {
      size: 256,
      margin: 4,
      colorDark: '#000000',
      colorLight: '#FFFFFF',
      errorCorrectionLevel: 'H' as const,
      imageWidthPercent: 0.2,
      imageMargin: 4,
      hideModules: false,
      borderRadius: 0,
    },
    props
  );
  
  const [canvasRef, setCanvasRef] = createSignal<HTMLCanvasElement | null>(null);
  
  const qrData = createMemo(() => {
    const text = typeof merged.text === 'function' ? merged.text() : merged.text;
    return generateQRCode(text, merged.errorCorrectionLevel, merged.version);
  });
  
  const renderQR = async () => {
    const canvas = canvasRef();
    if (!canvas) return;
    
    const data = qrData();
    
    try {
      const result = await renderCanvasWithImage(data, {
        output: 'canvas',
        size: merged.size,
        margin: merged.margin,
        colorDark: merged.colorDark,
        colorLight: merged.colorLight,
        imageOverlay: {
          image: merged.image,
          widthPercent: merged.imageWidthPercent,
          margin: merged.imageMargin,
          hideModules: merged.hideModules,
          backgroundColor: merged.imageBackgroundColor,
          borderRadius: merged.borderRadius,
        },
      });
      
      if (result instanceof HTMLCanvasElement) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(result, 0, 0);
        }
      }
      
      if (merged.onGenerated) {
        merged.onGenerated(data);
      }
    } catch (error) {
      console.error('Failed to render QR code with image:', error);
    }
  };
  
  createEffect(() => {
    // Trigger re-render when any relevant prop changes
    merged.text;
    merged.image;
    merged.imageWidthPercent;
    merged.hideModules;
    renderQR();
  });
  
  return (
    <canvas
      ref={setCanvasRef}
      width={merged.size}
      height={merged.size}
      style={merged.style}
      class={merged.class}
      aria-label={merged.alt || `QR Code: ${typeof merged.text === 'function' ? merged.text() : merged.text}`}
    />
  );
};
