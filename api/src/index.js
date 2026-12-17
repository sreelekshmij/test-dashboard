const { port } = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');
const Usage = require('./models/usage.model');
const app = require('./app');

async function start() {
  await connectDatabase();
  await Usage.init();
  const server = app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });

  let stopping = false;
  async function shutdown() {
    if (stopping) return;
    stopping = true;
    server.close(async () => {
      try {
        await disconnectDatabase();
        process.exitCode = 0;
      } catch {
        process.exitCode = 1;
      }
    });
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  server.on('error', async (error) => {
    console.error('Server failed:', error.code || error.name);
    await disconnectDatabase().catch(() => {});
    process.exitCode = 1;
  });
}

start().catch(async (error) => {
  console.error('API startup failed. Check MONGODB_URI and database access.', error.name);
  await disconnectDatabase().catch(() => {});
  process.exitCode = 1;
});
