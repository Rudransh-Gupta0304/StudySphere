export const EVENT_CATEGORIES = {
  classes: {
    id: 'classes',
    label: 'Classes',
    color: '#3B82F6',
    softBg: 'rgba(59, 130, 246, 0.14)',
  },
  assignments: {
    id: 'assignments',
    label: 'Assignments',
    color: '#F59E0B',
    softBg: 'rgba(245, 158, 11, 0.14)',
  },
  exams: {
    id: 'exams',
    label: 'Tests & Exams',
    color: '#EF4444',
    softBg: 'rgba(239, 68, 68, 0.14)',
  },
  study: {
    id: 'study',
    label: 'Study Sessions',
    color: '#10B981',
    softBg: 'rgba(16, 185, 129, 0.14)',
  },
  personal: {
    id: 'personal',
    label: 'Personal Events',
    color: '#A78BFA',
    softBg: 'rgba(167, 139, 250, 0.16)',
  },
};

export const CATEGORY_LIST = Object.values(EVENT_CATEGORIES);

export const COMPLETED_COLOR = '#06B6D4';

export const SUBJECT_COLOR_PRESETS = [
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#A78BFA',
  '#06B6D4',
  '#EC4899',
  '#6366F1',
];

export const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];
