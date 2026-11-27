import { proposalService } from '../services/proposal.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const proposalController = {
  submitProposal: asyncHandler(async (req, res) => {
    const proposal = await proposalService.submitProposal(
      req.params.jobId,
      req.user.id,
      req.body
    );
    return sendSuccess(res, 201, 'Proposal submitted successfully.', proposal);
  }),

  listJobProposals: asyncHandler(async (req, res) => {
    const proposals = await proposalService.listJobProposals(
      req.params.jobId,
      req.user.id
    );
    return sendSuccess(res, 200, 'Job proposals fetched successfully.', proposals);
  }),

  listMyProposals: asyncHandler(async (req, res) => {
    const proposals = await proposalService.listMyProposals(req.user.id);
    return sendSuccess(res, 200, 'Your proposals fetched successfully.', proposals);
  }),

  acceptProposal: asyncHandler(async (req, res) => {
    const result = await proposalService.acceptProposal(
      req.params.proposalId,
      req.user.id
    );
    return sendSuccess(
      res,
      200,
      'Proposal accepted and order created successfully.',
      result
    );
  }),

  rejectProposal: asyncHandler(async (req, res) => {
    const proposal = await proposalService.rejectProposal(
      req.params.proposalId,
      req.user.id
    );
    return sendSuccess(res, 200, 'Proposal rejected successfully.', proposal);
  }),

  withdrawProposal: asyncHandler(async (req, res) => {
    const proposal = await proposalService.withdrawProposal(
      req.params.proposalId,
      req.user.id
    );
    return sendSuccess(res, 200, 'Proposal withdrawn successfully.', proposal);
  }),
};
