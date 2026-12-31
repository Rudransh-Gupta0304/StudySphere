import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const preferencesSchema = new mongoose.Schema(
  {
    compactMode: { type: Boolean, default: false },
    showWeekends: { type: Boolean, default: true },
    startWeekOnMonday: { type: Boolean, default: true },
    defaultCalendarView: {
      type: String,
      enum: ['dayGridMonth', 'timeGridWeek', 'timeGridDay'],
      default: 'dayGridMonth',
    },
    notifyAssignments: { type: Boolean, default: true },
    notifyExams: { type: Boolean, default: true },
    notifyStudyGoals: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    avatar: {
      type: String,
      default: '',
      trim: true,
    },
    avatarColor: {
      type: String,
      default: '#2563EB',
      trim: true,
    },
    university: {
      type: String,
      default: '',
      trim: true,
    },
    course: {
      type: String,
      default: 'Computer Science',
      trim: true,
    },
    semester: {
      type: String,
      default: 'Fall 2026',
      trim: true,
    },
    gpa: {
      type: String,
      default: '0.00',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    targetHoursPerWeek: {
      type: Number,
      default: 25,
      min: [1, 'Target hours must be at least 1'],
      max: [120, 'Target hours cannot exceed 120'],
    },
    preferences: {
      type: preferencesSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
