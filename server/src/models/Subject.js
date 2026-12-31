import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      trim: true,
      uppercase: true,
      maxlength: [24, 'Subject code cannot exceed 24 characters'],
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [120, 'Subject name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    color: {
      type: String,
      default: '#3B82F6',
      trim: true,
    },
    instructor: {
      type: String,
      default: 'TBA',
      trim: true,
    },
    credits: {
      type: Number,
      default: 3,
      min: 0,
      max: 12,
    },
    syllabusCompleted: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    studyHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    nextClass: {
      type: String,
      default: 'Schedule flexible',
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

subjectSchema.index({ user: 1, code: 1 });

export const Subject = mongoose.model('Subject', subjectSchema);
