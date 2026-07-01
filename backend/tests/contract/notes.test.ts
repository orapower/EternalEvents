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

async function setup() {
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Alice', email: 'alice@example.com', password: 'password123',
    captchaToken: 'test-token',
  });
  const cookie = regRes.headers['set-cookie'] as unknown as string[];
  const wRes = await request(app).post('/api/weddings').set('Cookie', cookie)
    .send({ name: 'Test Wedding', weddingDate: '2027-01-01' });
  return { cookie, weddingId: wRes.body.data.id };
}

const noteBody = JSON.stringify({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }] });

describe('POST /api/notes', () => {
  it('creates a note on a wedding', async () => {
    const { cookie, weddingId } = await setup();
    const res = await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'wedding', notableId: weddingId, body: noteBody });
    expect(res.status).toBe(201);
    expect(res.body.data.body).toBe(noteBody);
    expect(res.body.data.author).toBeDefined();
    expect(res.body.data.editedAt).toBeNull();
  });

  it('returns 401 without auth', async () => {
    const { weddingId } = await setup();
    const res = await request(app).post('/api/notes')
      .send({ notableType: 'wedding', notableId: weddingId, body: noteBody });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/notes', () => {
  it('returns notes in newest-first order', async () => {
    const { cookie, weddingId } = await setup();
    await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'wedding', notableId: weddingId, body: noteBody });
    await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'wedding', notableId: weddingId, body: 'second note' });

    const res = await request(app).get(`/api/notes?notableType=wedding&notableId=${weddingId}`)
      .set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(new Date(res.body.data[0].createdAt).getTime())
      .toBeGreaterThanOrEqual(new Date(res.body.data[1].createdAt).getTime());
  });
});

describe('PUT /api/notes/:noteId', () => {
  it('sets editedAt on first edit', async () => {
    const { cookie, weddingId } = await setup();
    const create = await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'wedding', notableId: weddingId, body: noteBody });
    const noteId = create.body.data.id;

    const res = await request(app).put(`/api/notes/${noteId}`).set('Cookie', cookie)
      .send({ body: 'updated body' });
    expect(res.status).toBe(200);
    expect(res.body.data.editedAt).not.toBeNull();
  });

  it('returns 403 if not the author', async () => {
    const { cookie, weddingId } = await setup();
    const create = await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'wedding', notableId: weddingId, body: noteBody });
    const noteId = create.body.data.id;

    await request(app).post('/api/auth/register').send({ name: 'Bob', email: 'bob@example.com', password: 'password123', captchaToken: 'test-token' });
    const bobLogin = await request(app).post('/api/auth/login').send({ email: 'bob@example.com', password: 'password123' });
    const bobCookie = bobLogin.headers['set-cookie'] as unknown as string[];

    const res = await request(app).put(`/api/notes/${noteId}`).set('Cookie', bobCookie)
      .send({ body: 'hacked' });
    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/notes/:noteId', () => {
  it('author can delete their note', async () => {
    const { cookie, weddingId } = await setup();
    const create = await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'wedding', notableId: weddingId, body: noteBody });
    const noteId = create.body.data.id;

    const res = await request(app).delete(`/api/notes/${noteId}`).set('Cookie', cookie);
    expect(res.status).toBe(204);
  });
});
