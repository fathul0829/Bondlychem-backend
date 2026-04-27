# 🧪 Bondlychem Backend API

Backend RESTful API untuk **Bondlychem** — platform edukasi kimia interaktif dengan gamifikasi dan pelacakan progres.

---

## 📁 Struktur Folder

```
backend/
├── src/
│   ├── config/
│   │   └── firebase-config.js      # Inisialisasi Firebase Admin SDK
│   ├── controllers/
│   │   ├── AuthController.js        # Verifikasi token & profil user
│   │   ├── ProgressController.js    # Pelacakan progres & kuis
│   │   ├── LeaderboardController.js # Papan peringkat
│   │   └── MoleculesController.js   # Data molekul
│   ├── middleware/
│   │   ├── verifyFirebaseToken.js   # Middleware autentikasi Firebase
│   │   └── errorHandler.js          # Penanganan error global
│   ├── routes/
│   │   ├── authRoutes.js            # Rute autentikasi & profil
│   │   ├── progressRoutes.js        # Rute progres & kuis
│   │   └── publicRoutes.js          # Rute publik (leaderboard, molecules)
│   ├── index.js                     # Entry point Express server
│   └── seed.js                      # Script seeder data awal
├── .env.example                     # Template environment variables
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Cara Install & Menjalankan

### 1. Clone & Install Dependencies

```bash
cd backend
npm install
```

### 2. Konfigurasi Environment Variables

Salin file contoh dan isi dengan kredensial Firebase:

```bash
cp .env.example .env
```

Edit file `.env`:

```env
PORT=3000
ALLOWED_ORIGIN=http://localhost:3000
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-client-email@project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 3. Jalankan Seeder

```bash
npm run seed
```

### 4. Jalankan Server (Development)

```bash
npm run dev
```

### 5. Jalankan Server (Production)

```bash
npm start
```

Server akan berjalan di `http://localhost:3000`.

---

## 🔥 Cara Mendapatkan Firebase Private Key

### Langkah-langkah:

1. **Buka Firebase Console**: [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. **Pilih project** Bondlychem Anda.
3. **Buka Project Settings**: Klik ikon ⚙️ (gear) di sidebar kiri → **Project settings**.
4. **Pilih tab "Service accounts"**.
5. Pastikan **Firebase Admin SDK** terpilih.
6. Klik tombol **"Generate new private key"**.
7. Sebuah file JSON akan terunduh (contoh: `bondlychem-firebase-adminsdk-xxxxx.json`).

### Cara Mengatur `FIREBASE_PRIVATE_KEY` di `.env`:

File JSON yang terunduh memiliki format seperti ini:

```json
{
  "type": "service_account",
  "project_id": "bondlychem-xxxxx",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEv...banyak karakter...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@bondlychem-xxxxx.iam.gserviceaccount.com",
  ...
}
```

**Cara menyalin ke `.env`:**

1. Buka file JSON tersebut.
2. Salin nilai dari field `"project_id"` ke `FIREBASE_PROJECT_ID`.
3. Salin nilai dari field `"client_email"` ke `FIREBASE_CLIENT_EMAIL`.
4. Salin nilai dari field `"private_key"` ke `FIREBASE_PRIVATE_KEY`.

> ⚠️ **PENTING — Format Private Key:**
>
> - **Salin SELURUH string** termasuk `-----BEGIN PRIVATE KEY-----` dan `-----END PRIVATE KEY-----`.
> - Pastikan **dibungkus dalam tanda kutip ganda** (`"..."`) di file `.env`.
> - **JANGAN** menghapus karakter `\n` di dalam string — biarkan sebagai literal `\n`.
> - Kode di `firebase-config.js` sudah menangani konversi `\n` menjadi newline asli.
>
> **Contoh yang BENAR:**
> ```
> FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBg...\n-----END PRIVATE KEY-----\n"
> ```
>
> **Contoh yang SALAH (akan error):**
> ```
> FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----
> MIIEvQIBADANBg...
> -----END PRIVATE KEY-----
> ```

### Untuk Railway (Environment Variable di Dashboard):

1. Buka **Railway Dashboard** → Project → **Variables**.
2. Tambahkan variable `FIREBASE_PRIVATE_KEY`.
3. **Paste langsung** seluruh string dari JSON **tanpa tanda kutip tambahan**.
4. Railway akan menangani formatting secara otomatis.

---

## 📡 Daftar API Endpoints

| Method | Endpoint             | Auth | Deskripsi                                |
| ------ | -------------------- | ---- | ---------------------------------------- |
| GET    | `/`                  | ❌   | Health check                             |
| GET    | `/api`               | ❌   | Daftar semua endpoint                    |
| POST   | `/api/auth/verify`   | ❌   | Verifikasi ID Token & auto-register      |
| GET    | `/api/users/me`      | ✅   | Ambil profil user yang sedang login       |
| GET    | `/api/progress`      | ✅   | Daftar modul yang sudah diselesaikan     |
| POST   | `/api/progress/next` | ✅   | Tandai modul selesai (idempoten)         |
| POST   | `/api/quiz/submit`   | ✅   | Submit skor kuis (dengan retry logic)    |
| GET    | `/api/leaderboard`   | ❌   | Top 10 user berdasarkan poin            |
| GET    | `/api/molecules`     | ❌   | Semua data referensi molekul            |

### Contoh Request

**Verifikasi Token:**
```bash
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{"idToken": "eyJhbGci..."}'
```

**Ambil Profil (Protected):**
```bash
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer eyJhbGci..."
```

**Submit Kuis (Protected):**
```bash
curl -X POST http://localhost:3000/api/quiz/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGci..." \
  -d '{"module_id": "abc123", "score": 85}'
```

---

## 🚂 Deploy ke Railway

### 1. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial backend setup"
git remote add origin https://github.com/username/bondlychem-backend.git
git push -u origin main
```

### 2. Setup di Railway

1. Buka [https://railway.app/](https://railway.app/) dan login.
2. Klik **"New Project"** → **"Deploy from GitHub repo"**.
3. Pilih repository `bondlychem-backend`.
4. Railway akan otomatis mendeteksi project Node.js.

### 3. Konfigurasi Environment Variables

Di Railway Dashboard → Project → **Variables**, tambahkan:

| Variable               | Value                                                       |
| ---------------------- | ----------------------------------------------------------- |
| `PORT`                 | `3000` (atau biarkan Railway mengatur otomatis)             |
| `ALLOWED_ORIGIN`       | URL frontend Anda (contoh: `https://bondlychem.netlify.app`)|
| `FIREBASE_PROJECT_ID`  | ID project Firebase Anda                                    |
| `FIREBASE_CLIENT_EMAIL`| Email service account Firebase                              |
| `FIREBASE_PRIVATE_KEY` | Seluruh private key (tanpa tanda kutip tambahan)            |

### 4. Konfigurasi Start Command

Railway biasanya otomatis menjalankan `npm start`. Pastikan di **Settings** → **Start Command**:

```
npm start
```

### 5. Jalankan Seeder (Opsional)

Gunakan Railway CLI atau jalankan lokal dengan env Railway:

```bash
# Lokal dengan env Railway
railway run npm run seed
```

---

## 🔒 Fitur Keamanan

- **CORS Whitelist**: Hanya origin yang terdaftar di `ALLOWED_ORIGIN` yang diizinkan.
- **Rate Limiting**: 
  - Global: 100 request / 15 menit.
  - Auth endpoints: 10 request / menit.
- **Firebase Token Verification**: Setiap request ke protected endpoint diverifikasi melalui Firebase Admin SDK.
- **Input Validation**: Menggunakan `express-validator` untuk validasi body request.
- **Global Error Handler**: Semua error yang tidak tertangkap dikembalikan dengan format JSON yang konsisten.

---

## 📝 Logika Bisnis Penting

### Idempotensi pada `POST /api/progress/next`
Jika user mencoba menyelesaikan modul yang sama dua kali, request kedua akan mengembalikan **sukses** tanpa menambahkan poin — mencegah eksploitasi poin.

### Retry Logic pada `POST /api/quiz/submit`
- **Percobaan pertama**: Skor dicatat. Poin diberikan jika skor ≥ 70.
- **Percobaan ulang**: Skor hanya diperbarui jika skor baru **lebih tinggi**. Poin **TIDAK** pernah diberikan lagi pada percobaan ulang.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (≥ 18)
- **Framework**: Express.js
- **Database**: Cloud Firestore (Firebase)
- **Auth**: Firebase Admin SDK
- **Validation**: express-validator
- **Security**: CORS, express-rate-limit
- **Deployment**: Railway
