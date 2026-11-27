import { Router } from 'express';
import { gigController } from '../controllers/gig.controller.js';
import { authenticate, requireRole } from '../middlewares/auth.middleware.js';
import { uploadImage } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createGigSchema,
  gigIdParamSchema,
  listGigsSchema,
  updateGigSchema,
} from '../validations/gig.validation.js';

const router = Router();

/**
 * @openapi
 * /api/v1/gigs:
 *   get:
 *     tags: [Gigs]
 *     summary: Search and filter active freelancer gigs
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [newest, price_asc, price_desc] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Paginated list of gigs }
 *   post:
 *     tags: [Gigs]
 *     summary: Create a new Gig listing (FREELANCER only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, category, priceBasic, priceStandard, pricePremium, deliveryDays]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               category: { type: string }
 *               tags: { type: array, items: { type: string } }
 *               priceBasic: { type: number }
 *               priceStandard: { type: number }
 *               pricePremium: { type: number }
 *               deliveryDays: { type: integer }
 *     responses:
 *       201: { description: Gig created }
 */
router.get('/', validate(listGigsSchema), gigController.listGigs);
router.post(
  '/',
  authenticate,
  requireRole('FREELANCER'),
  validate(createGigSchema),
  gigController.createGig
);

/**
 * @openapi
 * /api/v1/gigs/{id}:
 *   get:
 *     tags: [Gigs]
 *     summary: Get Gig details by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Gig details }
 *       404: { description: Gig not found }
 *   patch:
 *     tags: [Gigs]
 *     summary: Update a Gig (owner FREELANCER only)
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
 *       200: { description: Gig updated }
 *   delete:
 *     tags: [Gigs]
 *     summary: Delete a Gig (owner FREELANCER only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Gig deleted }
 */
router.get('/:id', validate(gigIdParamSchema), gigController.getGigById);
router.patch(
  '/:id',
  authenticate,
  requireRole('FREELANCER'),
  validate(updateGigSchema),
  gigController.updateGig
);
router.delete(
  '/:id',
  authenticate,
  requireRole('FREELANCER'),
  validate(gigIdParamSchema),
  gigController.deleteGig
);

/**
 * @openapi
 * /api/v1/gigs/{id}/thumbnail:
 *   post:
 *     tags: [Gigs]
 *     summary: Upload a thumbnail image for a Gig (owner FREELANCER only)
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
 *             required: [thumbnail]
 *             properties:
 *               thumbnail: { type: string, format: binary }
 *     responses:
 *       200: { description: Thumbnail uploaded }
 */
router.post(
  '/:id/thumbnail',
  authenticate,
  requireRole('FREELANCER'),
  validate(gigIdParamSchema),
  uploadImage.single('thumbnail'),
  gigController.uploadThumbnail
);

export default router;
