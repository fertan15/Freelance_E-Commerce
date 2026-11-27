import { gigService } from '../services/gig.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const gigController = {
  createGig: asyncHandler(async (req, res) => {
    const gig = await gigService.createGig(req.user.id, req.body);
    return sendSuccess(res, 201, 'Gig created successfully.', gig);
  }),

  listGigs: asyncHandler(async (req, res) => {
    const { items, meta } = await gigService.listGigs(req.query);
    return sendSuccess(res, 200, 'Gigs fetched successfully.', items, meta);
  }),

  getGigById: asyncHandler(async (req, res) => {
    const gig = await gigService.getGigById(req.params.id);
    return sendSuccess(res, 200, 'Gig fetched successfully.', gig);
  }),

  updateGig: asyncHandler(async (req, res) => {
    const gig = await gigService.updateGig(req.params.id, req.user.id, req.body);
    return sendSuccess(res, 200, 'Gig updated successfully.', gig);
  }),

  deleteGig: asyncHandler(async (req, res) => {
    await gigService.deleteGig(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Gig deleted successfully.', null);
  }),

  uploadThumbnail: asyncHandler(async (req, res) => {
    const gig = await gigService.uploadThumbnail(req.params.id, req.user.id, req.file);
    return sendSuccess(res, 200, 'Gig thumbnail uploaded successfully.', gig);
  }),
};
