import { Role } from '@prisma/client';
import { AppUser } from '@/lib/auth';

export function ensureAdmin(user: AppUser | null) {
  if (!user || user.role !== Role.ADMIN) {
    const error = new Error('Forbidden');
    (error as any).status = 403;
    throw error;
  }
}
