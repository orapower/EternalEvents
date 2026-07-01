import 'dotenv/config';
import request from 'supertest';
import app from '../../src/app';
import { sequelize } from '../../src/db';

beforeAll(async () => { await sequelize.authenticate(); });

beforeEach(async () => {
  await sequelize.query(
    'TRUNCATE TABLE notes, invitations, guests, events, wedding_users, weddings, users RESTART IDENTITY CASCADE'
  );
});

afterAll(async () => { await sequelize.close(); });

const tiptapBody = JSON.stringify({ type: 'doc', content: [] });

describe('Notes CRUD flow', () => {
  it('create note → editedAt null → edit → editedAt set → non-author 403', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Alice', email: 'alice@example.com', password: 'password123',
      captchaToken: 'test-token',
    });
    const cookieA = regRes.headers['set-cookie'] as unknown as string[];

    const wRes = await request(app).post('/api/weddings').set('Cookie', cookieA)
      .send({ name: 'Test Wedding', weddingDate: '2027-09-15' });
    const weddingId = wRes.body.data.id;

    const noteRes = await request(app).post('/api/notes').set('Cookie', cookieA)
      .send({ notableType: 'wedding', notableId: weddingId, body: tiptapBody });
    expect(noteRes.status).toBe(201);
    expect(noteRes.body.data.editedAt).toBeNull();
    const noteId = noteRes.body.data.id;

    const editRes = await request(app).put(`/api/notes/${noteId}`).set('Cookie', cookieA)
      .send({ body: 'updated' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.data.editedAt).not.toBeNull();

    const bRes = await request(app).post('/api/auth/register').send({
      name: 'Bob', email: 'bob@example.com', password: 'password123',
      captchaToken: 'test-token',
    });
    const cookieB = bRes.headers['set-cookie'] as unknown as string[];

    const forbidRes = await request(app).put(`/api/notes/${noteId}`).set('Cookie', cookieB)
      .send({ body: 'hacked' });
    expect(forbidRes.status).toBe(403);

    const delRes = await request(app).delete(`/api/notes/${noteId}`).set('Cookie', cookieA);
    expect(delRes.status).toBe(204);
  });
});
