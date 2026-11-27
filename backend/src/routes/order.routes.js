import { Router } from 'express';
import { orderController } from '../controllers/order.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { uploadDeliverable } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createOrderSchema,
  deliverOrderSchema,
  downloadDeliverableSchema,
  listOrdersSchema,
  orderIdParamSchema,
} from '../validations/order.validation.js';

const router = Router();

/**
 * @openapi
 * /api/v1/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Directly purchase a Gig tier (CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [gigId, tier]
 *             properties:
 *               gigId: { type: string, format: uuid }
 *               tier: { type: string, enum: [BASIC, STANDARD, PREMIUM] }
 *               requirements: { type: string }
 *     responses:
 *       201: { description: Order created in PENDING status }
 *   get:
 *     tags: [Orders]
 *     summary: List authenticated user's orders
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, IN_PROGRESS, DELIVERED, COMPLETED, CANCELLED] }
 *       - in: query
 *         name: sourceType
 *         schema: { type: string, enum: [GIG_DIRECT, JOB_PROPOSAL] }
 *     responses:
 *       200: { description: Orders list }
 */
router.post(
  '/',
  authenticate,
  requireRole('CLIENT'),
  validate(createOrderSchema),
  orderController.createOrder
);
router.get('/', authenticate, validate(listOrdersSchema), orderController.listOrders);

/**
 * @openapi
 * /api/v1/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order details (order client or freelancer only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Order details }
 */
router.get('/:id', authenticate, validate(orderIdParamSchema), orderController.getOrderById);

/**
 * @openapi
 * /api/v1/orders/{id}/accept:
 *   patch:
 *     tags: [Orders]
 *     summary: Accept a PENDING direct gig order (assigned FREELANCER only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Order accepted }
 */
router.patch(
  '/:id/accept',
  authenticate,
  requireRole('FREELANCER'),
  validate(orderIdParamSchema),
  orderController.acceptOrder
);

/**
 * @openapi
 * /api/v1/orders/{id}/deliver:
 *   post:
 *     tags: [Orders]
 *     summary: Upload private deliverable file and mark order DELIVERED (assigned FREELANCER only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file: { type: string, format: binary }
 *               deliveryNote: { type: string }
 *     responses:
 *       200: { description: Order delivered }
 */
router.post(
  '/:id/deliver',
  authenticate,
  requireRole('FREELANCER'),
  uploadDeliverable.single('file'),
  validate(deliverOrderSchema),
  orderController.deliverOrder
);

/**
 * @openapi
 * /api/v1/orders/{id}/deliverable-url:
 *   get:
 *     tags: [Orders]
 *     summary: Generate a 15-minute signed download URL for an order deliverable (order client or freelancer only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Short-lived signed URL }
 */
router.get(
  '/:id/deliverable-url',
  authenticate,
  validate(orderIdParamSchema),
  orderController.getDeliverableUrl
);

/**
 * @openapi
 * /api/v1/orders/{id}/download:
 *   get:
 *     tags: [Orders]
 *     summary: Download local private deliverable via short-lived HMAC-signed token (STORAGE_DRIVER=local)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: token
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: expires
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Deliverable file stream }
 *       403: { description: Invalid or expired download signature }
 */
router.get(
  '/:id/download',
  validate(downloadDeliverableSchema),
  orderController.downloadLocalDeliverable
);

/**
 * @openapi
 * /api/v1/orders/{id}/complete:
 *   patch:
 *     tags: [Orders]
 *     summary: Approve delivery and mark order COMPLETED (order CLIENT only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Order completed }
 */
router.patch(
  '/:id/complete',
  authenticate,
  requireRole('CLIENT'),
  validate(orderIdParamSchema),
  orderController.completeOrder
);

/**
 * @openapi
 * /api/v1/orders/{id}/cancel:
 *   patch:
 *     tags: [Orders]
 *     summary: Cancel a PENDING order (order client or freelancer only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Order cancelled }
 */
router.patch(
  '/:id/cancel',
  authenticate,
  validate(orderIdParamSchema),
  orderController.cancelOrder
);

export default router;
