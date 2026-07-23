import { z } from 'zod';
import { FeedbackCycleStatus } from '../types';

export const createCycleSchema = z.object({
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2030),
  status: z.nativeEnum(FeedbackCycleStatus).optional(),
});

export const updateCycleStatusSchema = z.object({
  status: z.nativeEnum(FeedbackCycleStatus),
});

export type CreateCycleInput = z.infer<typeof createCycleSchema>;
export type UpdateCycleStatusInput = z.infer<typeof updateCycleStatusSchema>;
