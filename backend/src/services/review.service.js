import { orderRepository } from '../repositories/order.repository.js';
import { reviewRepository } from '../repositories/review.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/AppError.js';

export const reviewService = {
  /**
   * Submits a client review for a COMPLETED order once and atomically recalculates
   * the freelancer's `ratingAvg` and `reviewCount`.
   * @param {string} clientId
   * @param {{ orderId: string, rating: number, comment: string }} input
   * @returns {Promise<{ review: Object, freelancerStats: { ratingAvg: number, reviewCount: number } }>}
   */
  async createReview(clientId, { orderId, rating, comment }) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.clientId !== clientId) {
      throw new AppError('Forbidden: only the client of this order can submit a review.', 403);
    }

    if (order.status !== 'COMPLETED') {
      throw new AppError(
        `You can only review COMPLETED orders (current status: ${order.status}).`,
        400
      );
    }

    if (order.review) {
      throw new AppError('A review has already been submitted for this order.', 409);
    }

    const { review, ratingAvg, reviewCount } =
      await reviewRepository.createAndUpdateFreelancerStats({
        orderId: order.id,
        gigId: order.gigId,
        jobRequestId: order.jobRequestId,
        clientId,
        freelancerId: order.freelancerId,
        rating,
        comment,
      });

    return {
      review,
      freelancerStats: {
        ratingAvg,
        reviewCount,
      },
    };
  },

  /**
   * Lists paginated reviews received by a specific freelancer.
   * @param {string} freelancerId
   * @param {{ page: number, limit: number }} query
   * @returns {Promise<{ items: Object[], freelancer: Object, meta: Object }>}
   */
  async getFreelancerReviews(freelancerId, { page, limit }) {
    const freelancer = await userRepository.findById(freelancerId);
    if (!freelancer || freelancer.role !== 'FREELANCER') {
      throw new AppError('Freelancer not found.', 404);
    }

    const skip = (page - 1) * limit;
    const { items, total } = await reviewRepository.findByFreelancerId({
      freelancerId,
      skip,
      take: limit,
    });

    return {
      freelancer: {
        id: freelancer.id,
        name: freelancer.name,
        ratingAvg: freelancer.ratingAvg,
        reviewCount: freelancer.reviewCount,
        aiReviewSummary: freelancer.aiReviewSummary,
      },
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },
};
