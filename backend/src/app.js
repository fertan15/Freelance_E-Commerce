import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { prisma } from './config/db.js';
import { swaggerSpec } from './config/swagger.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

const app = express();

app.set('trust proxy', 1);

// Security & CORS middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin:
      env.CORS_ORIGIN === '*'
        ? true
        : env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
);

// Body parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Rate limiting on API routes (excluding internal worker endpoint)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path.startsWith('/v1/workers'),
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
});
app.use('/api', apiLimiter);

// Serve ONLY public local uploads (avatars/, gigs/). Private deliverables are NEVER statically served.
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads/public')));

// OpenAPI 3.0 Swagger UI
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Health check verifying PostgreSQL connectivity and active storage/task drivers
 *     responses:
 *       200:
 *         description: Service healthy and database connected
 *       503:
 *         description: Service degraded (database unreachable)
 */
app.get('/health', async (_req, res) => {
  let dbConnected = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  const statusCode = dbConnected ? 200 : 503;
  return res.status(statusCode).json({
    success: dbConnected,
    status: dbConnected ? 'ok' : 'degraded',
    database: dbConnected ? 'connected' : 'disconnected',
    environment: env.NODE_ENV,
    drivers: {
      storage: env.STORAGE_DRIVER,
      tasks: env.TASK_DRIVER,
    },
    aiConfigured: Boolean(env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Mount v1 REST API
app.use('/api/v1', apiRoutes);

// 404 & Centralized Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
