import { Router } from 'express';
import { jobController } from '../controllers/job.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createJobSchema,
  jobIdParamSchema,
  listJobsSchema,
  updateJobSchema,
} from '../validations/job.validation.js';
import { jobProposalRouter } from './proposal.routes.js';

const router = Router();

/**
 * @openapi
 * /api/v1/jobs:
 *   get:
 *     tags: [Jobs]
 *     summary: List public client job postings with filters
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: skill
 *         schema: { type: string }
 *       - in: query
 *         name: minBudget
 *         schema: { type: number }
 *       - in: query
 *         name: maxBudget
 *         schema: { type: number }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [OPEN, IN_PROGRESS, COMPLETED, CANCELLED] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Paginated list of jobs }
 *   post:
 *     tags: [Jobs]
 *     summary: Publish a new JobRequest (CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, category, budgetMin, budgetMax, deadlineDays]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               category: { type: string }
 *               requiredSkills: { type: array, items: { type: string } }
 *               budgetMin: { type: number }
 *               budgetMax: { type: number }
 *               deadlineDays: { type: integer }
 *     responses:
 *       201: { description: Job request published }
 */
router.get('/', validate(listJobsSchema), jobController.listJobs);
router.post(
  '/',
  authenticate,
  requireRole('CLIENT'),
  validate(createJobSchema),
  jobController.createJob
);

/**
 * @openapi
 * /api/v1/jobs/{id}:
 *   get:
 *     tags: [Jobs]
 *     summary: Get JobRequest details by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Job details }
 *   patch:
 *     tags: [Jobs]
 *     summary: Update an OPEN JobRequest (owner CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       200: { description: Job updated }
 *   delete:
 *     tags: [Jobs]
 *     summary: Delete an OPEN or CANCELLED JobRequest (owner CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Job deleted }
 */
router.get('/:id', validate(jobIdParamSchema), jobController.getJobById);
router.patch(
  '/:id',
  authenticate,
  requireRole('CLIENT'),
  validate(updateJobSchema),
  jobController.updateJob
);
router.delete(
  '/:id',
  authenticate,
  requireRole('CLIENT'),
  validate(jobIdParamSchema),
  jobController.deleteJob
);

// Nested proposal routes under /api/v1/jobs/:jobId/proposals
router.use('/:jobId/proposals', jobProposalRouter);

export default router;
