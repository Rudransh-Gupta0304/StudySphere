import mongoose from 'mongoose';
import { Subject } from '../models/Subject.js';
import { ApiError } from './apiResponse.js';

export function assertValidObjectId(id, label = 'Resource ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
}

export async function resolveUserSubject(userId, subjectId) {
  if (subjectId === undefined) return undefined;
  if (subjectId === null || subjectId === '') return null;

  assertValidObjectId(subjectId, 'subject ID');
  const subject = await Subject.findOne({ _id: subjectId, user: userId }).select(
    '_id'
  );
  if (!subject) {
    throw new ApiError(404, 'Referenced subject not found');
  }
  return subject._id;
}
