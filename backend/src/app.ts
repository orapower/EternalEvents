import 'dotenv/config';
import './db'; // initializes Sequelize and calls init() on all models
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import path from 'path';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth';
import weddingRoutes from './routes/weddings';
import eventRoutes from './routes/events';
import guestRoutes from './routes/guests';
import invitationRoutes from './routes/invitations';
import noteRoutes from './routes/notes';
import adminRoutes from './routes/admin';

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(cookieParser());
app.use(compression());
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/weddings', weddingRoutes);
app.use('/api/weddings/:weddingId/events', eventRoutes);
app.use('/api/weddings/:weddingId/guests', guestRoutes);
app.use('/api/weddings/:weddingId/invitations', invitationRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/admin', adminRoutes);

const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
