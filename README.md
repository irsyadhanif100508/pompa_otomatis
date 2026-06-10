# 🌐 Smart Garden Timer - Vercel Deployment

Dashboard web yang bisa diakses dari mana saja menggunakan Supabase + Vercel.

## 🚀 Quick Deploy

### 1. Setup Supabase

1. Buat akun di [Supabase](https://supabase.com) (gratis)
2. Buat project baru
3. Buka **SQL Editor** di dashboard Supabase
4. Copy-paste isi file `../SUPABASE_SCHEMA.sql`
5. Jalankan SQL script tersebut
6. Ke **Project Settings** → **API**
7. Copy:
   - `URL` (contoh: https://xxxxx.supabase.co)
   - `anon public` key

### 2. Konfigurasi Web App

Edit file `app.js`:

```javascript
const SUPABASE_URL = 'https://xxxxx.supabase.co'; // URL Supabase Anda
const SUPABASE_KEY = 'eyJhbG...';  // Anon public key Anda
```

### 3. Deploy ke Vercel

**Opsi A: Via GitHub (Recommended)**

1. Push folder `vercel_web` ke GitHub repository
2. Login ke [Vercel](https://vercel.com)
3. Import repository
4. Deploy!
5. URL otomatis: `https://your-app.vercel.app`

**Opsi B: Via Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Masuk ke folder vercel_web
cd vercel_web

# Deploy
vercel

# Follow prompts
```

### 4. Konfigurasi ESP32

Edit `config.h` di project ESP32:

```cpp
const char* SUPABASE_URL = "https://xxxxx.supabase.co";
const char* SUPABASE_KEY = "eyJhbG...";
```

Upload ulang code ke ESP32.

---

## 📱 Cara Menggunakan

### Akses Dashboard

1. Buka URL Vercel: `https://your-app.vercel.app`
2. Dashboard akan otomatis connect ke Supabase
3. Status akan update realtime!

### Kontrol dari Mana Saja

- ✅ Buka di HP (bahkan data seluler!)
- ✅ Buka di laptop kantor
- ✅ Share URL ke keluarga
- ✅ Akses dari luar negeri

### Fitur Realtime

- Status pompa update otomatis (tanpa refresh!)
- Perubahan jadwal langsung terlihat
- Multiple device bisa akses bersamaan

---

## 🔧 Troubleshooting

### "Gagal terhubung ke Supabase"

**Solusi:**
1. Cek `SUPABASE_URL` dan `SUPABASE_KEY` di `app.js`
2. Pastikan tidak ada typo
3. Pastikan Supabase project masih aktif
4. Buka browser console (F12) untuk lihat error detail

### Dashboard tidak update

**Solusi:**
1. Cek ESP32 sudah konek WiFi (Serial Monitor)
2. Cek ESP32 sudah isi `SUPABASE_URL` dan `SUPABASE_KEY`
3. Test manual: ubah data di Supabase dashboard, lihat apakah web update
4. Clear cache browser (Ctrl+Shift+R)

### ESP32 tidak sync ke Supabase

**Solusi:**
1. Install library `ArduinoJson` di Arduino IDE
2. Pastikan WiFi connect ke internet (bukan hanya local)
3. Cek Serial Monitor untuk error log
4. Test API manual:
   ```bash
   curl https://xxxxx.supabase.co/rest/v1/device_config?id=eq.1 \
     -H "apikey: YOUR_KEY"
   ```

### Button tidak berfungsi

**Solusi:**
1. Cek browser console (F12) untuk error
2. Pastikan ESP32 polling Supabase (cek Serial Monitor)
3. Test langsung di Supabase dashboard:
   - Table Editor → device_config
   - Edit `manual_trigger` menjadi `true`
   - Lihat apakah pompa hidup

---

## 🔐 Keamanan

### ⚠️ PENTING!

1. **Jangan share anon key di public** (GitHub public repo, dll)
   - Gunakan environment variables di Vercel
   - Add `.env.local` ke `.gitignore`

2. **Enable Row Level Security (RLS)** untuk production
   - Uncomment policy di `SUPABASE_SCHEMA.sql`
   - Batasi akses write dengan auth

3. **Rate Limiting**
   - Vercel: Otomatis ada rate limit
   - Supabase: Free tier = 500MB database, 2GB bandwidth/month
   - Cukup untuk personal use

### Environment Variables (Advanced)

**vercel_web/.env.local:**
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_KEY=eyJhbG...
```

**app.js:**
```javascript
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY;
```

---

## 📊 Monitoring

### Supabase Dashboard

1. Buka [Supabase Dashboard](https://supabase.com/dashboard)
2. Pilih project
3. Ke **Table Editor** → `device_config`
4. Lihat realtime data ESP32

### Vercel Analytics

1. Buka [Vercel Dashboard](https://vercel.com/dashboard)
2. Pilih project
3. Lihat traffic, uptime, dll

---

## 🚀 Advanced Features

### Custom Domain

1. Beli domain (Niagahoster, Namecheap, dll)
2. Di Vercel → Project Settings → Domains
3. Add custom domain: `garden.yourdomain.com`
4. Update DNS records (Vercel akan kasih instruksi)

### PWA (Progressive Web App)

Tambahkan `manifest.json` agar bisa di-install seperti app:

```json
{
  "name": "Smart Garden",
  "short_name": "Garden",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#667eea",
  "theme_color": "#667eea",
  "icons": [...]
}
```

### Notifications

Tambahkan Firebase Cloud Messaging untuk push notifications saat pompa hidup/mati.

---

## 💰 Biaya

| Service | Free Tier | Cukup untuk |
|---------|-----------|-------------|
| **Supabase** | 500MB DB, 2GB bandwidth | 1-5 device, unlimited users |
| **Vercel** | 100GB bandwidth | 10,000+ visits/month |
| **Total** | **$0/bulan** | Personal use |

Upgrade hanya jika traffic sangat tinggi atau butuh feature pro.

---

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [Vercel Docs](https://vercel.com/docs)
- [Supabase JS Client](https://supabase.com/docs/reference/javascript/introduction)

---

## 🤝 Support

Issues? Buka GitHub Issues atau contact developer.

---

**Happy Gardening from Anywhere! 🌍🌱**
