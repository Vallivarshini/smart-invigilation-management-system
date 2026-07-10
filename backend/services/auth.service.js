import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../models/user.model.js';
import { AuditLog } from '../models/auditLog.model.js';
import { AppError } from '../utilities/appError.js';
import { sendEmail } from './email.service.js';
import { TOKEN_EXPIRY } from '../utilities/constants.js';

// Generate JWT token
const generateToken = (userId, rememberMe) => {
  const expiresIn = rememberMe ? TOKEN_EXPIRY.REMEMBER_ME : TOKEN_EXPIRY.NORMAL;
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn });
};

// Register Service
export const registerUser = async (userData, ipAddress, userAgent) => {
  const { name, email, password, role } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email is already registered', 400);
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role
  });

  // Log audit
  await AuditLog.create({
    userId: user._id,
    action: 'USER_REGISTERED',
    details: `User registered with role ${user.role}`,
    ipAddress,
    userAgent
  });

  // Remove password from output
  user.password = undefined;

  const token = generateToken(user._id, false);

  return { user, token };
};

// Login Service
export const loginUser = async (email, password, rememberMe, ipAddress, userAgent) => {
  // Check if user exists and password is select false
  const user = await User.findOne({ email }).select('+password');
  
  if (!user || !(await user.comparePassword(password))) {
    // Audit failed login attempt (userId will be null)
    await AuditLog.create({
      action: 'LOGIN_FAILED',
      details: `Failed login attempt for email: ${email}`,
      ipAddress,
      userAgent
    });
    throw new AppError('Invalid email or password', 401);
  }

  if (user.status === 'Inactive') {
    throw new AppError('Your account has been deactivated. Contact Admin.', 403);
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Log audit
  await AuditLog.create({
    userId: user._id,
    action: 'LOGIN_SUCCESS',
    details: 'User logged in successfully',
    ipAddress,
    userAgent
  });

  const token = generateToken(user._id, rememberMe);

  // Exclude password from output
  user.password = undefined;

  return { user, token };
};

// Forgot Password Service
export const forgotPassword = async (email, hostUrl, ipAddress, userAgent) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError('No user found with that email address', 404);
  }

  // Generate random token
  const resetToken = crypto.randomBytes(32).toString('hex');

  // Hash token and set it in DB
  user.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

  await user.save({ validateBeforeSave: false });

  // Create reset URL
  const resetUrl = `${hostUrl}/reset-password/${resetToken}`;

  // Send Email
  const message = `Forgot your password? Reset it here:\n\n${resetUrl}\n\nThis link will expire in 10 minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px; max-width: 600px;">
      <h2 style="color: #3b82f6;">Smart Invigilation Management System</h2>
      <p>Hello ${user.name},</p>
      <p>We received a request to reset your password. Click the button below to secure your account:</p>
      <div style="margin: 24px 0;">
        <a href="${resetUrl}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      <p style="color: #666; font-size: 12px;">This link will expire in 10 minutes. If you did not request a password reset, please ignore this email.</p>
    </div>
  `;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Password Reset Request (Valid for 10 minutes)',
      message,
      html
    });

    await AuditLog.create({
      userId: user._id,
      action: 'PASSWORD_RESET_REQUESTED',
      details: 'Password reset link sent to email',
      ipAddress,
      userAgent
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    throw new AppError('There was an error sending the recovery email. Try again later.', 500);
  }
};

// Reset Password Service
export const resetPassword = async (token, password, ipAddress, userAgent) => {
  // Hash token to compare with DB
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    throw new AppError('Token is invalid or has expired', 400);
  }

  // Update password and clear reset fields
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  await AuditLog.create({
    userId: user._id,
    action: 'PASSWORD_RESET_SUCCESS',
    details: 'Password reset completed successfully',
    ipAddress,
    userAgent
  });

  const authToken = generateToken(user._id, false);
  return { user, token: authToken };
};

// Change Password Service
export const changePassword = async (userId, oldPassword, newPassword, ipAddress, userAgent) => {
  const user = await User.findById(userId).select('+password');
  if (!user || !(await user.comparePassword(oldPassword))) {
    throw new AppError('Incorrect current password', 400);
  }

  user.password = newPassword;
  await user.save();

  await AuditLog.create({
    userId: user._id,
    action: 'PASSWORD_CHANGED',
    details: 'Password changed by user',
    ipAddress,
    userAgent
  });

  const token = generateToken(user._id, false);
  return { user, token };
};

// Get Me Service
export const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User no longer exists', 404);
  }
  return user;
};
