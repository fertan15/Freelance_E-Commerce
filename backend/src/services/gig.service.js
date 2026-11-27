import { gigRepository } from '../repositories/gig.repository.js';
import { storageService } from './storage.service.js';
import { AppError } from '../utils/AppError.js';

export const gigService = {
  /**
   * Creates a new Freelancer Gig listing.
   * @param {string} freelancerId
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async createGig(freelancerId, data) {
    return gigRepository.create({
      ...data,
      freelancerId,
    });
  },

  /**
   * Searches and filters public Gig listings with pagination.
   * @param {Object} query
   * @returns {Promise<{ items: Object[], meta: Object }>}
   */
  async listGigs(query) {
    const { search, category, minPrice, maxPrice, freelancerId, isActive, sortBy, page, limit } =
      query;

    const where = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    } else if (!freelancerId) {
      where.isActive = true;
    }

    if (freelancerId) {
      where.freelancerId = freelancerId;
    }

    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.priceBasic = {};
      if (minPrice !== undefined) where.priceBasic.gte = minPrice;
      if (maxPrice !== undefined) where.priceBasic.lte = maxPrice;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search.toLowerCase() } },
      ];
    }

    let orderBy = { createdAt: 'desc' };
    if (sortBy === 'price_asc') orderBy = { priceBasic: 'asc' };
    if (sortBy === 'price_desc') orderBy = { priceBasic: 'desc' };

    const skip = (page - 1) * limit;
    const { items, total } = await gigRepository.findMany({ where, orderBy, skip, take: limit });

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
   * Fetches a single Gig by ID.
   * @param {string} gigId
   * @returns {Promise<Object>}
   */
  async getGigById(gigId) {
    const gig = await gigRepository.findById(gigId);
    if (!gig) {
      throw new AppError('Gig not found.', 404);
    }
    return gig;
  },

  /**
   * Updates a Gig after verifying freelancer ownership and tier pricing ordering.
   * @param {string} gigId
   * @param {string} freelancerId
   * @param {Object} updates
   * @returns {Promise<Object>}
   */
  async updateGig(gigId, freelancerId, updates) {
    const existing = await this.getGigById(gigId);
    if (existing.freelancerId !== freelancerId) {
      throw new AppError('Forbidden: you can only update your own gigs.', 403);
    }

    const priceBasic = updates.priceBasic ?? existing.priceBasic;
    const priceStandard = updates.priceStandard ?? existing.priceStandard;
    const pricePremium = updates.pricePremium ?? existing.pricePremium;

    if (!(priceBasic <= priceStandard && priceStandard <= pricePremium)) {
      throw new AppError(
        'Pricing tiers must satisfy priceBasic <= priceStandard <= pricePremium.',
        400
      );
    }

    return gigRepository.updateById(gigId, updates);
  },

  /**
   * Deletes a Gig after verifying freelancer ownership.
   * @param {string} gigId
   * @param {string} freelancerId
   * @returns {Promise<void>}
   */
  async deleteGig(gigId, freelancerId) {
    const existing = await this.getGigById(gigId);
    if (existing.freelancerId !== freelancerId) {
      throw new AppError('Forbidden: you can only delete your own gigs.', 403);
    }
    await gigRepository.deleteById(gigId);
  },

  /**
   * Uploads a Gig thumbnail image after verifying freelancer ownership.
   * @param {string} gigId
   * @param {string} freelancerId
   * @param {Express.Multer.File} file
   * @returns {Promise<Object>}
   */
  async uploadThumbnail(gigId, freelancerId, file) {
    if (!file) {
      throw new AppError('Thumbnail image file is required.', 400);
    }

    const existing = await this.getGigById(gigId);
    if (existing.freelancerId !== freelancerId) {
      throw new AppError('Forbidden: you can only update your own gig thumbnail.', 403);
    }

    const { url } = await storageService.uploadPublicFile({
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
      folder: 'gigs',
    });

    return gigRepository.updateById(gigId, { thumbnailUrl: url });
  },
};
