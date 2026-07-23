import { z } from 'zod';
import { FeedbackParameter } from '../types';

const feedbackItemSchema = z.object({
  parameter: z.nativeEnum(FeedbackParameter),
  score: z.number().int().min(1).max(5),
  comment: z.string().min(1, 'Comment is required').max(500),
});

export const createFeedbackSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  cycleId: z.string().min(1, 'Cycle ID is required'),
  feedbackItems: z
    .array(feedbackItemSchema)
    .length(5, 'Feedback must contain exactly 5 parameters'),
});

export const updateFeedbackSchema = z.object({
  feedbackItems: z
    .array(feedbackItemSchema)
    .length(5, 'Feedback must contain exactly 5 parameters'),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
export type UpdateFeedbackInput = z.infer<typeof updateFeedbackSchema>;
