import { Router } from 'express';
import { reviewController } from '../controllers/review.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createReviewSchema,
  freelancerReviewsParamSchema,
} from '../validations/review.validation.js';

const router = Router();

/**
 * @openapi
 * /api/v1/reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Submit a review for a COMPLETED order (CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, rating, comment]
 *             properties:
 *               orderId: { type: string, format: uuid }
 *               rating: { type: integer, minimum: 1, maximum: 5 }
 *               comment: { type: string }
 *     responses:
 *       201: { description: Review saved and freelancer rating updated }
 */
router.post(
  '/',
  authenticate,
  requireRole('CLIENT'),
  validate(createReviewSchema),
  reviewController.createReview
);

/**
 * @openapi
 * /api/v1/reviews/freelancer/{freelancerId}:
 *   get:
 *     tags: [Reviews]
 *     summary: Get paginated reviews for a freelancer
 *     parameters:
 *       - in: path
 *         name: freelancerId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Freelancer reviews list }
 */
router.get(
  '/freelancer/:freelancerId',
  validate(freelancerReviewsParamSchema),
  reviewController.getFreelancerReviews
);

export default router;
