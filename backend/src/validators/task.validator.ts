import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Title is required' })
      .min(1, 'Title cannot be empty')
      .max(255, 'Title must not exceed 255 characters'),
    description: z
      .string()
      .max(1000, 'Description must not exceed 1000 characters')
      .optional(),
    status: z.enum(['PENDING', 'COMPLETED']).optional(),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(1, 'Title cannot be empty')
      .max(255, 'Title must not exceed 255 characters')
      .optional(),
    description: z
      .string()
      .max(1000, 'Description must not exceed 1000 characters')
      .nullable()
      .optional(),
    status: z.enum(['PENDING', 'COMPLETED']).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid task ID'),
  }),
});

export const taskParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid task ID'),
  }),
});

export const taskQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    status: z.enum(['PENDING', 'COMPLETED']).optional(),
    search: z.string().optional(),
  }),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>['body'];
