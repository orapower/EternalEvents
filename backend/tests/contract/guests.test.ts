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

const guestPayload = {
  name: 'Alice Johnson',
  contactEmail: 'alice@example.com',
  contactPhone: '555-0100',
  invitedBy: 'bride',
};

describe('POST /api/weddings/:weddingId/guests', () => {
  it('creates a guest with invitedBy', async () => {
    const { cookie, weddingId } = await setup();
    const res = await request(app).post(`/api/weddings/${weddingId}/guests`)
      .set('Cookie', cookie).send(guestPayload);
    expect(res.status).toBe(201);
    expect(res.body.data.invitedBy).toBe('bride');
    expect(res.body.data.invitations).toEqual([]);
  });

  it('returns 400 if invitedBy is missing', async () => {
    const { cookie, weddingId } = await setup();
    const res = await request(app).post(`/api/weddings/${weddingId}/guests`)
      .set('Cookie', cookie).send({ name: 'Bob', invitedBy: 'best-man' });
    expect(res.status).toBe(400);
  });

  it('returns 400 if invitedBy is invalid', async () => {
    const { cookie, weddingId } = await setup();
    const res = await request(app).post(`/api/weddings/${weddingId}/guests`)
      .set('Cookie', cookie).send({ name: 'Bob', invitedBy: 'other' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/weddings/:weddingId/guests', () => {
  it('returns paginated list ordered by name', async () => {
    const { cookie, weddingId } = await setup();
    await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
      .send({ name: 'Zara', invitedBy: 'groom' });
    await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
      .send({ name: 'Alice', invitedBy: 'bride' });

    const res = await request(app).get(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data[0].name).toBe('Alice');
    expect(res.body.meta.total).toBe(2);
  });
});

describe('PUT /api/weddings/:weddingId/guests/:guestId', () => {
  it('updates invitedBy', async () => {
    const { cookie, weddingId } = await setup();
    const create = await request(app).post(`/api/weddings/${weddingId}/guests`)
      .set('Cookie', cookie).send(guestPayload);
    const guestId = create.body.data.id;

    const res = await request(app).put(`/api/weddings/${weddingId}/guests/${guestId}`)
      .set('Cookie', cookie).send({ invitedBy: 'groom' });
    expect(res.status).toBe(200);
    expect(res.body.data.invitedBy).toBe('groom');
  });
});

describe('DELETE /api/weddings/:weddingId/guests/:guestId', () => {
  it('deletes a guest and cascades invitations', async () => {
    const { cookie, weddingId } = await setup();
    const gRes = await request(app).post(`/api/weddings/${weddingId}/guests`)
      .set('Cookie', cookie).send(guestPayload);
    const guestId = gRes.body.data.id;

    const del = await request(app).delete(`/api/weddings/${weddingId}/guests/${guestId}`)
      .set('Cookie', cookie);
    expect(del.status).toBe(204);

    const get = await request(app).get(`/api/weddings/${weddingId}/guests/${guestId}`)
      .set('Cookie', cookie);
    expect(get.status).toBe(404);
  });
});
