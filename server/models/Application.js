import mongoose from 'mongoose';

export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time'];
export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    position: {
      type: String,
      required: [true, 'Job position is required'],
      trim: true,
      maxlength: [120, 'Job position cannot exceed 120 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be Internship, Full-time, or Part-time',
      },
      required: [true, 'Job type is required'],
      default: 'Full-time',
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be Applied, Interview, Selected, or Rejected',
      },
      required: [true, 'Application status is required'],
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      required: [true, 'Applied date is required'],
      default: Date.now,
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: [500, 'Job link cannot exceed 500 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ userId: 1, status: 1, appliedDate: -1 });
applicationSchema.index({ userId: 1, createdAt: -1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
