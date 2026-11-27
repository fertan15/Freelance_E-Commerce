import { Router } from 'express';
import { proposalController } from '../controllers/proposal.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createProposalSchema,
  jobProposalsParamSchema,
  proposalIdParamSchema,
} from '../validations/proposal.validation.js';

export const jobProposalRouter = Router({ mergeParams: true });
export const proposalRouter = Router();

/**
 * @openapi
 * /api/v1/jobs/{jobId}/proposals:
 *   post:
 *     tags: [Proposals]
 *     summary: Submit a bid/proposal on an OPEN job (FREELANCER only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [coverLetter, proposedPrice, deliveryDays]
 *             properties:
 *               coverLetter: { type: string }
 *               proposedPrice: { type: number }
 *               deliveryDays: { type: integer }
 *     responses:
 *       201: { description: Proposal submitted }
 *   get:
 *     tags: [Proposals]
 *     summary: View proposals submitted for a job (job owner CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: List of proposals with freelancer ratings and AI review summaries }
 */
jobProposalRouter.post(
  '/',
  authenticate,
  requireRole('FREELANCER'),
  validate(createProposalSchema),
  proposalController.submitProposal
);

jobProposalRouter.get(
  '/',
  authenticate,
  requireRole('CLIENT'),
  validate(jobProposalsParamSchema),
  proposalController.listJobProposals
);

/**
 * @openapi
 * /api/v1/proposals/me:
 *   get:
 *     tags: [Proposals]
 *     summary: List proposals submitted by the authenticated freelancer
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Freelancer proposals }
 */
proposalRouter.get(
  '/me',
  authenticate,
  requireRole('FREELANCER'),
  proposalController.listMyProposals
);

/**
 * @openapi
 * /api/v1/proposals/{proposalId}/accept:
 *   patch:
 *     tags: [Proposals]
 *     summary: Atomically accept a proposal, reject others, start job, and create an Order (job owner CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: proposalId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Proposal accepted and Order created }
 */
proposalRouter.patch(
  '/:proposalId/accept',
  authenticate,
  requireRole('CLIENT'),
  validate(proposalIdParamSchema),
  proposalController.acceptProposal
);

/**
 * @openapi
 * /api/v1/proposals/{proposalId}/reject:
 *   patch:
 *     tags: [Proposals]
 *     summary: Reject a pending proposal (job owner CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: proposalId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Proposal rejected }
 */
proposalRouter.patch(
  '/:proposalId/reject',
  authenticate,
  requireRole('CLIENT'),
  validate(proposalIdParamSchema),
  proposalController.rejectProposal
);

/**
 * @openapi
 * /api/v1/proposals/{proposalId}/withdraw:
 *   patch:
 *     tags: [Proposals]
 *     summary: Withdraw a pending proposal (proposal owner FREELANCER only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: proposalId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Proposal withdrawn }
 */
proposalRouter.patch(
  '/:proposalId/withdraw',
  authenticate,
  requireRole('FREELANCER'),
  validate(proposalIdParamSchema),
  proposalController.withdrawProposal
);
