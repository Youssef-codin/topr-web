import { z } from 'zod';

export const openAccountSchema = z.object({
  username: z
    .string()
    .regex(/^[a-z0-9_]{3,30}$/, 'Use 3 to 30 lowercase letters, numbers or underscores'),
});
