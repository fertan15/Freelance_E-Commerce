import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/db.js';
import { ensureLocalUploadDirs } from './services/storage.service.js';

let server;

/**
 * Initializes local upload directories and starts the HTTP server.
 */
async function bootstrap() {
  await ensureLocalUploadDirs();

  server = app.listen(env.PORT, () => {
    console.log(`🚀 Server running on ${env.BASE_URL} (env=${env.NODE_ENV})`);
    console.log(`📚 Swagger UI: ${env.BASE_URL}/api-docs`);
    console.log(
      `🔌 Drivers: STORAGE_DRIVER=${env.STORAGE_DRIVER}, TASK_DRIVER=${env.TASK_DRIVER}, GEMINI_AI=${
        env.GEMINI_API_KEY ? 'enabled' : 'disabled (set GEMINI_API_KEY to enable)'
      }`
    );
  });
}

/**
 * Gracefully shuts down the HTTP server and closes the Prisma connection pool.
 * @param {string} signal
 */
async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Gracefully shutting down...`);
  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      console.log('HTTP server and Prisma disconnected cleanly.');
      process.exit(0);
    });
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

bootstrap().catch(async (err) => {
  console.error('❌ Failed to start server:', err);
  await prisma.$disconnect();
  process.exit(1);
});
