import { z } from 'zod';

export const guestSessionSchema = z.object({
  id: z.string().min(1),
  kind: z.literal('guest'),
  createdAt: z.string().min(1),
  lastSeenAt: z.string().min(1),
});

export type GuestSessionDto = z.infer<typeof guestSessionSchema>;
