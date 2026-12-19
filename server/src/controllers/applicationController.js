import Application from '../models/Application.js';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  WORK_MODES,
  SORT_FIELDS,
} from '../constants/application.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const MAX_STATUS_HISTORY = 50;
const MAX_SEARCH_LENGTH = 100;
const MAX_PAGE = 1000;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeOptionalDate = (value) => {
  if (value === '' || value === null) return null;
  if (value === undefined) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Invalid date value provided', 400);
  }
  return parsed;
};

const normalizeOptionalNumber = (value) => {
  if (value === '' || value === null) return null;
  if (value === undefined) return undefined;
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new AppError('Invalid numeric value provided', 400);
  }
  return num;
};

const pickApplicationFields = (body) => {
  const fields = {};
  const stringKeys = [
    'company',
    'role',
    'status',
    'jobType',
    'workMode',
    'location',
    'interviewRound',
    'jobUrl',
    'recruiterName',
    'recruiterEmail',
    'notes',
  ];

  for (const key of stringKeys) {
    if (body[key] !== undefined) {
      fields[key] = body[key];
    }
  }

  const appDate = normalizeOptionalDate(body.applicationDate);
  if (appDate !== undefined) fields.applicationDate = appDate;

  const interviewDate = normalizeOptionalDate(body.interviewDate);
  if (interviewDate !== undefined) fields.interviewDate = interviewDate;

  const deadline = normalizeOptionalDate(body.deadline);
  if (deadline !== undefined) fields.deadline = deadline;

  const pkg = normalizeOptionalNumber(body.packageLpa);
  if (pkg !== undefined) fields.packageLpa = pkg;

  return fields;
};

export const getApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    jobType,
    workMode,
    sortBy = 'applicationDate',
    sortOrder = 'desc',
    page = 1,
    limit = 50,
  } = req.query;

  const filter = { user: req.user._id };

  if (
    typeof status === 'string' &&
    status !== 'All' &&
    APPLICATION_STATUSES.includes(status)
  ) {
    filter.status = status;
  }
  if (typeof jobType === 'string' && jobType !== 'All' && JOB_TYPES.includes(jobType)) {
    filter.jobType = jobType;
  }
  if (
    typeof workMode === 'string' &&
    workMode !== 'All' &&
    WORK_MODES.includes(workMode)
  ) {
    filter.workMode = workMode;
  }

  const trimmedSearch = String(search).trim().slice(0, MAX_SEARCH_LENGTH);
  if (trimmedSearch) {
    const safePattern = new RegExp(escapeRegex(trimmedSearch), 'i');
    filter.$or = [
      { company: safePattern },
      { role: safePattern },
      { location: safePattern },
      { notes: safePattern },
      { recruiterName: safePattern },
    ];
  }

  const sortField = SORT_FIELDS[sortBy] || 'applicationDate';
  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const pageNum = Math.min(MAX_PAGE, Math.max(1, Number(page) || 1));
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort({ [sortField]: sortDirection, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Application.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      applications,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const interviewFilter = {
    user: userId,
    interviewDate: { $gte: startOfToday },
    status: { $nin: ['Rejected', 'Selected'] },
  };

  const [
    statusAgg,
    upcomingInterviews,
    upcomingInterviewsCount,
    upcomingDeadlines,
    recentApplications,
  ] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.find(interviewFilter).sort({ interviewDate: 1 }).limit(8),
    Application.countDocuments(interviewFilter),
    Application.find({
      user: userId,
      deadline: { $gte: startOfToday },
      status: { $nin: ['Rejected', 'Selected'] },
    })
      .sort({ deadline: 1 })
      .limit(5),
    Application.find({ user: userId }).sort({ updatedAt: -1 }).limit(6),
  ]);

  const statusCounts = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  let total = 0;
  for (const row of statusAgg) {
    if (Object.prototype.hasOwnProperty.call(statusCounts, row._id)) {
      statusCounts[row._id] = row.count;
      total += row.count;
    }
  }

  const selected = statusCounts.Selected;
  const rejected = statusCounts.Rejected;
  const active = total - selected - rejected;
  const conversionRate = total > 0 ? Math.round((selected / total) * 100) : 0;

  res.json({
    success: true,
    data: {
      total,
      selected,
      rejected,
      active,
      conversionRate,
      upcomingInterviewsCount,
      statusCounts,
      upcomingInterviews,
      upcomingDeadlines,
      recentApplications,
    },
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.json({
    success: true,
    data: { application },
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const fields = pickApplicationFields(req.body);
  const initialStatus = fields.status || 'Applied';

  const application = await Application.create({
    ...fields,
    user: req.user._id,
    status: initialStatus,
    statusHistory: [
      {
        status: initialStatus,
        changedAt: fields.applicationDate || new Date(),
        note: req.body.statusNote || 'Application created',
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: 'Application added successfully',
    data: { application },
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const updates = pickApplicationFields(req.body);
  const filter = { _id: req.params.id, user: req.user._id };

  let application;
  if (updates.status) {
    const existing = await Application.findOne(filter).select('status');
    if (!existing) {
      throw new AppError('Application not found', 404);
    }

    const updateDoc = { $set: updates };
    if (updates.status !== existing.status) {
      updateDoc.$push = {
        statusHistory: {
          $each: [
            {
              status: updates.status,
              changedAt: new Date(),
              note:
                req.body.statusNote ||
                `Updated from ${existing.status} to ${updates.status}`,
            },
          ],
          $slice: -MAX_STATUS_HISTORY,
        },
      };
    }

    application = await Application.findOneAndUpdate(filter, updateDoc, {
      new: true,
      runValidators: true,
    });
  } else {
    application = await Application.findOneAndUpdate(
      filter,
      { $set: updates },
      { new: true, runValidators: true }
    );
  }

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.json({
    success: true,
    message: 'Application updated successfully',
    data: { application },
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const filter = { _id: req.params.id, user: req.user._id };

  const historyEntry = {
    status,
    changedAt: new Date(),
    note: note || `Status updated to ${status}`,
  };

  const updateDoc = note
    ? {
        $set: { status },
        $push: {
          statusHistory: { $each: [historyEntry], $slice: -MAX_STATUS_HISTORY },
        },
      }
    : { $set: { status } };

  let application = note
    ? await Application.findOneAndUpdate(filter, updateDoc, {
        new: true,
        runValidators: true,
      })
    : await Application.findOneAndUpdate(
        { ...filter, status: { $ne: status } },
        {
          $set: { status },
          $push: {
            statusHistory: { $each: [historyEntry], $slice: -MAX_STATUS_HISTORY },
          },
        },
        { new: true, runValidators: true }
      );

  if (!application) {
    application = await Application.findOne(filter);
  }

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  res.json({
    success: true,
    message: `Status updated to ${status}`,
    data: { application },
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const deleted = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!deleted) {
    throw new AppError('Application not found', 404);
  }

  res.json({
    success: true,
    message: 'Application deleted successfully',
    data: { id: deleted._id },
  });
});
