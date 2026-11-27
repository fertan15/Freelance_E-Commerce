import { aiService } from '../services/ai.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const aiController = {
  generateGig: asyncHandler(async (req, res) => {
    const draft = await aiService.generateGig(req.body);
    return sendSuccess(res, 200, 'AI gig draft generated successfully.', draft);
  }),

  generateJobBrief: asyncHandler(async (req, res) => {
    const draft = await aiService.generateJobBrief(req.body);
    return sendSuccess(res, 200, 'AI job brief generated successfully.', draft);
  }),

  matchRecommendations: asyncHandler(async (req, res) => {
    const recommendations = await aiService.matchRecommendations(req.body);
    return sendSuccess(
      res,
      200,
      'AI marketplace recommendations generated successfully.',
      recommendations
    );
  }),

  summarizeReviews: asyncHandler(async (req, res) => {
    const summary = await aiService.summarizeReviews(req.params.freelancerId);
    return sendSuccess(res, 200, 'Freelancer reviews summarized successfully.', summary);
  }),
};
