import { Request, Response, NextFunction } from 'express';

export async function verifyCaptcha(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.body?.captchaToken;

  if (!token) {
    res.status(400).json({ error: { code: 'CAPTCHA_FAILED', message: 'Security check failed. Please try again.' } });
    return;
  }

  try {
    const body = new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY ?? '',
      response: token,
    });
    const cfRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const data = await cfRes.json() as { success: boolean };
    if (!data.success) {
      res.status(400).json({ error: { code: 'CAPTCHA_FAILED', message: 'Security check failed. Please try again.' } });
      return;
    }
    next();
  } catch {
    res.status(503).json({ error: { code: 'CAPTCHA_UNAVAILABLE', message: 'Security check temporarily unavailable. Please try again later.' } });
  }
}
