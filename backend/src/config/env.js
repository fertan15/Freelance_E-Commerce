import 'dotenv/config';
import { z } from 'zod';

const emptyToUndefined = (value) => (value === '' ? undefined : value);

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(8080),
    BASE_URL: z.string().url().default('http://localhost:8080'),
    CORS_ORIGIN: z.string().default('*'),

    DATABASE_URL: z
      .string()
      .min(1, 'DATABASE_URL is required')
      .default('postgresql://postgres:postgrespassword@localhost:5432/freelance_marketplace?schema=public'),

    JWT_SECRET: z
      .string()
      .min(16, 'JWT_SECRET must be at least 16 characters')
      .default('local-dev-super-secret-jwt-key-change-in-production-min-32-chars'),
    JWT_EXPIRES_IN: z.string().default('7d'),

    LOCAL_SIGNING_SECRET: z
      .string()
      .min(16, 'LOCAL_SIGNING_SECRET must be at least 16 characters')
      .default('local-dev-hmac-signing-secret-for-deliverables-min-32-chars'),
    LOCAL_WORKER_SECRET: z
      .string()
      .min(8, 'LOCAL_WORKER_SECRET must be at least 8 characters')
      .default('local-dev-worker-secret-header-token-min-16-chars'),

    STORAGE_DRIVER: z.enum(['local', 'gcs']).default('local'),
    GCS_PUBLIC_BUCKET: z.preprocess(emptyToUndefined, z.string().optional()),
    GCS_PRIVATE_BUCKET: z.preprocess(emptyToUndefined, z.string().optional()),

    TASK_DRIVER: z.enum(['local', 'cloudtasks']).default('local'),
    GCP_PROJECT_ID: z.preprocess(emptyToUndefined, z.string().optional()),
    GCP_LOCATION: z.preprocess(emptyToUndefined, z.string().default('asia-southeast2')),
    CLOUD_TASKS_QUEUE: z.preprocess(emptyToUndefined, z.string().optional()),
    WORKER_BASE_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
    TASKS_INVOKER_SA_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),

    GEMINI_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
    GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  })
  .superRefine((data, ctx) => {
    if (data.STORAGE_DRIVER === 'gcs') {
      if (!data.GCS_PUBLIC_BUCKET) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['GCS_PUBLIC_BUCKET'],
          message: 'GCS_PUBLIC_BUCKET is required when STORAGE_DRIVER=gcs',
        });
      }
      if (!data.GCS_PRIVATE_BUCKET) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['GCS_PRIVATE_BUCKET'],
          message: 'GCS_PRIVATE_BUCKET is required when STORAGE_DRIVER=gcs',
        });
      }
    }

    if (data.TASK_DRIVER === 'cloudtasks') {
      const requiredCloudTasksFields = [
        'GCP_PROJECT_ID',
        'CLOUD_TASKS_QUEUE',
        'WORKER_BASE_URL',
        'TASKS_INVOKER_SA_EMAIL',
      ];
      for (const field of requiredCloudTasksFields) {
        if (!data[field]) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: `${field} is required when TASK_DRIVER=cloudtasks`,
          });
        }
      }
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

/**
 * Validated application configuration derived from environment variables.
 */
export const env = parsed.data;
