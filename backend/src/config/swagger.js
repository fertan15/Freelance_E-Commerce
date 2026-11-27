import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.js';

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Two-Sided Freelance Marketplace API',
      version: '1.0.0',
      description:
        'Local-First, Cloud-Ready RESTful API for Freelancer Service Listings (Gigs), Client Job Postings & Proposals, Unified Orders with Secure Deliverables, Reviews, and Gemini AI Assistants.',
    },
    servers: [
      {
        url: env.BASE_URL,
        description: 'Configured Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Bearer token returned from /api/v1/auth/login or /register',
        },
        workerSecret: {
          type: 'apiKey',
          in: 'header',
          name: 'x-worker-secret',
          description: 'Local worker shared secret used when TASK_DRIVER=local',
        },
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object', nullable: true },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            details: { type: 'object', nullable: true },
          },
        },
      },
    },
    tags: [
      { name: 'Health', description: 'Service & adapter status checks' },
      { name: 'Auth & Users', description: 'Authentication, profiles, and avatar uploads' },
      { name: 'Gigs', description: 'Freelancer service listings and thumbnails' },
      { name: 'Jobs', description: 'Client job postings' },
      { name: 'Proposals', description: 'Freelancer bids on open job postings' },
      { name: 'Orders', description: 'Unified order lifecycle & secure deliverable downloads' },
      { name: 'Reviews', description: 'Order reviews and freelancer rating aggregation' },
      { name: 'AI', description: 'Gemini 2.5 Flash marketplace assistants' },
      { name: 'Workers', description: 'Internal async background task handlers' },
    ],
  },
  apis: ['./src/routes/*.js', './src/app.js'],
};

/**
 * Generated OpenAPI 3.0 specification served at /api-docs.
 */
export const swaggerSpec = swaggerJsdoc(options);
