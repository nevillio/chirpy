import { and, eq, gt, isNull } from 'drizzle-orm';
import { UnauthorizedError } from '../../api/errors.ts';
import { config } from '../../config.ts';
import { db } from '../index.ts';
import { refresh_tokens } from '../schema.ts';

export async function saveRefreshToken(userId: string, token: string) {
	const rows = await db
		.insert(refresh_tokens)
		.values({
			userId,
			token,
			expiresAt: new Date(Date.now() + config.jwt.refreshDuration),
			revokedAt: null,
		})
		.onConflictDoNothing()
		.returning();

	return rows.length > 0;
}

export async function validateRefreshToken(token: string) {
	const [row] = await db
		.select()
		.from(refresh_tokens)
		.where(
			and(
				eq(refresh_tokens.token, token),
				isNull(refresh_tokens.revokedAt),
				gt(refresh_tokens.expiresAt, new Date()),
			),
		)
		.limit(1);

	if (!row) {
		throw new UnauthorizedError('invalid refresh token');
	}
	return row.userId;
}

export async function revokeToken(token: string) {
	const rows = await db
		.update(refresh_tokens)
		.set({ revokedAt: new Date() })
		.where(eq(refresh_tokens.token, token))
		.returning();

	if (rows.length === 0) {
		throw new UnauthorizedError("Couldn't revoke token");
	}
}
