import mongoose, { Schema, Model } from 'mongoose';
import { IFeedbackCycle } from '../interfaces';
import { FeedbackCycleStatus } from '../types';

const feedbackCycleSchema = new Schema<IFeedbackCycle>(
  {
    companyId: {
      type: String,
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(FeedbackCycleStatus),
      default: FeedbackCycleStatus.OPEN,
    },
  },
  {
    timestamps: true,
  }
);

feedbackCycleSchema.index({ companyId: 1, month: 1, year: 1 }, { unique: true });
feedbackCycleSchema.index({ companyId: 1, status: 1 });

export const FeedbackCycle: Model<IFeedbackCycle> = mongoose.model<IFeedbackCycle>(
  'FeedbackCycle',
  feedbackCycleSchema
);
