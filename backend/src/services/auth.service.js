import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { userRepository } from '../repositories/user.repository.js';
import { storageService } from './storage.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Generates a signed JWT for an authenticated user.
 * @param {{ id: string, role: string, email: string }} user
 * @returns {string}
 */
const signAccessToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

export const authService = {
  /**
   * Registers a new CLIENT or FREELANCER user and returns user details + JWT.
   * @param {Object} input
   * @param {string} input.name
   * @param {string} input.email
   * @param {string} input.password
   * @param {'CLIENT'|'FREELANCER'} input.role
   * @param {string} [input.bio]
   * @param {string[]} [input.skills]
   * @returns {Promise<{ user: Object, token: string }>}
   */
  async register({ name, email, password, role, bio, skills }) {
    const existing = await userRepository.findByEmailWithPassword(email);
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepository.create({
      name,
      email,
      passwordHash,
      role,
      bio: bio ?? null,
      skills: skills ?? [],
    });

    const token = signAccessToken(user);
    return { user, token };
  },

  /**
   * Authenticates a user by email and password and returns user details + JWT.
   * @param {{ email: string, password: string }} input
   * @returns {Promise<{ user: Object, token: string }>}
   */
  async login({ email, password }) {
    const userRecord = await userRepository.findByEmailWithPassword(email);
    if (!userRecord) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, userRecord.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const { passwordHash: _removed, ...user } = userRecord;
    const token = signAccessToken(user);
    return { user, token };
  },

  /**
   * Retrieves a user profile by ID.
   * @param {string} userId
   * @returns {Promise<Object>}
   */
  async getUserById(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return user;
  },

  /**
   * Updates the authenticated user's profile fields.
   * @param {string} userId
   * @param {{ name?: string, bio?: string|null, skills?: string[] }} updates
   * @returns {Promise<Object>}
   */
  async updateProfile(userId, updates) {
    return userRepository.updateById(userId, updates);
  },

  /**
   * Uploads a profile avatar to public storage and updates User.avatarUrl.
   * @param {string} userId
   * @param {Express.Multer.File} file
   * @returns {Promise<Object>}
   */
  async uploadAvatar(userId, file) {
    if (!file) {
      throw new AppError('Avatar image file is required.', 400);
    }

    const { url } = await storageService.uploadPublicFile({
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
      folder: 'avatars',
    });

    return userRepository.updateById(userId, { avatarUrl: url });
  },
};
