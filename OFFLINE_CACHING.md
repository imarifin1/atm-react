# Offline Caching dengan Vite PWA

Project ini telah dikonfigurasi untuk mendukung offline caching menggunakan **Vite PWA Plugin**.

## 🚀 Perubahan yang Dilakukan

### 1. **Migrasi dari Create React App ke Vite**
   - Update `package.json` scripts untuk menggunakan Vite
   - Membuat `vite.config.js` dengan konfigurasi PWA
   - Memindahkan `index.html` ke root directory

### 2. **Konfigurasi PWA**
   File: `vite.config.js`
   - **registerType**: `autoUpdate` - Service Worker otomatis update
   - **Workbox caching strategies**:
     - `NetworkFirst` untuk API calls (fallback ke cache saat offline)
     - `CacheFirst` untuk fonts dan assets statis
   - **Dev mode enabled**: Bisa test offline di development

### 3. **Strategi Caching**

#### API Caching (NetworkFirst)
```javascript
{
  urlPattern: /\/api\//,
  handler: 'NetworkFirst',
  networkTimeoutSeconds: 10,  // Timeout 10 detik
  cacheName: 'api-cache',
  maxEntries: 50,
  maxAgeSeconds: 300  // Cache 5 menit
}
```

- Coba request ke network dulu
- Jika network error atau timeout > 10s, gunakan cache
- Cache disimpan maksimal 5 menit
- Maksimal 50 entries

#### Static Assets (CacheFirst)
- Fonts, images, CSS, JS dicache lebih agresif
- Cache bertahan hingga 1 tahun untuk fonts

### 4. **Komponen UI**

#### OfflineIndicator
File: `src/components/OfflineIndicator.js`

Menampilkan notifikasi saat:
- **Offline**: Banner kuning "⚠ Tidak Ada Koneksi Internet - Mode Offline"
- **Online kembali**: Banner hijau "✓ Koneksi Internet Tersambung Kembali" (auto-hide 3 detik)

### 5. **Network Status Service**
File: `src/services/networkStatus.js`

Service untuk monitoring status koneksi:
```javascript
import networkStatus from './services/networkStatus';

// Subscribe ke perubahan status
networkStatus.subscribe((isOnline) => {
  console.log('Status:', isOnline ? 'Online' : 'Offline');
});

// Cek status saat ini
const status = networkStatus.getStatus();
```

### 6. **API Error Handling**
File: `src/api.js`

Axios interceptor yang menangani:
- Network errors
- Offline detection
- Custom error messages dalam Bahasa Indonesia

## 📦 Instalasi Dependencies

Jalankan command berikut untuk install dependencies yang diperlukan:

```bash
npm install -D vite @vitejs/plugin-react vite-plugin-pwa
```

## 🏃 Cara Menjalankan

### Development Mode
```bash
npm start
```
Server akan berjalan di `http://localhost:3000`

### Production Build
```bash
npm run build
```
Output akan ada di folder `build/`

### Preview Production Build
```bash
npm run preview
```

## 🧪 Testing Offline Mode

### Di Browser (Chrome/Edge):
1. Buka DevTools (F12)
2. Pilih tab **Network**
3. Set throttling ke **Offline**
4. Atau centang "Offline" checkbox

### Di DevTools:
1. Buka tab **Application**
2. Pilih **Service Workers** di sidebar
3. Centang **Offline** checkbox
4. Lihat **Cache Storage** untuk melihat data yang dicache

## 🔧 Konfigurasi Lanjutan

### Menambah URL Pattern untuk Caching

Edit `vite.config.js` di bagian `workbox.runtimeCaching`:

```javascript
{
  urlPattern: /^https:\/\/api\.example\.com\/.*/i,
  handler: 'NetworkFirst',  // atau 'CacheFirst', 'StaleWhileRevalidate'
  options: {
    cacheName: 'my-api-cache',
    expiration: {
      maxEntries: 100,
      maxAgeSeconds: 60 * 60 * 24  // 1 hari
    }
  }
}
```

### Strategi Caching yang Tersedia

1. **NetworkFirst**: Coba network dulu, fallback ke cache
   - Cocok untuk: API yang sering berubah

2. **CacheFirst**: Coba cache dulu, fallback ke network
   - Cocok untuk: Assets statis, fonts, images

3. **StaleWhileRevalidate**: Return cache, update di background
   - Cocok untuk: Data yang boleh agak stale

4. **NetworkOnly**: Selalu dari network
   - Cocok untuk: Data sensitive yang tidak boleh dicache

5. **CacheOnly**: Selalu dari cache
   - Cocok untuk: Assets yang bundled saat build

## ⚠️ Perhatian

1. **Development vs Production**
   - Service Worker di dev mode berbeda dengan production
   - Untuk test lengkap, gunakan `npm run build` && `npm run preview`

2. **Cache Invalidation**
   - Cache API ter-limit 5 menit (configurable)
   - Force refresh cache: hard reload (Ctrl+Shift+R)

3. **Browser Support**
   - Service Workers tidak didukung di private/incognito mode (beberapa browser)
   - Cek browser compatibility: https://caniuse.com/serviceworkers

## 📱 PWA Features

Aplikasi ini sudah siap dipasang sebagai PWA (Progressive Web App):
- Install ke home screen (mobile)
- Bekerja offline
- Auto-update saat ada versi baru

## 🐛 Troubleshooting

### Service Worker tidak register?
- Clear browser cache
- Pastikan running di localhost atau HTTPS
- Cek console untuk error

### Cache tidak update?
- Unregister service worker: DevTools > Application > Service Workers > Unregister
- Hard reload: Ctrl+Shift+R

### Offline mode tidak bekerja?
- Pastikan sudah load halaman minimal 1x saat online
- Cek DevTools > Application > Cache Storage apakah ada data

## 📚 Resources

- [Vite PWA Plugin](https://vite-pwa-org.netlify.app/)
- [Workbox Strategies](https://developer.chrome.com/docs/workbox/modules/workbox-strategies/)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
