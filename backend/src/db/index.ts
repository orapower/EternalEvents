import { Sequelize } from 'sequelize';
import { initUser, User } from './models/User';
import { initWedding, Wedding } from './models/Wedding';
import { initWeddingUser, WeddingUser } from './models/WeddingUser';
import { initEvent, Event } from './models/Event';
import { initGuest, Guest } from './models/Guest';
import { initInvitation, Invitation } from './models/Invitation';
import { initNote, Note } from './models/Note';

const dbUrl = process.env.NODE_ENV === 'test'
  ? process.env.DATABASE_URL_TEST!
  : process.env.DATABASE_URL!;

export const sequelize = new Sequelize(dbUrl, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
});

const models = { User, Wedding, WeddingUser, Event, Guest, Invitation, Note };

[initUser, initWedding, initWeddingUser, initEvent, initGuest, initInvitation, initNote]
  .forEach(init => init(sequelize));

Object.values(models).forEach(model => {
  if ('associate' in model) (model as any).associate(models);
});

export { User, Wedding, WeddingUser, Event, Guest, Invitation, Note };
