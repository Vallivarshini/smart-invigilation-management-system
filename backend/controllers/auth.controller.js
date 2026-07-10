import * as authService from '../services/auth.service.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';

export const register = asyncHandler(async (req, res, next) => {
  const { user, token } = await authService.registerUser(
    req.body,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 217, true, 'User registered successfully', { user, token });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password, rememberMe } = req.body;
  const { user, token } = await authService.loginUser(
    email,
    password,
    !!rememberMe,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, 'Login successful', { user, token });
});

export const forgotPassword = asyncHandler(async (req, res, next) => {
  // Use CLIENT_URL from env, fall back to origin
  const clientUrl = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
  await authService.forgotPassword(
    req.body.email,
    clientUrl,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, 'Password reset link sent to your email');
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { user, token } = await authService.resetPassword(
    req.params.token,
    req.body.password,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, 'Password reset successful', { user, token });
});

export const changePassword = asyncHandler(async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;
  const { user, token } = await authService.changePassword(
    req.user._id,
    oldPassword,
    newPassword,
    req.ip,
    req.get('User-Agent')
  );

  sendResponse(res, 200, true, 'Password updated successfully', { user, token });
});

export const getMe = asyncHandler(async (req, res, next) => {
  const user = await authService.getMe(req.user._id);
  sendResponse(res, 200, true, 'User profile fetched successfully', { user });
});
