import { reviewService } from '../services/review.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const reviewController = {
  createReview: asyncHandler(async (req, res) => {
    const result = await reviewService.createReview(req.user.id, req.body);
    return sendSuccess(res, 201, 'Review submitted successfully.', result);
  }),

  getFreelancerReviews: asyncHandler(async (req, res) => {
    const result = await reviewService.getFreelancerReviews(
      req.params.freelancerId,
      req.query
    );
    return sendSuccess(
      res,
      200,
      'Freelancer reviews fetched successfully.',
      {
        freelancer: result.freelancer,
        reviews: result.items,
      },
      result.meta
    );
  }),
};
