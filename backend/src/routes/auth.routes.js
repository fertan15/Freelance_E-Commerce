import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { uploadImage } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  userIdParamSchema,
} from '../validations/auth.validation.js';

export const authRouter = Router();
export const userRouter = Router();

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     tags: [Auth & Users]
 *     summary: Register a new CLIENT or FREELANCER account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role]
 *             properties:
 *               name: { type: string, example: "Alice Tan" }
 *               email: { type: string, format: email, example: "new.user@example.com" }
 *               password: { type: string, minLength: 8, example: "Password123!" }
 *               role: { type: string, enum: [CLIENT, FREELANCER] }
 *               bio: { type: string }
 *               skills: { type: array, items: { type: string } }
 *     responses:
 *       201: { description: Registered successfully with JWT }
 *       409: { description: Email already registered }
 */
authRouter.post('/register', validate(registerSchema), authController.register);

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     tags: [Auth & Users]
 *     summary: Authenticate with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email, example: "alice.client@example.com" }
 *               password: { type: string, example: "Password123!" }
 *     responses:
 *       200: { description: Login successful }
 *       401: { description: Invalid credentials }
 */
authRouter.post('/login', validate(loginSchema), authController.login);

/**
 * @openapi
 * /api/v1/auth/me:
 *   get:
 *     tags: [Auth & Users]
 *     summary: Get the currently authenticated user profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Authenticated user profile }
 */
authRouter.get('/me', authenticate, authController.getMe);

/**
 * @openapi
 * /api/v1/users/me:
 *   get:
 *     tags: [Auth & Users]
 *     summary: Get current user profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Profile fetched }
 *   patch:
 *     tags: [Auth & Users]
 *     summary: Update current user profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               bio: { type: string, nullable: true }
 *               skills: { type: array, items: { type: string } }
 *     responses:
 *       200: { description: Profile updated }
 */
userRouter.get('/me', authenticate, authController.getMe);
userRouter.patch('/me', authenticate, validate(updateProfileSchema), authController.updateMe);

/**
 * @openapi
 * /api/v1/users/me/avatar:
 *   post:
 *     tags: [Auth & Users]
 *     summary: Upload profile avatar image
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [avatar]
 *             properties:
 *               avatar: { type: string, format: binary }
 *     responses:
 *       200: { description: Avatar uploaded and profile updated }
 */
userRouter.post(
  '/me/avatar',
  authenticate,
  uploadImage.single('avatar'),
  authController.uploadAvatar
);

/**
 * @openapi
 * /api/v1/users/{id}:
 *   get:
 *     tags: [Auth & Users]
 *     summary: Get public user profile by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: User profile }
 *       404: { description: User not found }
 */
userRouter.get('/:id', validate(userIdParamSchema), authController.getUserById);
