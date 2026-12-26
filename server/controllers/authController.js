import User from '../models/User.js';
import {
  CSRF_COOKIE_NAME,
  clearAuthCookie,
  issueCsrfToken,
  setAuthCookie,
} from '../utils/generateToken.js';
import { validateLoginInput, validateRegisterInput } from '../utils/validators.js';

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

// @desc    Issue or return CSRF token for double-submit cookie protection
// @route   GET /api/auth/csrf-token
// @access  Public
export const getCsrfToken = (req, res) => {
  const existing = req.cookies?.[CSRF_COOKIE_NAME];
  const csrfToken = issueCsrfToken(res, existing);

  res.status(200).json({
    success: true,
    csrfToken,
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateRegisterInput(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0] || 'Validation failed.',
        errors,
      });
    }

    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
        errors: { email: 'An account with this email address already exists.' },
      });
    }

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    setAuthCookie(res, user._id);
    const csrfToken = issueCsrfToken(res);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: formatUser(user),
      csrfToken,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user and issue HTTP-only JWT cookie
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateLoginInput(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0] || 'Validation failed.',
        errors,
      });
    }

    const user = await User.findOne({ email: data.email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordMatch = await user.comparePassword(data.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    setAuthCookie(res, user._id);
    const csrfToken = issueCsrfToken(res);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: formatUser(user),
      csrfToken,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user and clear authentication cookie
// @route   POST /api/auth/logout
// @access  Public (CSRF-protected)
export const logout = (req, res) => {
  clearAuthCookie(res);
  const csrfToken = issueCsrfToken(res);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
    csrfToken,
  });
};

// @desc    Get currently authenticated user
// @route   GET /api/auth/me
// @access  Private
export const getMe = (req, res) => {
  const existing = req.cookies?.[CSRF_COOKIE_NAME];
  const csrfToken = issueCsrfToken(res, existing);

  res.status(200).json({
    success: true,
    user: formatUser(req.user),
    csrfToken,
  });
};
