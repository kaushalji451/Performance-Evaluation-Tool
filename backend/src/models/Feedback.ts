import mongoose, { Schema, Model } from 'mongoose';
import { IFeedback, IFeedbackItem } from '../interfaces';
import { FeedbackParameter } from '../types';

const feedbackItemSchema = new Schema<IFeedbackItem>(
  {
    parameter: {
      type: String,
      enum: Object.values(FeedbackParameter),
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const feedbackSchema = new Schema<IFeedback>(
  {
    companyId: {
      type: String,
      required: true,
    },
    cycleId: {
      type: String,
      required: true,
    },
    managerId: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
    },
    submitted: {
      type: Boolean,
      default: false,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    feedbackItems: {
      type: [feedbackItemSchema],
      validate: {
        validator: function (items: IFeedbackItem[]) {
          return items.length === 5;
        },
        message: 'Feedback must contain exactly 5 parameters',
      },
    },
  },
  {
    timestamps: true,
  }
);

feedbackSchema.index({ companyId: 1, cycleId: 1, managerId: 1, employeeId: 1 }, { unique: true });
feedbackSchema.index({ companyId: 1, employeeId: 1 });
feedbackSchema.index({ companyId: 1, managerId: 1 });
feedbackSchema.index({ companyId: 1, cycleId: 1, submitted: 1 });

export const Feedback: Model<IFeedback> = mongoose.model<IFeedback>('Feedback', feedbackSchema);
