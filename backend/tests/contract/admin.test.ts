import 'dotenv/config';
import request from 'supertest';
import app from '../../src/app';
import { sequelize, User } from '../../src/db';

beforeAll(async () => { await sequelize.authenticate(); });

beforeEach(async () => {
  await sequelize.query(
    'TRUNCATE TABLE notes, invitations, guests, events, wedding_users, weddings, users RESTART IDENTITY CASCADE'
  );
});

afterAll(async () => { await sequelize.close(); });

async function createAdmin() {
  await request(app).post('/api/auth/register').send({
    name: 'Admin', email: 'admin@example.com', password: 'password123',
    captchaToken: 'test-token',
  });
  await User.update({ role: 'admin' }, { where: { email: 'admin@example.com' } });
  const login = await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: 'password123' });
  return login.headers['set-cookie'] as unknown as string[];
}

async function createEditor() {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Editor', email: 'editor@example.com', password: 'password123',
    captchaToken: 'test-token',
  });
  return res.headers['set-cookie'] as unknown as string[];
}

describe('Admin route authorization', () => {
  it('returns 403 for non-admin user on all admin routes', async () => {
    const cookie = await createEditor();
    const routes = [
      ['GET', '/api/admin/weddings'],
      ['GET', '/api/admin/users'],
    ];
    for (const [method, path] of routes) {
      const res = await (request(app) as any)[method.toLowerCase()](path).set('Cookie', cookie);
      expect(res.status).toBe(403);
    }
  });
});

describe('GET /api/admin/weddings', () => {
  it('returns all weddings with pagination', async () => {
    const adminCookie = await createAdmin();
    const editorCookie = await createEditor();

    await request(app).post('/api/weddings').set('Cookie', editorCookie)
      .send({ name: 'Wedding A', weddingDate: '2027-01-01' });

    const res = await request(app).get('/api/admin/weddings').set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
  });
});

describe('GET /api/admin/users', () => {
  it('returns all users', async () => {
    const adminCookie = await createAdmin();
    await createEditor();

    const res = await request(app).get('/api/admin/users').set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(2);
  });
});

describe('PATCH /api/admin/users/:userId', () => {
  it('updates user role', async () => {
    const adminCookie = await createAdmin();
    const editorCookie = await createEditor();

    const meRes = await request(app).get('/api/auth/me').set('Cookie', editorCookie);
    const editorId = meRes.body.data.id;

    const res = await request(app).patch(`/api/admin/users/${editorId}`).set('Cookie', adminCookie)
      .send({ role: 'admin' });
    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe('admin');
  });

  it('prevents admin from demoting themselves', async () => {
    const adminCookie = await createAdmin();
    const meRes = await request(app).get('/api/auth/me').set('Cookie', adminCookie);
    const adminId = meRes.body.data.id;

    const res = await request(app).patch(`/api/admin/users/${adminId}`).set('Cookie', adminCookie)
      .send({ role: 'editor' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });
});
