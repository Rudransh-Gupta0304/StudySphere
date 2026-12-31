import mongoose from 'mongoose';

export const EVENT_TYPES = [
  'Classes',
  'Assignments',
  'Tests & Exams',
  'Study Sessions',
  'Personal Events',
];

export const EVENT_TYPE_TO_CATEGORY = {
  Classes: 'classes',
  Assignments: 'assignments',
  'Tests & Exams': 'exams',
  'Study Sessions': 'study',
  'Personal Events': 'personal',
};

export const CATEGORY_TO_EVENT_TYPE = {
  classes: 'Classes',
  assignments: 'Assignments',
  exams: 'Tests & Exams',
  study: 'Study Sessions',
  personal: 'Personal Events',
};

export const EVENT_TYPE_COLORS = {
  Classes: '#3B82F6',
  Assignments: '#F59E0B',
  'Tests & Exams': '#EF4444',
  'Study Sessions': '#10B981',
  'Personal Events': '#A78BFA',
};

const eventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [180, 'Title cannot exceed 180 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    eventType: {
      type: String,
      enum: EVENT_TYPES,
      default: 'Classes',
    },
    category: {
      type: String,
      enum: ['classes', 'assignments', 'exams', 'study', 'personal'],
      default: 'classes',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    allDay: {
      type: Boolean,
      default: false,
    },
    location: {
      type: String,
      default: '',
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      default: null,
    },
    color: {
      type: String,
      default: '#3B82F6',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

eventSchema.index({ user: 1, startDate: 1 });
eventSchema.index({ user: 1, eventType: 1 });

export const Event = mongoose.model('Event', eventSchema);
