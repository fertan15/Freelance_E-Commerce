import { jobService } from '../services/job.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const jobController = {
  createJob: asyncHandler(async (req, res) => {
    const job = await jobService.createJob(req.user.id, req.body);
    return sendSuccess(res, 201, 'Job request published successfully.', job);
  }),

  listJobs: asyncHandler(async (req, res) => {
    const { items, meta } = await jobService.listJobs(req.query);
    return sendSuccess(res, 200, 'Job requests fetched successfully.', items, meta);
  }),

  getJobById: asyncHandler(async (req, res) => {
    const job = await jobService.getJobById(req.params.id);
    return sendSuccess(res, 200, 'Job request fetched successfully.', job);
  }),

  updateJob: asyncHandler(async (req, res) => {
    const job = await jobService.updateJob(req.params.id, req.user.id, req.body);
    return sendSuccess(res, 200, 'Job request updated successfully.', job);
  }),

  deleteJob: asyncHandler(async (req, res) => {
    await jobService.deleteJob(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Job request deleted successfully.', null);
  }),
};
