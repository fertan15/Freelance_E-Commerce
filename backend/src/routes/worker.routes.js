import { Router } from 'express';
import { workerController } from '../controllers/worker.controller.js';
import { verifyWorkerAuth } from '../middlewares/workerAuth.middleware.js';

const router = Router();

/**
 * @openapi
 * /api/v1/workers/order-notifications:
 *   post:
 *     tags: [Workers]
 *     summary: Internal background task handler for order lifecycle notifications
 *     security: [{ workerSecret: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               eventType: { type: string }
 *               orderId: { type: string }
 *               clientId: { type: string }
 *               freelancerId: { type: string }
 *               status: { type: string }
 *     responses:
 *       200: { description: Notification processed }
 *       401: { description: Invalid worker secret or OIDC token }
 */
router.post('/order-notifications', verifyWorkerAuth, workerController.handleOrderNotification);

export default router;
