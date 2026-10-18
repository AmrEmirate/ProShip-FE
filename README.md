# 🚢 PROSHIP Frontend (Next.js 15 App Router)

Frontend antarmuka web untuk platform logistik **PROSHIP** (Digital Shipping On-Demand). Dibangun menggunakan Next.js App Router, React 19, TypeScript, dan Tailwind CSS v4.

---

## 🚀 Fitur Utama

1. **Smart Weight Estimation Engine (`/`)**:
   - Estimasi berat otomatis tanpa timbangan fisik berdasarkan jenis barang (Dokumen, Pakaian, Makanan Kering, Elektronik Ringan).
   - Card selection intuitif dan rekomendasi kurir multi-ekspedisi (J&T, SiCepat, Anteraja, Paxel).
2. **Resi Digital & Drop-off Marker (`/resi-digital`)**:
   - Menampilkan kode verifikasi unik alfabetis (`P7K42`) dan barcode SVG otomatis untuk verifikasi di Drop Point.
3. **Audit Timbangan HUB & Pelacakan (`/pelacakan`)**:
   - Live stepper tracking status paket dari Drop Point hingga sampai ke tangan penerima.
   - Peringatan audit selisih timbangan HUB vs estimasi awal dan status pengembalian dana (refund) otomatis.
4. **Proship E-Wallet (`/dompet`)**:
   - Saldo nasabah khusus ongkos kirim (*Non-Withdrawable*).
   - Fitur Split Payment (kombinasi saldo dompet + metode pembayaran eksternal).
5. **Autonomous AI Complaint Engine (`/ai-dispute`)**:
   - Pengajuan komplain mandiri berbasis AI untuk paket terlambat melewati batas SLA atau paket rusak.
   - Pembuatan tiket klaim otomatis ke agregator kurir.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (v15.5.28 - App Router)
- **UI Library**: React 19 & TypeScript
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons & Typography**: Google Fonts (Space Grotesk, Inter, JetBrains Mono) & Google Material Symbols

---

## 💻 Cara Menjalankan

### 1. Install Dependensi
```bash
npm install
```

### 2. Jalankan Server Development
```bash
npm run dev
```
Aplikasi berjalan di `http://localhost:3000`.

### 3. Production Build
```bash
npm run build
npm run start
```
