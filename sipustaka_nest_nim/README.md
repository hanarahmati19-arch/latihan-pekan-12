# SiPustaka NestJS

REST API SiPustaka yang kompatibel dengan aplikasi React SiPustaka.
API menggunakan prefix `/api`, CORS untuk `http://localhost:5173`, JWT,
bcrypt, TypeORM/MySQL, dan upload sampul.

## Setup

1. Buat database MySQL `sipustaka_nest` dan `sipustaka_nest_test`.
2. Salin `.env.example` menjadi `.env` dan sesuaikan kredensial database.
3. Jalankan:

```bash
npm install
npm run start:dev
```

API berjalan di `http://localhost:3000/api`.

Pada aplikasi React SiPustaka, setel:

```env
VITE_API_URL=http://localhost:3000/api
```

## Endpoint utama

- `POST /api/register`
- `POST /api/login`
- `GET /api/me`
- `POST /api/logout`
- `GET /api/books`
- `GET /api/books/:id`
- `GET /api/books/:id/cover`
- `POST /api/books`
- `PUT|PATCH /api/books/:id`
- `DELETE /api/books/:id`
- `GET /api/loans`
- `POST /api/loans`
- `GET /api/loans/:id`
- `PUT|PATCH /api/loans/:id`
- `DELETE /api/loans/:id`

Endpoint buku publik adalah daftar, detail, dan sampul. Endpoint lain
memerlukan header `Authorization: Bearer <token>`.

## Sampul

Kirim file melalui multipart field `cover`. Format yang diterima adalah
`jpg`, `jpeg`, dan `png`, dengan ukuran maksimum 2 MB.

## Pengujian

```bash
npm run build
npm run lint
npm test
npm run test:e2e
```

E2E menguji validasi 422, autentikasi 401, resource 404, konflik 409,
otorisasi pemilik 403, serta upload sampul.
