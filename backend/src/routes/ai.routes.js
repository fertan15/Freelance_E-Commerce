import { Router } from 'express';
import { aiController } from '../controllers/ai.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  generateGigSchema,
  generateJobBriefSchema,
  matchRecommendationsSchema,
  summarizeReviewsSchema,
} from '../validations/ai.validation.js';

const router = Router();

/**
 * @openapi
 * /api/v1/ai/generate-gig:
 *   post:
 *     tags: [AI]
 *     summary: Generate a structured Gig draft from skill bullet points (FREELANCER only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [skills]
 *             properties:
 *               skills:
 *                 type: array
 *                 items: { type: string }
 *                 example: ["Node.js", "PostgreSQL", "Cloud Run", "JWT security"]
 *               targetAudience: { type: string }
 *               notes: { type: string }
 *     responses:
 *       200: { description: Structured Gig JSON draft }
 *       503: { description: GEMINI_API_KEY not configured }
 */
router.post(
  '/generate-gig',
  authenticate,
  requireRole('FREELANCER'),
  validate(generateGigSchema),
  aiController.generateGig
);

/**
 * @openapi
 * /api/v1/ai/generate-job-brief:
 *   post:
 *     tags: [AI]
 *     summary: Generate a structured JobRequest brief from a rough project idea (CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [idea]
 *             properties:
 *               idea: { type: string, example: "Build an internal inventory dashboard with barcode scanning" }
 *               budgetHint: { type: string }
 *               timelineHint: { type: string }
 *     responses:
 *       200: { description: Structured Job brief JSON }
 */
router.post(
  '/generate-job-brief',
  authenticate,
  requireRole('CLIENT'),
  validate(generateJobBriefSchema),
  aiController.generateJobBrief
);

/**
 * @openapi
 * /api/v1/ai/match-recommendations:
 *   post:
 *     tags: [AI]
 *     summary: Recommend matching Gigs for a jobRequestId OR open Jobs for a freelancerId
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               jobRequestId: { type: string, format: uuid }
 *               freelancerId: { type: string, format: uuid }
 *               limit: { type: integer, default: 5 }
 *     responses:
 *       200: { description: Ranked AI recommendations }
 */
router.post(
  '/match-recommendations',
  authenticate,
  validate(matchRecommendationsSchema),
  aiController.matchRecommendations
);

/**
 * @openapi
 * /api/v1/ai/summarize-reviews/{freelancerId}:
 *   post:
 *     tags: [AI]
 *     summary: Summarize a freelancer's reviews into 3 bullet points and cache in User.aiReviewSummary
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: freelancerId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Review summary cached and returned }
 */
router.post(
  '/summarize-reviews/:freelancerId',
  authenticate,
  validate(summarizeReviewsSchema),
  aiController.summarizeReviews
);

export default router;
