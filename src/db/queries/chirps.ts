import { asc, eq } from 'drizzle-orm';
import type { NewChirp } from '../../types.ts';
import { db } from '../index.ts';
import { chirps } from '../schema.ts';

export async function createChirp(chirp: NewChirp) {
	const [result] = await db
		.insert(chirps)
		.values(chirp)
		.onConflictDoNothing()
		.returning();
	return result;
}

export async function getChirps(authorId: string) {
	const result = await db
		.select()
		.from(chirps)
		.where(authorId ? eq(chirps.userId, authorId) : undefined)
		.orderBy(asc(chirps.createdAt));
	return result;
}

export async function getChirp(id: string) {
	const rows = await db.select().from(chirps).where(eq(chirps.id, id));
	return rows.length ? rows[0] : null;
}

export async function deleteChirp(id: string) {
	const rows = await db.delete(chirps).where(eq(chirps.id, id)).returning();
	return rows.length > 0;
}
