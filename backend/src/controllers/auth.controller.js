import { authService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    return sendSuccess(res, 201, 'User registered successfully.', result);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    return sendSuccess(res, 200, 'Login successful.', result);
  }),

  getMe: asyncHandler(async (req, res) => {
    const user = await authService.getUserById(req.user.id);
    return sendSuccess(res, 200, 'Profile fetched successfully.', user);
  }),

  getUserById: asyncHandler(async (req, res) => {
    const user = await authService.getUserById(req.params.id);
    return sendSuccess(res, 200, 'User profile fetched successfully.', user);
  }),

  updateMe: asyncHandler(async (req, res) => {
    const user = await authService.updateProfile(req.user.id, req.body);
    return sendSuccess(res, 200, 'Profile updated successfully.', user);
  }),

  uploadAvatar: asyncHandler(async (req, res) => {
    const user = await authService.uploadAvatar(req.user.id, req.file);
    return sendSuccess(res, 200, 'Avatar uploaded successfully.', user);
  }),
};
