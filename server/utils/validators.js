import mongoose from 'mongoose';
import { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const escapeRegex = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

export const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === String(id);
};

export const isValidHttpUrl = (value) => {
  if (!value || !String(value).trim()) {
    return true;
  }

  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateRegisterInput = (body = {}) => {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (name.length > 80) {
    errors.name = 'Full name cannot exceed 80 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (password.length > 72) {
    errors.password = 'Password cannot exceed 72 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, password },
  };
};

export const validateLoginInput = (body = {}) => {
  const errors = {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
};

export const validateApplicationInput = (body = {}, { partial = false } = {}) => {
  const errors = {};
  const data = {};

  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  if (!partial || has('company')) {
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    if (!company) {
      errors.company = 'Company name is required.';
    } else if (company.length > 120) {
      errors.company = 'Company name cannot exceed 120 characters.';
    } else {
      data.company = company;
    }
  }

  if (!partial || has('position')) {
    const position = typeof body.position === 'string' ? body.position.trim() : '';
    if (!position) {
      errors.position = 'Job position is required.';
    } else if (position.length > 120) {
      errors.position = 'Job position cannot exceed 120 characters.';
    } else {
      data.position = position;
    }
  }

  if (!partial || has('location')) {
    const location = typeof body.location === 'string' ? body.location.trim() : '';
    if (!location) {
      errors.location = 'Location is required.';
    } else if (location.length > 120) {
      errors.location = 'Location cannot exceed 120 characters.';
    } else {
      data.location = location;
    }
  }

  if (!partial || has('jobType')) {
    const jobType = typeof body.jobType === 'string' ? body.jobType.trim() : '';
    if (!jobType) {
      errors.jobType = 'Job type is required.';
    } else if (!JOB_TYPES.includes(jobType)) {
      errors.jobType = `Job type must be one of: ${JOB_TYPES.join(', ')}.`;
    } else {
      data.jobType = jobType;
    }
  }

  if (!partial || has('status')) {
    const status = typeof body.status === 'string' ? body.status.trim() : 'Applied';
    if (!APPLICATION_STATUSES.includes(status)) {
      errors.status = `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`;
    } else {
      data.status = status;
    }
  }

  if (!partial || has('appliedDate')) {
    const rawDate = body.appliedDate;
    if (!rawDate && !partial) {
      data.appliedDate = new Date();
    } else if (rawDate) {
      const parsedDate = new Date(rawDate);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.appliedDate = 'Please provide a valid applied date.';
      } else {
        data.appliedDate = parsedDate;
      }
    } else {
      errors.appliedDate = 'Applied date is required.';
    }
  }

  if (!partial || has('jobLink')) {
    const jobLink = typeof body.jobLink === 'string' ? body.jobLink.trim() : '';
    if (jobLink.length > 500) {
      errors.jobLink = 'Job posting URL cannot exceed 500 characters.';
    } else if (jobLink && !isValidHttpUrl(jobLink)) {
      errors.jobLink = 'Job posting URL must start with http:// or https://';
    } else {
      data.jobLink = jobLink;
    }
  }

  if (!partial || has('notes')) {
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    if (notes.length > 2000) {
      errors.notes = 'Notes cannot exceed 2000 characters.';
    } else {
      data.notes = notes;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data,
  };
};
