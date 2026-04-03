import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  identifier: z
    .string()
    .min(1, 'Identifier is required')
    .max(10)
    .regex(/^[A-Z][A-Z0-9]*$/, 'Identifier must be uppercase letters/numbers, starting with a letter'),
  description: z.string().max(1000).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(1000).nullable().optional(),
});
