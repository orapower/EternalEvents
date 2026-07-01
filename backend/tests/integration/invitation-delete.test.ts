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
  const weddingId = wRes.body.data.id;

  const e1 = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
    .send({ name: 'Ceremony', eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });
  const e2 = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
    .send({ name: 'Reception', eventDatetime: '2027-09-15T18:00:00Z', location: 'Hall' });
  const g1 = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
    .send({ name: 'Bob', invitedBy: 'bride' });
  const g2 = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
    .send({ name: 'Carol', invitedBy: 'groom' });

  return {
    cookie, weddingId,
    eventId1: e1.body.data.id, eventId2: e2.body.data.id,
    guestId1: g1.body.data.id, guestId2: g2.body.data.id,
  };
}

describe('Bulk guest delete removes all assignments, guest and events persist', () => {
  it('deletes all invitations for a guest leaving guest and events intact', async () => {
    const { cookie, weddingId, eventId1, eventId2, guestId1, guestId2 } = await setup();

    // Assign guest1 to both events, guest2 to event1
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId: guestId1, eventId: eventId1 });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId: guestId1, eventId: eventId2 });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId: guestId2, eventId: eventId1 });

    // Remove guest1 from all events
    const del = await request(app)
      .delete(`/api/weddings/${weddingId}/guests/${guestId1}/invitations`)
      .set('Cookie', cookie);
    expect(del.status).toBe(204);

    // guest1 has no invitations
    const g1invites = await request(app)
      .get(`/api/weddings/${weddingId}/invitations?guestId=${guestId1}`)
      .set('Cookie', cookie);
    expect(g1invites.body.data).toHaveLength(0);

    // guest2's invitation is untouched
    const g2invites = await request(app)
      .get(`/api/weddings/${weddingId}/invitations?guestId=${guestId2}`)
      .set('Cookie', cookie);
    expect(g2invites.body.data).toHaveLength(1);

    // guest1 record still exists
    const guest = await request(app)
      .get(`/api/weddings/${weddingId}/guests/${guestId1}`)
      .set('Cookie', cookie);
    expect(guest.status).toBe(200);

    // both events still exist
    const events = await request(app)
      .get(`/api/weddings/${weddingId}/events`)
      .set('Cookie', cookie);
    expect(events.body.data).toHaveLength(2);
  });
});

describe('Bulk event delete removes all assignments, event and guests persist', () => {
  it('deletes all invitations for an event leaving event and guests intact', async () => {
    const { cookie, weddingId, eventId1, eventId2, guestId1, guestId2 } = await setup();

    // Assign both guests to event1, guest1 also to event2
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId: guestId1, eventId: eventId1 });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId: guestId2, eventId: eventId1 });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId: guestId1, eventId: eventId2 });

    // Remove all guests from event1
    const del = await request(app)
      .delete(`/api/weddings/${weddingId}/events/${eventId1}/invitations`)
      .set('Cookie', cookie);
    expect(del.status).toBe(204);

    // event1 has no invitations
    const e1invites = await request(app)
      .get(`/api/weddings/${weddingId}/invitations?eventId=${eventId1}`)
      .set('Cookie', cookie);
    expect(e1invites.body.data).toHaveLength(0);

    // guest1's event2 invitation is untouched
    const g1invites = await request(app)
      .get(`/api/weddings/${weddingId}/invitations?guestId=${guestId1}`)
      .set('Cookie', cookie);
    expect(g1invites.body.data).toHaveLength(1);
    expect(g1invites.body.data[0].eventId).toBe(eventId2);

    // both guests still exist
    const guests = await request(app)
      .get(`/api/weddings/${weddingId}/guests`)
      .set('Cookie', cookie);
    expect(guests.body.data).toHaveLength(2);

    // event1 still exists
    const event = await request(app)
      .get(`/api/weddings/${weddingId}/events/${eventId1}`)
      .set('Cookie', cookie);
    expect(event.status).toBe(200);
  });
});
