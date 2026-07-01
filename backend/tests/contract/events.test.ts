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

const eventPayload = {
  name: 'Ceremony',
  eventDatetime: '2027-09-15T15:00:00Z',
  location: 'St. Mary\'s Church',
};

describe('GET /api/weddings/:weddingId/events', () => {
  it('returns empty array initially', async () => {
    const { cookie, weddingId } = await setup();
    const res = await request(app).get(`/api/weddings/${weddingId}/events`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('returns events ordered by datetime', async () => {
    const { cookie, weddingId } = await setup();
    await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Reception', eventDatetime: '2027-09-15T18:00:00Z', location: 'Ballroom' });
    await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send(eventPayload);

    const res = await request(app).get(`/api/weddings/${weddingId}/events`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0].name).toBe('Ceremony');
  });
});

describe('POST /api/weddings/:weddingId/events', () => {
  it('creates an event and returns 201', async () => {
    const { cookie, weddingId } = await setup();
    const res = await request(app).post(`/api/weddings/${weddingId}/events`)
      .set('Cookie', cookie).send(eventPayload);
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Ceremony');
    expect(res.body.data.location).toBe("St. Mary's Church");
  });

  it('returns 400 when name is missing', async () => {
    const { cookie, weddingId } = await setup();
    const res = await request(app).post(`/api/weddings/${weddingId}/events`)
      .set('Cookie', cookie).send({ eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/weddings/:weddingId/events/:eventId', () => {
  it('updates an event', async () => {
    const { cookie, weddingId } = await setup();
    const create = await request(app).post(`/api/weddings/${weddingId}/events`)
      .set('Cookie', cookie).send(eventPayload);
    const eventId = create.body.data.id;

    const res = await request(app).put(`/api/weddings/${weddingId}/events/${eventId}`)
      .set('Cookie', cookie).send({ name: 'Updated Ceremony' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated Ceremony');
  });
});

describe('DELETE /api/weddings/:weddingId/events/:eventId', () => {
  it('deletes an event', async () => {
    const { cookie, weddingId } = await setup();
    const create = await request(app).post(`/api/weddings/${weddingId}/events`)
      .set('Cookie', cookie).send(eventPayload);
    const eventId = create.body.data.id;

    const del = await request(app).delete(`/api/weddings/${weddingId}/events/${eventId}`)
      .set('Cookie', cookie);
    expect(del.status).toBe(204);

    const get = await request(app).get(`/api/weddings/${weddingId}/events/${eventId}`)
      .set('Cookie', cookie);
    expect(get.status).toBe(404);
  });
});
