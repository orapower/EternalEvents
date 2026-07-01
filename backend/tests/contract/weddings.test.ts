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

async function registerAndLogin(email = 'alice@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Alice', email, password: 'password123',
    captchaToken: 'test-token',
  });
  return res.headers['set-cookie'] as unknown as string[];
}

const weddingPayload = {
  name: 'Smith–Jones Wedding',
  weddingDate: '2027-09-15',
  description: 'A garden ceremony',
};

describe('GET /api/weddings', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/weddings');
    expect(res.status).toBe(401);
  });

  it('returns empty array when no weddings', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app).get('/api/weddings').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });
});

describe('POST /api/weddings', () => {
  it('creates a wedding with description', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app).post('/api/weddings').set('Cookie', cookie).send(weddingPayload);
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe(weddingPayload.name);
    expect(res.body.data.description).toBe('A garden ceremony');
    expect(res.body.data.isOwner).toBe(true);
    expect(res.body.data.guestCount).toBe(0);
  });

  it('returns 400 when name missing', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app).post('/api/weddings').set('Cookie', cookie)
      .send({ weddingDate: '2027-09-15' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/weddings/:weddingId', () => {
  it('returns wedding with editors array', async () => {
    const cookie = await registerAndLogin();
    const create = await request(app).post('/api/weddings').set('Cookie', cookie).send(weddingPayload);
    const id = create.body.data.id;

    const res = await request(app).get(`/api/weddings/${id}`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data.editors).toHaveLength(1);
    expect(res.body.data.editors[0].isOwner).toBe(true);
  });

  it('returns 404 for another user\'s wedding', async () => {
    const cookieA = await registerAndLogin('a@example.com');
    const cookieB = await registerAndLogin('b@example.com');
    const create = await request(app).post('/api/weddings').set('Cookie', cookieA).send(weddingPayload);
    const id = create.body.data.id;

    const res = await request(app).get(`/api/weddings/${id}`).set('Cookie', cookieB);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/weddings/:weddingId', () => {
  it('updates name and description', async () => {
    const cookie = await registerAndLogin();
    const create = await request(app).post('/api/weddings').set('Cookie', cookie).send(weddingPayload);
    const id = create.body.data.id;

    const res = await request(app).put(`/api/weddings/${id}`).set('Cookie', cookie)
      .send({ name: 'Updated Name', description: 'Updated desc' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated Name');
    expect(res.body.data.description).toBe('Updated desc');
  });
});

describe('DELETE /api/weddings/:weddingId', () => {
  it('returns 204 for owner', async () => {
    const cookie = await registerAndLogin();
    const create = await request(app).post('/api/weddings').set('Cookie', cookie).send(weddingPayload);
    const id = create.body.data.id;

    const res = await request(app).delete(`/api/weddings/${id}`).set('Cookie', cookie);
    expect(res.status).toBe(204);
  });
});

describe('GET /api/weddings/:weddingId/dashboard', () => {
  it('returns events array with zero counts initially', async () => {
    const cookie = await registerAndLogin();
    const create = await request(app).post('/api/weddings').set('Cookie', cookie).send(weddingPayload);
    const id = create.body.data.id;

    await request(app).post(`/api/weddings/${id}/events`).set('Cookie', cookie)
      .send({ name: 'Ceremony', eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });

    const res = await request(app).get(`/api/weddings/${id}/dashboard`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].counts.total).toBe(0);
  });
});

describe('GET /api/weddings/:weddingId/summary', () => {
  it('returns 200 with events, guests, and weddingNotes arrays', async () => {
    const cookie = await registerAndLogin();
    const create = await request(app).post('/api/weddings').set('Cookie', cookie).send(weddingPayload);
    const id = create.body.data.id;

    const res = await request(app).get(`/api/weddings/${id}/summary`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('events');
    expect(res.body.data).toHaveProperty('guests');
    expect(res.body.data).toHaveProperty('weddingNotes');
    expect(Array.isArray(res.body.data.events)).toBe(true);
    expect(Array.isArray(res.body.data.guests)).toBe(true);
    expect(Array.isArray(res.body.data.weddingNotes)).toBe(true);
  });

  it('returns 404 for a wedding the caller does not belong to', async () => {
    const cookieA = await registerAndLogin('a@example.com');
    const cookieB = await registerAndLogin('b@example.com');
    const create = await request(app).post('/api/weddings').set('Cookie', cookieA).send(weddingPayload);
    const id = create.body.data.id;

    const res = await request(app).get(`/api/weddings/${id}/summary`).set('Cookie', cookieB);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/weddings/:weddingId/users', () => {
  it('adds a collaborator by email', async () => {
    const cookieA = await registerAndLogin('a@example.com');
    await request(app).post('/api/auth/register').send({ name: 'Bob', email: 'bob@example.com', password: 'password123', captchaToken: 'test-token' });

    const create = await request(app).post('/api/weddings').set('Cookie', cookieA).send(weddingPayload);
    const id = create.body.data.id;

    const res = await request(app).post(`/api/weddings/${id}/users`).set('Cookie', cookieA)
      .send({ email: 'bob@example.com' });
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('bob@example.com');
    expect(res.body.data.isOwner).toBe(false);
  });
});
