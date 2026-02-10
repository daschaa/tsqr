import { createSignal, createEffect, Show, createMemo } from 'solid-js';
import { QRCode } from 'tsqr/solid';
import { createQRCode, createQRCodeWithImage } from 'tsqr';

// Default SVG logo
const defaultLogoSvg = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <rect width="100" height="100" rx="20" fill="#667eea"/>
  <text x="50" y="65" font-size="50" text-anchor="middle" fill="white" font-family="Arial">★</text>
</svg>
`)}`;

function App() {
  // Core options
  const [text, setText] = createSignal('https://github.com');
  const [size, setSize] = createSignal(300);
  const [margin, setMargin] = createSignal(4);
  const [ecLevel, setEcLevel] = createSignal<'L' | 'M' | 'Q' | 'H'>('H');
  const [colorDark, setColorDark] = createSignal('#000000');
  const [colorLight, setColorLight] = createSignal('#FFFFFF');
  
  // Render mode
  const [renderMode, setRenderMode] = createSignal<'svg' | 'canvas'>('canvas');
  
  // Image overlay options
  const [enableImage, setEnableImage] = createSignal(false);
  const [imageSrc, setImageSrc] = createSignal<string>(defaultLogoSvg);
  const [imageWidthPercent, setImageWidthPercent] = createSignal(25);
  const [imageMargin, setImageMargin] = createSignal(8);
  const [hideModules, setHideModules] = createSignal(true);
  const [imageBgColor, setImageBgColor] = createSignal('#FFFFFF');
  const [borderRadius, setBorderRadius] = createSignal(8);
  
  // Generated output
  const [generatedOutput, setGeneratedOutput] = createSignal<string>('');
  const [isGenerating, setIsGenerating] = createSignal(false);
  
  // Handle image upload
  const handleImageUpload = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageSrc(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Generate QR code with current settings
  const generateQR = async () => {
    setIsGenerating(true);
    try {
      if (enableImage()) {
        const result = await createQRCodeWithImage({
          text: text(),
          output: 'dataurl',
          size: size(),
          margin: margin(),
          errorCorrectionLevel: ecLevel(),
          colorDark: colorDark(),
          colorLight: colorLight(),
          imageOverlay: {
            image: imageSrc(),
            widthPercent: imageWidthPercent() / 100,
            margin: imageMargin(),
            hideModules: hideModules(),
            backgroundColor: imageBgColor(),
            borderRadius: borderRadius(),
          }
        });
        setGeneratedOutput(result as string);
      } else {
        const result = createQRCode({
          text: text(),
          output: 'dataurl',
          size: size(),
          margin: margin(),
          errorCorrectionLevel: ecLevel(),
          colorDark: colorDark(),
          colorLight: colorLight(),
        });
        setGeneratedOutput(result as string);
      }
    } catch (err) {
      console.error('Error generating QR:', err);
      alert('Error generating QR code. Make sure error correction level is high enough for image overlay.');
    }
    setIsGenerating(false);
  };
  
  // Auto-generate on option change (debounced)
  let timeout: ReturnType<typeof setTimeout>;
  createEffect(() => {
    // Track all reactive dependencies
    text();
    size();
    margin();
    ecLevel();
    colorDark();
    colorLight();
    enableImage();
    imageWidthPercent();
    imageMargin();
    hideModules();
    imageBgColor();
    borderRadius();
    renderMode();
    
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      generateQR();
    }, 300);
  });
  
  // Initial generation
  createEffect(() => {
    generateQR();
  });
  
  // Download QR code
  const downloadQR = () => {
    if (!generatedOutput()) return;
    const link = document.createElement('a');
    link.href = generatedOutput();
    link.download = `qrcode-${Date.now()}.png`;
    link.click();
  };
  
  // Copy to clipboard
  const copyToClipboard = () => {
    if (!generatedOutput()) return;
    navigator.clipboard.writeText(generatedOutput()).then(() => {
      alert('QR code data URL copied to clipboard!');
    });
  };
  
  return (
    <div class="container">
      <header>
        <h1>QR Code Generator</h1>
        <p class="subtitle">Generate customized QR codes with image overlays</p>
      </header>
      
      <div class="main-layout">
        {/* Preview Panel */}
        <div class="preview-panel">
          <div class="preview-card">
            <h2>Preview</h2>
            <div class="qr-preview">
              <Show 
                when={!isGenerating()}
                fallback={<div class="loading">Generating...</div>}
              >
                <Show when={generatedOutput()}>
                  <img 
                    src={generatedOutput()} 
                    alt="Generated QR Code" 
                    class="qr-image"
                  />
                </Show>
              </Show>
            </div>
            
            <div class="preview-actions">
              <button class="btn-primary" onClick={downloadQR} type="button">
                Download PNG
              </button>
              <button class="btn-secondary" onClick={copyToClipboard} type="button">
                Copy Data URL
              </button>
            </div>
          </div>
          
          <div class="info-card">
            <h3>QR Code Info</h3>
            <div class="info-row">
              <span>Text Length:</span>
              <span>{text().length} characters</span>
            </div>
            <div class="info-row">
              <span>Error Correction:</span>
              <span>{ecLevel()} ({ecLevel() === 'L' ? '7%' : ecLevel() === 'M' ? '15%' : ecLevel() === 'Q' ? '25%' : '30%'})</span>
            </div>
            <div class="info-row">
              <span>Image Overlay:</span>
              <span>{enableImage() ? 'Enabled' : 'Disabled'}</span>
            </div>
          </div>
        </div>
        
        {/* Controls Panel */}
        <div class="controls-panel">
          <div class="controls-card">
            <h2>Configuration</h2>
            
            {/* Text Content */}
            <section class="control-section">
              <h3>Content</h3>
              <div class="form-group">
                <label for="qr-text">Text / URL</label>
                <textarea
                  id="qr-text"
                  value={text()}
                  onInput={(e) => setText(e.currentTarget.value)}
                  rows={3}
                  placeholder="Enter text or URL..."
                />
              </div>
            </section>
            
            {/* Appearance */}
            <section class="control-section">
              <h3>Appearance</h3>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="qr-size">Size (px)</label>
                  <input
                    id="qr-size"
                    type="range"
                    min="100"
                    max="800"
                    value={size()}
                    onInput={(e) => setSize(parseInt(e.currentTarget.value))}
                  />
                  <span class="value-display">{size()}px</span>
                </div>
                
                <div class="form-group">
                  <label for="qr-margin">Margin (modules)</label>
                  <input
                    id="qr-margin"
                    type="range"
                    min="0"
                    max="10"
                    value={margin()}
                    onInput={(e) => setMargin(parseInt(e.currentTarget.value))}
                  />
                  <span class="value-display">{margin()}</span>
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="color-dark">Foreground Color</label>
                  <div class="color-input">
                    <input
                      id="color-dark"
                      type="color"
                      value={colorDark()}
                      onInput={(e) => setColorDark(e.currentTarget.value)}
                    />
                    <span>{colorDark()}</span>
                  </div>
                </div>
                
                <div class="form-group">
                  <label for="color-light">Background Color</label>
                  <div class="color-input">
                    <input
                      id="color-light"
                      type="color"
                      value={colorLight()}
                      onInput={(e) => setColorLight(e.currentTarget.value)}
                    />
                    <span>{colorLight()}</span>
                  </div>
                </div>
              </div>
            </section>
            
            {/* Error Correction */}
            <section class="control-section">
              <h3>Error Correction</h3>
              <div class="form-group">
                <label for="ec-level">Error Correction Level</label>
                <select
                  id="ec-level"
                  value={ecLevel()}
                  onChange={(e) => setEcLevel(e.currentTarget.value as any)}
                >
                  <option value="L">L (Low) - 7%</option>
                  <option value="M">M (Medium) - 15%</option>
                  <option value="Q">Q (Quartile) - 25%</option>
                  <option value="H">H (High) - 30% - Best for images</option>
                </select>
                <p class="help-text">
                  Higher levels allow the QR code to be read even if partially damaged or covered by an image.
                </p>
              </div>
            </section>
            
            {/* Image Overlay */}
            <section class="control-section">
              <h3>Image Overlay</h3>
              
              <div class="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={enableImage()}
                    onChange={(e) => setEnableImage(e.currentTarget.checked)}
                  />
                  Enable Image Overlay
                </label>
              </div>
              
              <Show when={enableImage()}>
                <div class="image-controls">
                  <div class="form-group">
                    <label for="image-upload">Upload Image</label>
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                    <p class="help-text">Supports PNG, JPG, GIF, SVG</p>
                  </div>
                  
                  <Show when={imageSrc()}>
                    <div class="image-preview">
                      <span>Current Image:</span>
                      <img src={imageSrc()} alt="Overlay" />
                    </div>
                  </Show>
                  
                  <div class="form-row">
                    <div class="form-group">
                      <label for="img-width">Image Width (%)</label>
                      <input
                        id="img-width"
                        type="range"
                        min="10"
                        max="35"
                        value={imageWidthPercent()}
                        onInput={(e) => setImageWidthPercent(parseInt(e.currentTarget.value))}
                      />
                      <span class="value-display">{imageWidthPercent()}%</span>
                    </div>
                    
                    <div class="form-group">
                      <label for="img-margin">Image Margin (px)</label>
                      <input
                        id="img-margin"
                        type="range"
                        min="0"
                        max="20"
                        value={imageMargin()}
                        onInput={(e) => setImageMargin(parseInt(e.currentTarget.value))}
                      />
                      <span class="value-display">{imageMargin()}px</span>
                    </div>
                  </div>
                  
                  <div class="form-row">
                    <div class="form-group">
                      <label for="img-bg-color">Background Color</label>
                      <div class="color-input">
                        <input
                          id="img-bg-color"
                          type="color"
                          value={imageBgColor()}
                          onInput={(e) => setImageBgColor(e.currentTarget.value)}
                        />
                        <span>{imageBgColor()}</span>
                      </div>
                    </div>
                    
                    <div class="form-group">
                      <label for="border-radius">Border Radius (px)</label>
                      <input
                        id="border-radius"
                        type="range"
                        min="0"
                        max="50"
                        value={borderRadius()}
                        onInput={(e) => setBorderRadius(parseInt(e.currentTarget.value))}
                      />
                      <span class="value-display">{borderRadius()}px</span>
                    </div>
                  </div>
                  
                  <div class="form-group checkbox">
                    <label>
                      <input
                        type="checkbox"
                        checked={hideModules()}
                        onChange={(e) => setHideModules(e.currentTarget.checked)}
                      />
                      Hide QR modules behind image (cleaner look)
                    </label>
                  </div>
                </div>
              </Show>
            </section>
            
            {/* Render Mode */}
            <section class="control-section">
              <h3>Advanced</h3>
              <div class="form-group">
                <label for="render-mode">Render Mode</label>
                <select
                  id="render-mode"
                  value={renderMode()}
                  onChange={(e) => setRenderMode(e.currentTarget.value as any)}
                >
                  <option value="canvas">Canvas (PNG export)</option>
                  <option value="svg">SVG (Scalable)</option>
                </select>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
