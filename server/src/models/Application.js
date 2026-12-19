import mongoose from 'mongoose';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  WORK_MODES,
} from '../constants/application.js';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [100, 'Job role cannot exceed 100 characters'],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Invalid application status',
      },
      default: 'Applied',
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      default: 'Full-time',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'On-site',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
      default: '',
    },
    packageLpa: {
      type: Number,
      min: [0, 'Package cannot be negative'],
      max: [1000, 'Please enter a realistic package value'],
      default: null,
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    interviewRound: {
      type: String,
      trim: true,
      maxlength: [100, 'Interview round cannot exceed 100 characters'],
      default: '',
    },
    deadline: {
      type: Date,
      default: null,
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL cannot exceed 500 characters'],
      default: '',
    },
    recruiterName: {
      type: String,
      trim: true,
      maxlength: [80, 'Recruiter name cannot exceed 80 characters'],
      default: '',
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [120, 'Recruiter email cannot exceed 120 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, applicationDate: -1 });
applicationSchema.index({ user: 1, interviewDate: 1 });
applicationSchema.index({ user: 1, deadline: 1 });
applicationSchema.index({ user: 1, updatedAt: -1 });
applicationSchema.index({ user: 1, company: 1, role: 1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
