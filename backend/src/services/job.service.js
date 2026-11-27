import { jobRepository } from '../repositories/job.repository.js';
import { AppError } from '../utils/AppError.js';

export const jobService = {
  /**
   * Publishes a new Client JobRequest in OPEN status.
   * @param {string} clientId
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async createJob(clientId, data) {
    return jobRepository.create({
      ...data,
      clientId,
      status: 'OPEN',
    });
  },

  /**
   * Lists public JobRequests with filters and pagination.
   * @param {Object} query
   * @returns {Promise<{ items: Object[], meta: Object }>}
   */
  async listJobs(query) {
    const { search, category, skill, minBudget, maxBudget, status, clientId, page, limit } = query;

    const where = {};

    if (status) {
      where.status = status;
    }

    if (clientId) {
      where.clientId = clientId;
    }

    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (skill) {
      where.requiredSkills = { has: skill };
    }

    if (minBudget !== undefined) {
      where.budgetMax = { gte: minBudget };
    }

    if (maxBudget !== undefined) {
      where.budgetMin = { lte: maxBudget };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;
    const { items, total } = await jobRepository.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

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
   * Retrieves a single JobRequest by ID.
   * @param {string} jobId
   * @returns {Promise<Object>}
   */
  async getJobById(jobId) {
    const job = await jobRepository.findById(jobId);
    if (!job) {
      throw new AppError('Job request not found.', 404);
    }
    return job;
  },

  /**
   * Updates a JobRequest after verifying client ownership and valid state.
   * @param {string} jobId
   * @param {string} clientId
   * @param {Object} updates
   * @returns {Promise<Object>}
   */
  async updateJob(jobId, clientId, updates) {
    const existing = await this.getJobById(jobId);
    if (existing.clientId !== clientId) {
      throw new AppError('Forbidden: you can only update your own job postings.', 403);
    }

    if (existing.status !== 'OPEN') {
      throw new AppError(
        `Cannot modify a job request with status "${existing.status}". Only OPEN jobs can be edited.`,
        400
      );
    }

    const budgetMin = updates.budgetMin ?? existing.budgetMin;
    const budgetMax = updates.budgetMax ?? existing.budgetMax;
    if (budgetMax < budgetMin) {
      throw new AppError('budgetMax must be greater than or equal to budgetMin.', 400);
    }

    return jobRepository.updateById(jobId, updates);
  },

  /**
   * Deletes an OPEN or CANCELLED JobRequest owned by the client.
   * @param {string} jobId
   * @param {string} clientId
   * @returns {Promise<void>}
   */
  async deleteJob(jobId, clientId) {
    const existing = await this.getJobById(jobId);
    if (existing.clientId !== clientId) {
      throw new AppError('Forbidden: you can only delete your own job postings.', 403);
    }

    if (!['OPEN', 'CANCELLED'].includes(existing.status)) {
      throw new AppError(
        `Cannot delete a job request with status "${existing.status}".`,
        400
      );
    }

    await jobRepository.deleteById(jobId);
  },
};
