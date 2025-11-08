# Mika Chat Widget

Embeddable chat widget untuk Mika Chatbot AI yang dapat di-integrasikan ke website manapun.

## Features

- 🚀 Plug-and-play - Tinggal tambahkan 2 baris kode
- 🎨 Fully customizable - Warna, posisi, pesan welcome
- 📱 Responsive - Bekerja sempurna di desktop dan mobile
- 💬 Real-time chat dengan AI
- 🔒 Secure - API key authentication
- ⚡ Lightweight - Bundle size kecil
- 🌐 Cross-browser compatible

## Installation

### Quick Start

Tambahkan kode berikut sebelum closing tag `</body>` di website Anda:

```html
<script src="http://localhost:8080/widget.js"></script>
<script>
  MikaChat.init({
    apiKey: 'YOUR_BOT_API_KEY',
    apiUrl: 'http://localhost:5000/api'
  });
</script>
```

### Configuration Options

```javascript
MikaChat.init({
  // Required
  apiKey: 'YOUR_BOT_API_KEY',        // Dapatkan dari backoffice dashboard
  
  // Optional
  apiUrl: 'http://localhost:5000/api', // URL backend API
  primaryColor: '#3B82F6',            // Warna utama widget
  position: 'bottom-right',           // Posisi: 'bottom-right' atau 'bottom-left'
  welcomeMessage: 'Hello! How can I help you?', // Pesan sambutan
  placeholder: 'Type your message...'  // Placeholder input
});
```

## Development

### Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

Widget akan tersedia di `http://localhost:8080/widget.js`
Demo page di `http://localhost:8080/demo.html`

### Build for Production

```bash
npm run build
```

Output akan ada di folder `dist/`:
- `widget.js` - Widget bundle
- `demo.html` - Demo page

### Serve Production Build

```bash
npm run serve
```

Akan menjalankan HTTP server di port 8080 dengan CORS enabled.

## Integration Examples

### Basic Integration

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Website</title>
</head>
<body>
  <h1>Welcome to my website</h1>
  
  <!-- Your content here -->
  
  <!-- Mika Chat Widget -->
  <script src="https://your-cdn.com/widget.js"></script>
  <script>
    MikaChat.init({
      apiKey: 'bot_abc123...',
      apiUrl: 'https://api.your-domain.com/api'
    });
  </script>
</body>
</html>
```

### Custom Styling

```html
<script>
  MikaChat.init({
    apiKey: 'bot_abc123...',
    apiUrl: 'https://api.your-domain.com/api',
    primaryColor: '#FF6B6B',  // Custom red color
    position: 'bottom-left',
    welcomeMessage: 'Hi! Need help? Ask me anything!',
    placeholder: 'Ask me a question...'
  });
</script>
```

### React Integration

```jsx
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    // Load widget script
    const script = document.createElement('script');
    script.src = 'https://your-cdn.com/widget.js';
    script.async = true;
    script.onload = () => {
      window.MikaChat.init({
        apiKey: process.env.REACT_APP_MIKA_API_KEY,
        apiUrl: process.env.REACT_APP_API_URL,
      });
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup
      if (window.MikaChat) {
        window.MikaChat.destroy();
      }
      document.body.removeChild(script);
    };
  }, []);

  return <div>Your App</div>;
}
```

## Widget API

### Methods

#### `init(config)`
Initialize widget dengan konfigurasi.

```javascript
MikaChat.init({
  apiKey: 'your-api-key',
  apiUrl: 'https://api.example.com/api'
});
```

#### `destroy()`
Remove widget dari halaman.

```javascript
MikaChat.destroy();
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Tech Stack

- Vanilla JavaScript
- Webpack 5
- Babel
- Axios
- CSS3

## File Structure

```
widget/
├── src/
│   ├── index.js      # Widget main logic
│   └── styles.css    # Widget styles
├── demo/
│   └── index.html    # Demo page
├── webpack.config.js # Webpack configuration
├── .babelrc         # Babel configuration
└── package.json
```

## Deployment

### CDN Deployment

1. Build production bundle:
```bash
npm run build
```

2. Upload `dist/widget.js` ke CDN Anda (AWS S3, Cloudflare, etc.)

3. User dapat load dari:
```html
<script src="https://cdn.your-domain.com/widget.js"></script>
```

### Self-Hosted

1. Build production bundle
2. Serve `dist/widget.js` dari web server Anda
3. Ensure CORS headers properly configured:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS
```

## Troubleshooting

### Widget tidak muncul
- Pastikan API key valid
- Check browser console untuk error
- Verify backend API berjalan

### CORS Error
- Ensure backend mengizinkan origin website Anda
- Check CORS configuration di server

### Styling Conflicts
- Widget menggunakan isolated CSS dengan prefix `mika-`
- Tidak seharusnya conflict dengan CSS website Anda

## Security

- API key dikirim via headers
- Session ID otomatis di-generate
- Tidak menyimpan data sensitif di browser
- Domain whitelisting support di backend

## Performance

- Bundle size: ~15KB (gzipped)
- Lazy loading messages
- Optimized animations
- Minimal DOM manipulation

## License

MIT
