import type { Request, Response } from 'express';
import { getBearerToken, refreshToken } from '../auth/auth.ts';
import { revokeToken } from '../db/queries/refresh_tokens.ts';
import { respondWithJSON } from './json.ts';

export async function handleTokenRefresh(req: Request, res: Response) {
	const bearerToken = getBearerToken(req);
	const tokenObj = await refreshToken(bearerToken);
	respondWithJSON(res, 200, tokenObj);
}

export async function handleTokenRevoke(req: Request, res: Response) {
	const bearerToken = getBearerToken(req);
	await revokeToken(bearerToken);
	res.status(204).end();
}
