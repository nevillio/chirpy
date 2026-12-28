import { asc, eq } from 'drizzle-orm';
import type { NewUser, User } from '../../types.ts';
import { db } from '../index.ts';
import { users } from '../schema.ts';

export async function createUser(user: NewUser): Promise<User | undefined> {
	const [result] = await db
		.insert(users)
		.values(user)
		.onConflictDoNothing()
		.returning();
	return result;
}

export async function updateUser(
	user: Pick<NewUser, 'email' | 'hashed_password'>,
	userId: string,
): Promise<User | undefined> {
	// TODO: Verify if this'll overwrite with an empty email or password
	const [result] = await db
		.update(users)
		.set(user)
		.where(eq(users.id, userId))
		.returning();
	return result;
}

export async function getUser(email: string) {
	const [result] = await db.select().from(users).where(eq(users.email, email));
	return result ?? null;
}

export async function getUsers() {
	const result = await db
		.select({ email: users.email, id: users.id })
		.from(users)
		.orderBy(asc(users.createdAt));
	return result;
}

export async function deleteAllUsers() {
	// TODO: Fix this
	await db.delete(users);
}

export async function upgradeUser(id: string) {
	const result = await db
		.update(users)
		.set({ is_chirpy_red: true })
		.where(eq(users.id, id))
		.returning({ id: users.id });
	return result.length > 0;
}
