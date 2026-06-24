import { execSync } from 'child_process';

export default async function globalSetup() {
  process.env.NODE_ENV = 'test';
  execSync('npx sequelize-cli db:migrate:undo:all && npx sequelize-cli db:migrate', {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: 'test' },
    stdio: 'inherit',
  });
}
