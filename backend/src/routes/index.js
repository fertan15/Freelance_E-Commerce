import { Router } from 'express';
import { authRouter, userRouter } from './auth.routes.js';
import gigRoutes from './gig.routes.js';
import jobRoutes from './job.routes.js';
import { proposalRouter } from './proposal.routes.js';
import orderRoutes from './order.routes.js';
import reviewRoutes from './review.routes.js';
import aiRoutes from './ai.routes.js';
import workerRoutes from './worker.routes.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', userRouter);
router.use('/gigs', gigRoutes);
router.use('/jobs', jobRoutes);
router.use('/proposals', proposalRouter);
router.use('/orders', orderRoutes);
router.use('/reviews', reviewRoutes);
router.use('/ai', aiRoutes);
router.use('/workers', workerRoutes);

export default router;
