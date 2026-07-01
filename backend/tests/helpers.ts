import 'dotenv/config';
import request from 'supertest';
import app from '../src/app';

export function getCookies(res: request.Response): string[] {
  const raw = res.headers['set-cookie'] as unknown;
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw as string];
}

export async function registerAndGetCookie(
  email = 'alice@example.com',
  name = 'Alice',
  password = 'password123'
): Promise<string[]> {
  const res = await request(app).post('/api/auth/register').send({ name, email, password, captchaToken: 'test-token' });
  return getCookies(res);
}

export async function loginAndGetCookie(
  email = 'alice@example.com',
  password = 'password123'
): Promise<string[]> {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return getCookies(res);
}
