
# 🎮 Retro Game Shop - Top Up Game Online

Website online shop untuk top-up game dengan tema retro yang nostalgik! Dibangun dengan Node.js, Express, dan MySQL dengan integrasi pembayaran Midtrans.

## ✨ Fitur Utama

- 🎨 **Tema Retro Game** - Desain pixel art dengan efek neon
- 🛒 **Shop System** - Katalog produk game lengkap
- 💳 **Pembayaran Midtrans** - Integrasi payment gateway
- 👥 **User Management** - Register, login, dan manajemen akun
- 🔧 **Admin Dashboard** - CRUD produk, manajemen user, dan laporan
- 📱 **Responsive Design** - Support desktop dan mobile
- 🎵 **Sound Effects** - Efek suara retro (opsional)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database MySQL
- Install MySQL atau gunakan XAMPP/Laragon
- Buat database baru bernama `online_shop`
- Database dan tabel akan dibuat otomatis saat aplikasi pertama kali dijalankan

### 3. Konfigurasi Midtrans
1. Daftar di [Midtrans Sandbox](https://dashboard.sandbox.midtrans.com/)
2. Dapatkan Server Key dan Client Key
3. Ganti di file `index.js`:
   ```javascript
   serverKey: 'SB-Mid-server-YOUR_SERVER_KEY',
   clientKey: 'SB-Mid-client-YOUR_CLIENT_KEY'
   ```

### 4. Jalankan Aplikasi
```bash
npm start
# atau
node index.js
```

Buka browser dan akses: `http://localhost:5000`

## 🎯 Demo Akun

### Admin
- Email: `admin@example.com`
- Password: `admin123`

### User
Daftar akun baru melalui halaman register

## 📁 Struktur Project

```
retro-game-shop/
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── main.js
│   └── images/
│       └── (game images)
├── views/
│   ├── layout.ejs
│   ├── index.ejs
│   ├── login.ejs
│   ├── register.ejs
│   ├── product.ejs
│   └── admin.ejs
├── index.js
├── package.json
└── README.md
```

## 🎮 Panduan Penggunaan

### Untuk User:
1. **Register** - Buat akun baru
2. **Browse** - Lihat katalog game
3. **Select** - Pilih game dan jumlah top-up
4. **Checkout** - Proses pembayaran via Midtrans
5. **Payment** - Selesaikan pembayaran

### Untuk Admin:
1. **Login** dengan akun admin
2. **Manage Products** - Tambah/edit/hapus produk
3. **View Users** - Lihat daftar user terdaftar
4. **Track Orders** - Monitor status pembayaran
5. **Analytics** - Lihat statistik penjualan

## 🛠️ Konfigurasi Database

Database MySQL akan dibuat otomatis dengan tabel:

- `users` - Data pengguna
- `products` - Data produk game
- `orders` - Data pesanan dan pembayaran

Sample data produk akan diinsert otomatis:
- Mobile Legends Diamond
- PUBG Mobile UC
- Free Fire Diamond
- Genshin Impact Welkin

## 🎨 Kustomisasi Tema

Edit file `public/css/style.css` untuk mengubah:
- Warna tema (neon colors)
- Font pixel (Press Start 2P)
- Animasi dan efek
- Layout responsif

## 🔧 Environment Variables

Untuk production, gunakan environment variables:

```bash
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=online_shop
MIDTRANS_SERVER_KEY=your_server_key
MIDTRANS_CLIENT_KEY=your_client_key
```

## 📱 API Endpoints

### Public Routes
- `GET /` - Homepage
- `GET /login` - Login page
- `GET /register` - Register page
- `GET /product/:id` - Product detail

### Auth Required
- `POST /checkout` - Process checkout
- `GET /logout` - Logout

### Admin Only
- `GET /admin` - Admin dashboard
- `POST /admin/products` - Add product
- `POST /admin/products/:id/delete` - Delete product

### Webhooks
- `POST /payment/notification` - Midtrans callback

## 🎯 Browser Support

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ⚠️ Internet Explorer (limited)

## 📦 Dependencies

- `express` - Web framework
- `ejs` - Template engine
- `mysql2` - MySQL driver
- `bcryptjs` - Password hashing
- `express-session` - Session management
- `midtrans-client` - Payment gateway
- `body-parser` - Request parsing

## 🚧 Development

### Add New Game
1. Tambah entry di database `products`
2. Upload gambar ke `public/images/`
3. Update referensi gambar

### Customize Payment
Edit konfigurasi Midtrans di `index.js` untuk:
- Metode pembayaran
- Callback URL
- Notifikasi

## 🔒 Security

- Password di-hash dengan bcrypt
- Session management
- Input validation
- SQL injection protection
- XSS protection

## 🎮 Easter Eggs

- Konami Code activation
- Retro sound effects
- Animated particles
- Console art
- Random glow effects

## 🆘 Troubleshooting

### Database Connection Error
- Pastikan MySQL running
- Check credentials di `index.js`
- Buat database `online_shop`

### Midtrans Error
- Verify API keys
- Check sandbox/production mode
- Enable required payment methods

### Port Already in Use
- Change PORT di `index.js`
- Kill existing process: `lsof -ti:5000 | xargs kill`

## 📄 License

MIT License - Feel free to modify and distribute!

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

---

**Happy Gaming! 🎮**

Made with ❤️ for retro game enthusiasts
