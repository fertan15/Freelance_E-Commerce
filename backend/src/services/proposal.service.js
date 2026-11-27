import { jobRepository } from '../repositories/job.repository.js';
import { proposalRepository } from '../repositories/proposal.repository.js';
import { taskService } from './task.service.js';
import { AppError } from '../utils/AppError.js';

export const proposalService = {
  /**
   * Submits a freelancer proposal/bid on an OPEN JobRequest.
   * @param {string} jobId
   * @param {string} freelancerId
   * @param {{ coverLetter: string, proposedPrice: number, deliveryDays: number }} data
   * @returns {Promise<Object>}
   */
  async submitProposal(jobId, freelancerId, data) {
    const job = await jobRepository.findById(jobId);
    if (!job) {
      throw new AppError('Job request not found.', 404);
    }

    if (job.status !== 'OPEN') {
      throw new AppError(
        `Cannot submit a proposal to a job with status "${job.status}".`,
        400
      );
    }

    if (job.clientId === freelancerId) {
      throw new AppError('You cannot submit a proposal to your own job request.', 400);
    }

    return proposalRepository.create({
      jobRequestId: jobId,
      freelancerId,
      coverLetter: data.coverLetter,
      proposedPrice: data.proposedPrice,
      deliveryDays: data.deliveryDays,
      status: 'PENDING',
    });
  },

  /**
   * Lists all proposals for a JobRequest. Restricted to the owning Client.
   * @param {string} jobId
   * @param {string} clientId
   * @returns {Promise<Object[]>}
   */
  async listJobProposals(jobId, clientId) {
    const job = await jobRepository.findById(jobId);
    if (!job) {
      throw new AppError('Job request not found.', 404);
    }

    if (job.clientId !== clientId) {
      throw new AppError(
        'Forbidden: only the job owner can view proposals for this job.',
        403
      );
    }

    return proposalRepository.findByJobId(jobId);
  },

  /**
   * Lists all proposals submitted by the authenticated freelancer.
   * @param {string} freelancerId
   * @returns {Promise<Object[]>}
   */
  async listMyProposals(freelancerId) {
    return proposalRepository.findByFreelancerId(freelancerId);
  },

  /**
   * Allows a freelancer to withdraw their PENDING proposal.
   * @param {string} proposalId
   * @param {string} freelancerId
   * @returns {Promise<Object>}
   */
  async withdrawProposal(proposalId, freelancerId) {
    const proposal = await proposalRepository.findById(proposalId);
    if (!proposal) {
      throw new AppError('Proposal not found.', 404);
    }

    if (proposal.freelancerId !== freelancerId) {
      throw new AppError('Forbidden: you can only withdraw your own proposal.', 403);
    }

    if (proposal.status !== 'PENDING') {
      throw new AppError(
        `Only PENDING proposals can be withdrawn (current status: ${proposal.status}).`,
        400
      );
    }

    return proposalRepository.updateById(proposalId, { status: 'WITHDRAWN' });
  },

  /**
   * Accepts a proposal inside a Prisma atomic transaction:
   * 1. Marks chosen proposal ACCEPTED and competing pending proposals REJECTED.
   * 2. Moves JobRequest status to IN_PROGRESS.
   * 3. Creates a unified Order (sourceType: JOB_PROPOSAL, status: IN_PROGRESS).
   * 4. Dispatches an async order notification task.
   *
   * @param {string} proposalId
   * @param {string} clientId
   * @returns {Promise<{ proposal: Object, order: Object }>}
   */
  async acceptProposal(proposalId, clientId) {
    const proposal = await proposalRepository.findById(proposalId);
    if (!proposal) {
      throw new AppError('Proposal not found.', 404);
    }

    if (proposal.jobRequest.clientId !== clientId) {
      throw new AppError('Forbidden: only the job owner can accept a proposal.', 403);
    }

    if (proposal.jobRequest.status !== 'OPEN') {
      throw new AppError(
        `Job request is no longer OPEN (current status: ${proposal.jobRequest.status}).`,
        400
      );
    }

    if (proposal.status !== 'PENDING') {
      throw new AppError(
        `Only PENDING proposals can be accepted (current status: ${proposal.status}).`,
        400
      );
    }

    const result = await proposalRepository.acceptProposalTransaction({
      proposal,
      clientId,
    });

    if (!result) {
      throw new AppError(
        'Could not accept proposal because the job is no longer OPEN.',
        409
      );
    }

    await taskService.dispatchOrderNotification({
      eventType: 'PROPOSAL_ACCEPTED_ORDER_CREATED',
      orderId: result.order.id,
      clientId: result.order.clientId,
      freelancerId: result.order.freelancerId,
      status: result.order.status,
      metadata: {
        jobRequestId: proposal.jobRequestId,
        proposalId: proposal.id,
        totalPrice: result.order.totalPrice,
      },
    });

    return {
      proposal: result.acceptedProposal,
      order: result.order,
    };
  },

  /**
   * Rejects a PENDING proposal on a job owned by the authenticated Client.
   * @param {string} proposalId
   * @param {string} clientId
   * @returns {Promise<Object>}
   */
  async rejectProposal(proposalId, clientId) {
    const proposal = await proposalRepository.findById(proposalId);
    if (!proposal) {
      throw new AppError('Proposal not found.', 404);
    }

    if (proposal.jobRequest.clientId !== clientId) {
      throw new AppError('Forbidden: only the job owner can reject a proposal.', 403);
    }

    if (proposal.status !== 'PENDING') {
      throw new AppError(
        `Only PENDING proposals can be rejected (current status: ${proposal.status}).`,
        400
      );
    }

    return proposalRepository.updateById(proposalId, { status: 'REJECTED' });
  },
};
