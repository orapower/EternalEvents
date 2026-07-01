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

  const eRes = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
    .send({ name: 'Ceremony', eventDatetime: '2027-09-15T15:00:00Z', location: 'Church' });
  const gRes = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
    .send({ name: 'Bob', invitedBy: 'bride' });

  return { cookie, weddingId, eventId: eRes.body.data.id, guestId: gRes.body.data.id };
}

describe('POST /api/weddings/:weddingId/invitations', () => {
  it('assigns guest to event with newly_added status', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    const res = await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('newly_added');
  });

  it('returns 409 on duplicate assignment', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    const res = await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });
});

describe('PUT /api/weddings/:weddingId/invitations/:invitationId', () => {
  it('updates status to any valid value', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    const inv = await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    const invitationId = inv.body.data.id;

    for (const status of ['invited', 'accepted', 'declined', 'newly_added']) {
      const res = await request(app)
        .put(`/api/weddings/${weddingId}/invitations/${invitationId}`)
        .set('Cookie', cookie).send({ status });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(status);
    }
  });
});

describe('DELETE /api/weddings/:weddingId/invitations/:invitationId', () => {
  it('removes assignment but guest remains', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    const inv = await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    const invitationId = inv.body.data.id;

    const del = await request(app)
      .delete(`/api/weddings/${weddingId}/invitations/${invitationId}`)
      .set('Cookie', cookie);
    expect(del.status).toBe(204);

    const guest = await request(app)
      .get(`/api/weddings/${weddingId}/guests/${guestId}`)
      .set('Cookie', cookie);
    expect(guest.status).toBe(200);
  });

  it('returns 404 on second delete of same invitation', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    const inv = await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    const invitationId = inv.body.data.id;

    await request(app)
      .delete(`/api/weddings/${weddingId}/invitations/${invitationId}`)
      .set('Cookie', cookie);

    const second = await request(app)
      .delete(`/api/weddings/${weddingId}/invitations/${invitationId}`)
      .set('Cookie', cookie);
    expect(second.status).toBe(404);
    expect(second.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 404 when invitationId belongs to a different wedding', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    const inv = await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    const invitationId = inv.body.data.id;

    // Create a second user with their own wedding
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Eve', email: 'eve@example.com', password: 'password123',
      captchaToken: 'test-token',
    });
    const cookie2 = reg2.headers['set-cookie'] as unknown as string[];
    const w2 = await request(app).post('/api/weddings').set('Cookie', cookie2)
      .send({ name: 'Other Wedding', weddingDate: '2027-06-01' });
    const weddingId2 = w2.body.data.id;

    const res = await request(app)
      .delete(`/api/weddings/${weddingId2}/invitations/${invitationId}`)
      .set('Cookie', cookie2);
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/weddings/:weddingId/guests/:guestId/invitations', () => {
  it('removes all invitations for a guest and returns 204', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    // Add a second event and assign the guest to both
    const e2 = await request(app).post(`/api/weddings/${weddingId}/events`).set('Cookie', cookie)
      .send({ name: 'Reception', eventDatetime: '2027-09-15T18:00:00Z', location: 'Hall' });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId: e2.body.data.id });

    const res = await request(app)
      .delete(`/api/weddings/${weddingId}/guests/${guestId}/invitations`)
      .set('Cookie', cookie);
    expect(res.status).toBe(204);

    const list = await request(app)
      .get(`/api/weddings/${weddingId}/invitations?guestId=${guestId}`)
      .set('Cookie', cookie);
    expect(list.body.data).toHaveLength(0);

    // Guest still exists
    const guest = await request(app)
      .get(`/api/weddings/${weddingId}/guests/${guestId}`)
      .set('Cookie', cookie);
    expect(guest.status).toBe(200);
  });

  it('returns 204 (no-op) when guest has no invitations', async () => {
    const { cookie, weddingId, guestId } = await setup();
    const res = await request(app)
      .delete(`/api/weddings/${weddingId}/guests/${guestId}/invitations`)
      .set('Cookie', cookie);
    expect(res.status).toBe(204);
  });

  it('returns 404 when guestId does not belong to this wedding', async () => {
    const { cookie, weddingId } = await setup();
    const fakeGuestId = '00000000-0000-0000-0000-000000000000';
    const res = await request(app)
      .delete(`/api/weddings/${weddingId}/guests/${fakeGuestId}/invitations`)
      .set('Cookie', cookie);
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/weddings/:weddingId/events/:eventId/invitations', () => {
  it('removes all invitations for an event and returns 204', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    const g2 = await request(app).post(`/api/weddings/${weddingId}/guests`).set('Cookie', cookie)
      .send({ name: 'Carol', invitedBy: 'groom' });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId: g2.body.data.id, eventId });

    const res = await request(app)
      .delete(`/api/weddings/${weddingId}/events/${eventId}/invitations`)
      .set('Cookie', cookie);
    expect(res.status).toBe(204);

    const list = await request(app)
      .get(`/api/weddings/${weddingId}/invitations?eventId=${eventId}`)
      .set('Cookie', cookie);
    expect(list.body.data).toHaveLength(0);

    // Guests still exist
    const guests = await request(app)
      .get(`/api/weddings/${weddingId}/guests`)
      .set('Cookie', cookie);
    expect(guests.body.data.length).toBeGreaterThanOrEqual(2);
  });

  it('returns 204 (no-op) when event has no invitations', async () => {
    const { cookie, weddingId, eventId } = await setup();
    const res = await request(app)
      .delete(`/api/weddings/${weddingId}/events/${eventId}/invitations`)
      .set('Cookie', cookie);
    expect(res.status).toBe(204);
  });

  it('returns 404 when eventId does not belong to this wedding', async () => {
    const { cookie, weddingId } = await setup();
    const fakeEventId = '00000000-0000-0000-0000-000000000000';
    const res = await request(app)
      .delete(`/api/weddings/${weddingId}/events/${fakeEventId}/invitations`)
      .set('Cookie', cookie);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/weddings/:weddingId/invitations', () => {
  it('filters by status', async () => {
    const { cookie, weddingId, eventId, guestId } = await setup();
    const inv = await request(app).post(`/api/weddings/${weddingId}/invitations`)
      .set('Cookie', cookie).send({ guestId, eventId });
    await request(app).put(`/api/weddings/${weddingId}/invitations/${inv.body.data.id}`)
      .set('Cookie', cookie).send({ status: 'accepted' });

    const res = await request(app)
      .get(`/api/weddings/${weddingId}/invitations?status=accepted`)
      .set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });
});
