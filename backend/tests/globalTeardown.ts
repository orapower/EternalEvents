import 'dotenv/config';

export default async function globalTeardown() {
  // Sequelize connection is closed per-test-file in afterAll blocks
}
