import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';

describe('SiPustaka API (e2e)', () => {
    let app: INestApplication;
    let dataSource: DataSource;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        configureApp(app);
        await app.init();
        dataSource = app.get(DataSource);
    });

    beforeEach(async () => {
        await dataSource.synchronize(true);
    });

    afterAll(async () => {
        await app.close();
    });

    it('returns 422 with a message and errors for invalid input', async () => {
        const response = await request(app.getHttpServer())
            .post('/api/register')
            .send({
                name: '',
                email: 'bad',
                password: '123',
            })
            .expect(422);

        expect(response.body.message).toBe('Validasi gagal');
        expect(response.body.errors).toHaveProperty('email');
        expect(response.body.errors).toHaveProperty('password');
    });

    it('returns 401 for protected routes without a token', async () => {
        const response = await request(app.getHttpServer())
            .post('/api/books')
            .send({})
            .expect(401);

        expect(response.body).toEqual({ message: 'Token tidak ditemukan' });
    });

    it('returns 404 for a missing book', async () => {
        const response = await request(app.getHttpServer())
            .get('/api/books/999999')
            .expect(404);

        expect(response.body).toEqual({ message: 'Buku tidak ditemukan' });
    });

    it('returns 409 when deleting a book that has loans', async () => {
        const token = await registerAndLogin('owner@example.com');
        const book = await createBook(token);
        await createLoan(token, book.id);

        const response = await request(app.getHttpServer())
            .delete(`/api/books/${book.id}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(409);

        expect(response.body).toEqual({
            message: 'Buku tidak bisa dihapus karena memiliki data peminjaman',
        });
    });

    it('returns 403 when another user deletes a loan', async () => {
        const ownerToken = await registerAndLogin('owner@example.com');
        const otherToken = await registerAndLogin('other@example.com');
        const book = await createBook(ownerToken);
        const loan = await createLoan(ownerToken, book.id);

        const response = await request(app.getHttpServer())
            .delete(`/api/loans/${loan.id}`)
            .set('Authorization', `Bearer ${otherToken}`)
            .expect(403);

        expect(response.body).toEqual({
            message: 'Anda tidak berhak mengakses peminjaman ini',
        });
    });

    it('uploads and serves a public PNG cover', async () => {
        const token = await registerAndLogin('cover@example.com');
        const png = Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
            'base64',
        );

        const createResponse = await request(app.getHttpServer())
            .post('/api/books')
            .set('Authorization', `Bearer ${token}`)
            .field('judul', 'Covered Book')
            .field('penulis', 'Tester')
            .field('penerbit', 'Penerbit')
            .field('tahun_terbit', '2026')
            .field('stok', '2')
            .attach('cover', png, {
                filename: 'cover.png',
                contentType: 'image/png',
            })
            .expect(201);

        expect(createResponse.body.data.cover_url).toMatch(
            /\/api\/books\/\d+\/cover$/,
        );

        await request(app.getHttpServer())
            .get(`/api/books/${createResponse.body.data.id}/cover`)
            .expect('Content-Type', /image\/png/)
            .expect(200);
    });

    async function registerAndLogin(email: string): Promise<string> {
        await request(app.getHttpServer())
            .post('/api/register')
            .send({
                name: 'Test User',
                email,
                password: 'password123',
                password_confirmation: 'password123',
            })
            .expect(201);

        const loginResponse = await request(app.getHttpServer())
            .post('/api/login')
            .send({ email, password: 'password123' })
            .expect(200);

        return loginResponse.body.data.token as string;
    }

    async function createBook(token: string): Promise<{ id: number }> {
        const response = await request(app.getHttpServer())
            .post('/api/books')
            .set('Authorization', `Bearer ${token}`)
            .send({
                judul: 'Test Book',
                penulis: 'Tester',
                penerbit: 'Penerbit',
                tahun_terbit: 2026,
                stok: 3,
            })
            .expect(201);

        return response.body.data as { id: number };
    }

    async function createLoan(
        token: string,
        bookId: number,
    ): Promise<{ id: number }> {
        const response = await request(app.getHttpServer())
            .post('/api/loans')
            .set('Authorization', `Bearer ${token}`)
            .send({
                book_id: bookId,
                tanggal_pinjam: '2026-12-11',
                tanggal_kembali: '2026-12-12',
                status: 'Dipinjam',
            })
            .expect(201);

        return response.body.data as { id: number };
    }
});
