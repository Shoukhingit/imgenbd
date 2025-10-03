import { auth, currentUser as clerkCurrentUser } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { Role } from '@prisma/client';

export type AppUser = {
  id: string;
  email: string;
  role: Role;
  credits: number;
};

export async function currentUser(): Promise<AppUser | null> {
  const { userId } = auth();
  if (!userId) return null;

  const clerkUser = await clerkCurrentUser();
  if (!clerkUser || !clerkUser.emailAddresses.length) {
    return null;
  }

  const primaryEmail = clerkUser.primaryEmailAddress?.emailAddress ?? clerkUser.emailAddresses[0].emailAddress;

  const user = await db.user.upsert({
    where: { email: primaryEmail },
    update: {},
    create: {
      email: primaryEmail,
      role: Role.USER,
      credits: 0
    }
  });

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    credits: user.credits
  };
}

export async function requireUser(): Promise<AppUser> {
  const user = await currentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}
