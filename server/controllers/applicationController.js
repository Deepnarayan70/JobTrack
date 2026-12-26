import mongoose from 'mongoose';
import Application, { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';
import {
  escapeRegex,
  isValidObjectId,
  validateApplicationInput,
} from '../utils/validators.js';

// @desc    Create a new job application
// @route   POST /api/applications
// @access  Private
export const createApplication = async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateApplicationInput(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0] || 'Validation failed.',
        errors,
      });
    }

    const application = await Application.create({
      ...data,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Job application added successfully.',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all job applications for the logged-in user (supports search & status filter)
// @route   GET /api/applications
// @access  Private
export const getApplications = async (req, res, next) => {
  try {
    const { search, status, jobType, sort = 'newest', limit } = req.query;

    const filter = { userId: req.user._id };

    if (status && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
        });
      }
      filter.status = status;
    }

    if (jobType && jobType !== 'All') {
      if (!JOB_TYPES.includes(jobType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid job type filter. Must be one of: ${JOB_TYPES.join(', ')}.`,
        });
      }
      filter.jobType = jobType;
    }

    if (typeof search === 'string' && search.trim()) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { company: safePattern },
        { position: safePattern },
        { location: safePattern },
      ];
    }

    const sortOptions = {
      newest: { appliedDate: -1, createdAt: -1 },
      oldest: { appliedDate: 1, createdAt: 1 },
      company: { company: 1, createdAt: -1 },
      updated: { updatedAt: -1 },
    };

    let query = Application.find(filter).sort(sortOptions[sort] || sortOptions.newest);

    const parsedLimit = Number.parseInt(limit, 10);
    if (Number.isInteger(parsedLimit) && parsedLimit > 0 && parsedLimit <= 100) {
      query = query.limit(parsedLimit);
    }

    const applications = await query;

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard application statistics using MongoDB aggregation
// @route   GET /api/applications/stats
// @access  Private
export const getApplicationStats = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    const aggregated = await Application.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const statusCounts = {
      Applied: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };

    let total = 0;
    for (const item of aggregated) {
      if (Object.prototype.hasOwnProperty.call(statusCounts, item._id)) {
        statusCounts[item._id] = item.count;
      }
      total += item.count;
    }

    const recentApplications = await Application.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        total,
        applied: statusCounts.Applied,
        interview: statusCounts.Interview,
        selected: statusCounts.Selected,
        rejected: statusCounts.Rejected,
      },
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single job application by ID (scoped to authenticated user)
// @route   GET /api/applications/:id
// @access  Private
export const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID.',
      });
    }

    const application = await Application.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing job application (scoped to authenticated user)
// @route   PUT /api/applications/:id
// @access  Private
export const updateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID.',
      });
    }

    const { isValid, errors, data } = validateApplicationInput(req.body, { partial: true });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0] || 'Validation failed.',
        errors,
      });
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update.',
      });
    }

    const application = await Application.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Job application updated successfully.',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job application (scoped to authenticated user)
// @route   DELETE /api/applications/:id
// @access  Private
export const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID.',
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Job application deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
