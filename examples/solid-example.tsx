import { render } from 'solid-js/web';
import { QRCode, QRCodeWithImage } from 'tsqr/solid';
import { createSignal } from 'solid-js';

// Example 1: Basic QR Code
function BasicExample() {
  return (
    <div>
      <h2>Basic QR Code</h2>
      <QRCode 
        text="https://example.com" 
        size={256}
        errorCorrectionLevel="M"
      />
    </div>
  );
}

// Example 2: QR Code with Image Overlay
function WithImageExample() {
  return (
    <div>
      <h2>QR Code with Logo</h2>
      <QRCodeWithImage
        text="https://example.com"
        image="/path/to/logo.png"
        size={400}
        errorCorrectionLevel="H"
        imageWidthPercent={0.25}
        imageMargin={8}
        hideModules={true}
        imageBackgroundColor="#ffffff"
        borderRadius={8}
      />
    </div>
  );
}

// Example 3: Reactive QR Code
function ReactiveExample() {
  const [text, setText] = createSignal('https://example.com');
  
  return (
    <div>
      <h2>Reactive QR Code</h2>
      <input 
        type="text"
        value={text()}
        onInput={(e) => setText(e.currentTarget.value)}
        style={{ width: '300px', marginBottom: '20px' }}
      />
      <QRCode 
        text={text} 
        size={256}
        renderMode="svg"
      />
    </div>
  );
}

// Example 4: Styled QR Code
function StyledExample() {
  return (
    <div>
      <h2>Custom Styled QR Code</h2>
      <QRCode 
        text="https://example.com"
        size={300}
        colorDark="#2563eb"
        colorLight="#f0f9ff"
        margin={6}
        style={{ 
          border: '4px solid #2563eb',
          'border-radius': '12px',
          padding: '10px'
        }}
      />
    </div>
  );
}

// Example 5: Using the core library directly
import { createQRCode, createQRCodeWithImage } from 'tsqr';

async function coreLibraryExample() {
  // Generate data URL for img tag
  const dataUrl = createQRCode({
    text: 'Hello World',
    output: 'dataurl',
    size: 256
  });
  
  // Generate with image overlay
  const qrWithLogo = await createQRCodeWithImage({
    text: 'https://example.com',
    output: 'dataurl',
    size: 400,
    errorCorrectionLevel: 'H',
    imageOverlay: {
      image: '/logo.png',
      widthPercent: 0.2,
      margin: 4
    }
  });
  
  console.log('Data URL:', dataUrl);
  console.log('With logo:', qrWithLogo);
}

// Render the app
function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>QR Code Generator Examples</h1>
      <BasicExample />
      <WithImageExample />
      <ReactiveExample />
      <StyledExample />
    </div>
  );
}

render(() => <App />, document.getElementById('root')!);
