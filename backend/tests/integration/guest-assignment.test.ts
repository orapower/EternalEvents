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

describe('Guest assignment and status flow', () => {
  it('add guests → assign to events → change status → dashboard counts update', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Alice', email: 'alice@example.com', password: 'password123',
      captchaToken: 'test-token',
    });
    const cookie = regRes.headers['set-cookie'] as unknown as string[];

    const wRes = await request(app).post('/api/weddings').set('Cookie', cookie)
      .send({ name: 'Test Wedding', weddingDate: '2027-09-15' });
    const weddingId = wRes.body.data.id;

    const eRes = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Ceremony', eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });
    const eventId = eRes.body.data.id;

    const g1Res = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
      .send({ name: 'Bob', invitedBy: 'bride' });
    const g2Res = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
      .send({ name: 'Carol', invitedBy: 'groom' });
    const guest1Id = g1Res.body.data.id;
    const guest2Id = g2Res.body.data.id;

    const inv1 = await request(app).post(`/api/weddings/${weddingId}/invitations`).set('Cookie', cookie)
      .send({ guestId: guest1Id, eventId });
    const inv2 = await request(app).post(`/api/weddings/${weddingId}/invitations`).set('Cookie', cookie)
      .send({ guestId: guest2Id, eventId });
    expect(inv1.body.data.status).toBe('newly_added');

    await request(app).put(`/api/weddings/${weddingId}/invitations/${inv1.body.data.id}`)
      .set('Cookie', cookie).send({ status: 'accepted' });
    await request(app).put(`/api/weddings/${weddingId}/invitations/${inv2.body.data.id}`)
      .set('Cookie', cookie).send({ status: 'declined' });

    const dashRes = await request(app).get(`/api/weddings/${weddingId}/dashboard`).set('Cookie', cookie);
    const event = dashRes.body.data[0];
    expect(event.counts.total).toBe(2);
    expect(event.counts.accepted).toBe(1);
    expect(event.counts.declined).toBe(1);
    expect(event.counts.newlyAdded).toBe(0);
  });
});
