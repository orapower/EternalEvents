import 'dotenv/config';
import request from 'supertest';
import app from '../../src/app';
import { sequelize, User } from '../../src/db';

beforeAll(async () => {
  await sequelize.authenticate();
});

beforeEach(async () => {
  await sequelize.query(
    'TRUNCATE TABLE notes, invitations, guests, events, wedding_users, weddings, users RESTART IDENTITY CASCADE'
  );
});

afterAll(async () => {
  await sequelize.close();
});

const registerPayload = {
  name: 'Alice Test',
  email: 'alice@example.com',
  password: 'password123',
  captchaToken: 'test-token',
};

describe('POST /api/auth/register', () => {
  it('returns 400 CAPTCHA_FAILED when captchaToken is missing', async () => {
    const { captchaToken: _, ...payloadWithoutToken } = registerPayload;
    const res = await request(app).post('/api/auth/register').send(payloadWithoutToken);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('CAPTCHA_FAILED');
  });

  it('returns 201 with user data and sets token cookie', async () => {
    const res = await request(app).post('/api/auth/register').send(registerPayload);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ name: 'Alice Test', email: 'alice@example.com' });
    expect(res.body.data).not.toHaveProperty('passwordHash');
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('returns 409 if email already registered', async () => {
    await request(app).post('/api/auth/register').send(registerPayload);
    const res = await request(app).post('/api/auth/register').send(registerPayload);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('returns 400 for invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 for password shorter than 8 chars', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, password: 'short' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(registerPayload);
  });

  it('returns 200 with user data and sets token cookie', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: registerPayload.email, password: registerPayload.password });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ email: registerPayload.email });
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('returns 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: registerPayload.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('returns 401 for unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('returns 401 when not authenticated', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns user data when authenticated', async () => {
    const loginRes = await request(app)
      .post('/api/auth/register')
      .send(registerPayload);
    const cookie = loginRes.headers['set-cookie'];

    const res = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(registerPayload.email);
  });
});

describe('POST /api/auth/refresh', () => {
  it('returns 200 and issues new access token cookie when refresh token is valid', async () => {
    const loginRes = await request(app).post('/api/auth/register').send(registerPayload);
    const cookies: string[] = Array.isArray(loginRes.headers['set-cookie'])
      ? loginRes.headers['set-cookie']
      : [loginRes.headers['set-cookie']];
    const refreshCookie = cookies.find((c: string) => c.startsWith('refreshToken='));
    expect(refreshCookie).toBeDefined();

    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', refreshCookie!);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ email: registerPayload.email });
    const setCookies: string[] = Array.isArray(res.headers['set-cookie'])
      ? res.headers['set-cookie']
      : [res.headers['set-cookie']];
    expect(setCookies.some((c: string) => c.startsWith('token='))).toBe(true);
  });

  it('returns 401 when no refresh token cookie is present', async () => {
    const res = await request(app).post('/api/auth/refresh');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 401 when refresh token is invalid', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', 'refreshToken=invalid.token.value; Path=/api/auth/refresh; HttpOnly');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});

describe('POST /api/auth/logout', () => {
  it('returns 204 and clears token cookie', async () => {
    const loginRes = await request(app)
      .post('/api/auth/register')
      .send(registerPayload);
    const cookie = loginRes.headers['set-cookie'];

    const res = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(res.status).toBe(204);
    const cookies = res.headers['set-cookie'] as unknown as string[] | string | undefined;
    const cookieArr = Array.isArray(cookies) ? cookies : cookies ? [cookies] : [];
    const clearedCookie = cookieArr.find((c: string) => c.startsWith('token=;'));
    expect(clearedCookie).toBeDefined();
  });
});
