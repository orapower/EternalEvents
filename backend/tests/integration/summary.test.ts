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

describe('GET /api/weddings/:weddingId/summary — data correctness', () => {
  it('returns correct counts, invitation statuses, and notes for all entity types', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Alice', email: 'alice@example.com', password: 'password123',
      captchaToken: 'test-token',
    });
    const cookie = regRes.headers['set-cookie'] as unknown as string[];

    const wRes = await request(app).post('/api/weddings').set('Cookie', cookie)
      .send({ name: 'Test Wedding', weddingDate: '2027-09-15' });
    const weddingId = wRes.body.data.id;

    const e1Res = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Ceremony', eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });
    const e2Res = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Reception', eventDatetime: '2027-09-15T18:00:00Z', location: 'Hall' });
    const event1Id = e1Res.body.data.id;
    const event2Id = e2Res.body.data.id;

    const g1Res = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
      .send({ name: 'Bob', invitedBy: 'bride' });
    const g2Res = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
      .send({ name: 'Carol', invitedBy: 'groom' });
    const guest1Id = g1Res.body.data.id;
    const guest2Id = g2Res.body.data.id;

    const inv1Res = await request(app).post(`/api/weddings/${weddingId}/invitations`).set('Cookie', cookie)
      .send({ guestId: guest1Id, eventId: event1Id });
    const inv2Res = await request(app).post(`/api/weddings/${weddingId}/invitations`).set('Cookie', cookie)
      .send({ guestId: guest2Id, eventId: event1Id });
    await request(app).put(`/api/weddings/${weddingId}/invitations/${inv1Res.body.data.id}`)
      .set('Cookie', cookie).send({ status: 'accepted' });
    await request(app).put(`/api/weddings/${weddingId}/invitations/${inv2Res.body.data.id}`)
      .set('Cookie', cookie).send({ status: 'declined' });

    await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'event', notableId: event1Id, body: 'Ceremony note' });
    await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'guest', notableId: guest1Id, body: 'Bob note' });
    await request(app).post('/api/notes').set('Cookie', cookie)
      .send({ notableType: 'wedding', notableId: weddingId, body: 'Wedding note' });

    const res = await request(app).get(`/api/weddings/${weddingId}/summary`).set('Cookie', cookie);
    expect(res.status).toBe(200);

    const { events, guests, weddingNotes } = res.body.data;

    expect(events).toHaveLength(2);
    const ceremony = events.find((e: any) => e.name === 'Ceremony');
    expect(ceremony.counts.total).toBe(2);
    expect(ceremony.counts.accepted).toBe(1);
    expect(ceremony.counts.declined).toBe(1);
    expect(ceremony.notes).toHaveLength(1);
    expect(ceremony.notes[0].body).toBe('Ceremony note');

    const reception = events.find((e: any) => e.name === 'Reception');
    expect(reception.counts.total).toBe(0);
    expect(reception.notes).toHaveLength(0);

    expect(guests).toHaveLength(2);
    const bob = guests.find((g: any) => g.name === 'Bob');
    expect(bob.invitations).toHaveLength(1);
    expect(bob.invitations[0].eventName).toBe('Ceremony');
    expect(bob.invitations[0].status).toBe('accepted');
    expect(bob.notes).toHaveLength(1);
    expect(bob.notes[0].body).toBe('Bob note');

    const carol = guests.find((g: any) => g.name === 'Carol');
    expect(carol.invitations).toHaveLength(1);
    expect(carol.invitations[0].status).toBe('declined');
    expect(carol.notes).toHaveLength(0);

    expect(weddingNotes).toHaveLength(1);
    expect(weddingNotes[0].body).toBe('Wedding note');
  });

  it('returns events ordered by eventDatetime ascending', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Alice', email: 'alice@example.com', password: 'password123',
      captchaToken: 'test-token',
    });
    const cookie = regRes.headers['set-cookie'] as unknown as string[];

    const wRes = await request(app).post('/api/weddings').set('Cookie', cookie)
      .send({ name: 'Test Wedding', weddingDate: '2027-09-15' });
    const weddingId = wRes.body.data.id;

    await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Reception', eventDatetime: '2027-09-15T18:00:00Z', location: 'Hall' });
    await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Ceremony', eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });

    const res = await request(app).get(`/api/weddings/${weddingId}/summary`).set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data.events[0].name).toBe('Ceremony');
    expect(res.body.data.events[1].name).toBe('Reception');
  });
});
