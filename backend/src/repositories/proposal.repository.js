import { prisma } from '../config/db.js';

const FREELANCER_PROPOSAL_SELECT = {
  id: true,
  name: true,
  email: true,
  bio: true,
  skills: true,
  avatarUrl: true,
  ratingAvg: true,
  reviewCount: true,
  aiReviewSummary: true,
};

export const proposalRepository = {
  create: (data) =>
    prisma.proposal.create({
      data,
      include: {
        freelancer: { select: FREELANCER_PROPOSAL_SELECT },
        jobRequest: {
          select: { id: true, title: true, status: true, clientId: true },
        },
      },
    }),

  findById: (id) =>
    prisma.proposal.findUnique({
      where: { id },
      include: {
        freelancer: { select: FREELANCER_PROPOSAL_SELECT },
        jobRequest: true,
      },
    }),

  findByJobId: (jobRequestId) =>
    prisma.proposal.findMany({
      where: { jobRequestId },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        freelancer: { select: FREELANCER_PROPOSAL_SELECT },
      },
    }),

  findByFreelancerId: (freelancerId) =>
    prisma.proposal.findMany({
      where: { freelancerId },
      orderBy: { createdAt: 'desc' },
      include: {
        jobRequest: {
          select: {
            id: true,
            title: true,
            category: true,
            budgetMin: true,
            budgetMax: true,
            status: true,
            client: { select: { id: true, name: true } },
          },
        },
      },
    }),

  updateById: (id, data) =>
    prisma.proposal.update({
      where: { id },
      data,
      include: {
        freelancer: { select: FREELANCER_PROPOSAL_SELECT },
        jobRequest: true,
      },
    }),

  /**
   * Atomically accepts one proposal, rejects competing pending proposals,
   * sets JobRequest to IN_PROGRESS, and creates a linked Order.
   */
  acceptProposalTransaction: async ({ proposal, clientId }) => {
    return prisma.$transaction(async (tx) => {
      const updatedJob = await tx.jobRequest.updateMany({
        where: { id: proposal.jobRequestId, status: 'OPEN' },
        data: { status: 'IN_PROGRESS' },
      });

      if (updatedJob.count === 0) {
        return null;
      }

      const acceptedProposal = await tx.proposal.update({
        where: { id: proposal.id },
        data: { status: 'ACCEPTED' },
      });

      await tx.proposal.updateMany({
        where: {
          jobRequestId: proposal.jobRequestId,
          id: { not: proposal.id },
          status: 'PENDING',
        },
        data: { status: 'REJECTED' },
      });

      const order = await tx.order.create({
        data: {
          sourceType: 'JOB_PROPOSAL',
          jobRequestId: proposal.jobRequestId,
          proposalId: proposal.id,
          clientId,
          freelancerId: proposal.freelancerId,
          totalPrice: proposal.proposedPrice,
          requirements: proposal.coverLetter,
          status: 'IN_PROGRESS',
        },
        include: {
          jobRequest: { select: { id: true, title: true } },
          proposal: { select: { id: true, proposedPrice: true, deliveryDays: true } },
          client: { select: { id: true, name: true, email: true } },
          freelancer: { select: { id: true, name: true, email: true } },
        },
      });

      return { acceptedProposal, order };
    });
  },
};
