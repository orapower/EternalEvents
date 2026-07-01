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

describe('Wedding setup flow', () => {
  it('register → create wedding → add 2 events → dashboard shows both with 0 counts', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Alice', email: 'alice@example.com', password: 'password123',
      captchaToken: 'test-token',
    });
    const cookie = regRes.headers['set-cookie'] as unknown as string[];

    const wRes = await request(app).post('/api/weddings').set('Cookie', cookie)
      .send({ name: 'Alice & Bob Wedding', weddingDate: '2027-09-15', description: 'Garden wedding' });
    expect(wRes.status).toBe(201);
    const weddingId = wRes.body.data.id;

    const e1Res = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Ceremony', eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });
    const e2Res = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Reception', eventDatetime: '2027-09-15T18:00:00Z', location: 'Ballroom' });
    expect(e1Res.status).toBe(201);
    expect(e2Res.status).toBe(201);

    const dashRes = await request(app).get(`/api/weddings/${weddingId}/dashboard`).set('Cookie', cookie);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data).toHaveLength(2);
    dashRes.body.data.forEach((e: any) => {
      expect(e.counts.total).toBe(0);
      expect(e.counts.accepted).toBe(0);
    });
  });
});
