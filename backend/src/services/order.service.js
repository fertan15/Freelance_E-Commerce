import { gigRepository } from '../repositories/gig.repository.js';
import { orderRepository } from '../repositories/order.repository.js';
import { storageService } from './storage.service.js';
import { taskService } from './task.service.js';
import { AppError } from '../utils/AppError.js';

const TIER_PRICE_MAP = {
  BASIC: 'priceBasic',
  STANDARD: 'priceStandard',
  PREMIUM: 'pricePremium',
};

export const orderService = {
  /**
   * Directly purchases a Gig tier as a CLIENT, creating a PENDING GIG_DIRECT Order.
   * @param {string} clientId
   * @param {{ gigId: string, tier: 'BASIC'|'STANDARD'|'PREMIUM', requirements?: string }} input
   * @returns {Promise<Object>}
   */
  async createDirectGigOrder(clientId, { gigId, tier, requirements }) {
    const gig = await gigRepository.findById(gigId);
    if (!gig) {
      throw new AppError('Gig not found.', 404);
    }

    if (!gig.isActive) {
      throw new AppError('This gig is currently inactive and cannot be ordered.', 400);
    }

    if (gig.freelancerId === clientId) {
      throw new AppError('You cannot purchase your own gig.', 400);
    }

    const priceField = TIER_PRICE_MAP[tier];
    const totalPrice = gig[priceField];

    const order = await orderRepository.create({
      sourceType: 'GIG_DIRECT',
      gigId: gig.id,
      clientId,
      freelancerId: gig.freelancerId,
      tier,
      totalPrice,
      requirements: requirements ?? null,
      status: 'PENDING',
    });

    await taskService.dispatchOrderNotification({
      eventType: 'ORDER_CREATED',
      orderId: order.id,
      clientId: order.clientId,
      freelancerId: order.freelancerId,
      status: order.status,
      metadata: {
        sourceType: order.sourceType,
        gigId: order.gigId,
        tier: order.tier,
        totalPrice: order.totalPrice,
      },
    });

    return order;
  },

  /**
   * Lists orders belonging to the authenticated user (as client and/or freelancer).
   * @param {{ id: string }} user
   * @param {Object} query
   * @returns {Promise<{ items: Object[], meta: Object }>}
   */
  async listMyOrders(user, query) {
    const { status, sourceType, role, page, limit } = query;
    const where = {};

    if (role === 'client') {
      where.clientId = user.id;
    } else if (role === 'freelancer') {
      where.freelancerId = user.id;
    } else {
      where.OR = [{ clientId: user.id }, { freelancerId: user.id }];
    }

    if (status) where.status = status;
    if (sourceType) where.sourceType = sourceType;

    const skip = (page - 1) * limit;
    const { items, total } = await orderRepository.findMany({ where, skip, take: limit });

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Fetches a single order after verifying the requester is the order's client or freelancer.
   * @param {string} orderId
   * @param {string} requesterId
   * @returns {Promise<Object>}
   */
  async getOrderById(orderId, requesterId) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.clientId !== requesterId && order.freelancerId !== requesterId) {
      throw new AppError('Forbidden: you do not have access to this order.', 403);
    }

    return order;
  },

  /**
   * Freelancer accepts a PENDING direct gig order (PENDING -> IN_PROGRESS).
   * @param {string} orderId
   * @param {string} freelancerId
   * @returns {Promise<Object>}
   */
  async acceptOrder(orderId, freelancerId) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.freelancerId !== freelancerId) {
      throw new AppError('Forbidden: only the assigned freelancer can accept this order.', 403);
    }

    if (order.status !== 'PENDING') {
      throw new AppError(
        `Cannot accept order in status "${order.status}". Expected PENDING.`,
        400
      );
    }

    const updated = await orderRepository.updateById(orderId, { status: 'IN_PROGRESS' });

    await taskService.dispatchOrderNotification({
      eventType: 'ORDER_ACCEPTED',
      orderId: updated.id,
      clientId: updated.clientId,
      freelancerId: updated.freelancerId,
      status: updated.status,
    });

    return updated;
  },

  /**
   * Freelancer uploads a private deliverable and transitions order (IN_PROGRESS -> DELIVERED).
   * @param {string} orderId
   * @param {string} freelancerId
   * @param {Express.Multer.File} file
   * @param {string} [deliveryNote]
   * @returns {Promise<Object>}
   */
  async deliverOrder(orderId, freelancerId, file, deliveryNote) {
    if (!file) {
      throw new AppError('A deliverable file is required to mark an order as delivered.', 400);
    }

    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.freelancerId !== freelancerId) {
      throw new AppError('Forbidden: only the assigned freelancer can deliver this order.', 403);
    }

    if (order.status !== 'IN_PROGRESS') {
      throw new AppError(
        `Cannot deliver order in status "${order.status}". Expected IN_PROGRESS.`,
        400
      );
    }

    const { objectPath } = await storageService.uploadPrivateDeliverable({
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
      orderId,
    });

    const updated = await orderRepository.updateById(orderId, {
      status: 'DELIVERED',
      deliveryFileObjectPath: objectPath,
      deliveryNote: deliveryNote ?? null,
    });

    await taskService.dispatchOrderNotification({
      eventType: 'ORDER_DELIVERED',
      orderId: updated.id,
      clientId: updated.clientId,
      freelancerId: updated.freelancerId,
      status: updated.status,
      metadata: {
        deliveryFileObjectPath: objectPath,
      },
    });

    return updated;
  },

  /**
   * Generates a 15-minute signed deliverable download URL strictly for the order's client or freelancer.
   * @param {string} orderId
   * @param {string} requesterId
   * @returns {Promise<{ downloadUrl: string, expiresAt: string, driver: string }>}
   */
  async getDeliverableDownloadUrl(orderId, requesterId) {
    const order = await this.getOrderById(orderId, requesterId);
    return storageService.getDeliverableDownloadUrl({
      orderId: order.id,
      objectPath: order.deliveryFileObjectPath,
    });
  },

  /**
   * Verifies a short-lived local HMAC download signature and resolves the private file path.
   * @param {string} orderId
   * @param {{ token: string, expires: number }} query
   * @returns {Promise<{ filePath: string, filename: string }>}
   */
  async resolveLocalDeliverableDownload(orderId, { token, expires }) {
    const order = await orderRepository.findById(orderId);
    if (!order || !order.deliveryFileObjectPath) {
      throw new AppError('Deliverable not found for this order.', 404);
    }

    return storageService.verifyAndResolveLocalDeliverable({
      orderId: order.id,
      objectPath: order.deliveryFileObjectPath,
      token,
      expires,
    });
  },

  /**
   * Client approves delivery (DELIVERED -> COMPLETED), also completing linked JobRequest if JOB_PROPOSAL.
   * @param {string} orderId
   * @param {string} clientId
   * @returns {Promise<Object>}
   */
  async completeOrder(orderId, clientId) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.clientId !== clientId) {
      throw new AppError('Forbidden: only the order client can approve completion.', 403);
    }

    if (order.status !== 'DELIVERED') {
      throw new AppError(
        `Cannot complete order in status "${order.status}". Expected DELIVERED.`,
        400
      );
    }

    const jobToCompleteId =
      order.sourceType === 'JOB_PROPOSAL' ? order.jobRequestId : null;

    const updated = await orderRepository.completeOrderTransaction(orderId, jobToCompleteId);

    await taskService.dispatchOrderNotification({
      eventType: 'ORDER_COMPLETED',
      orderId: updated.id,
      clientId: updated.clientId,
      freelancerId: updated.freelancerId,
      status: updated.status,
    });

    return updated;
  },

  /**
   * Cancels a PENDING order (by the client or freelancer involved in the order).
   * @param {string} orderId
   * @param {string} requesterId
   * @returns {Promise<Object>}
   */
  async cancelOrder(orderId, requesterId) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.clientId !== requesterId && order.freelancerId !== requesterId) {
      throw new AppError('Forbidden: you cannot cancel an order you do not belong to.', 403);
    }

    if (order.status !== 'PENDING') {
      throw new AppError(
        `Only PENDING orders can be cancelled (current status: ${order.status}).`,
        400
      );
    }

    const updated = await orderRepository.updateById(orderId, { status: 'CANCELLED' });

    await taskService.dispatchOrderNotification({
      eventType: 'ORDER_CANCELLED',
      orderId: updated.id,
      clientId: updated.clientId,
      freelancerId: updated.freelancerId,
      status: updated.status,
    });

    return updated;
  },
};
