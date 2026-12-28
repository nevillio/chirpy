import type { Request, Response } from 'express';
import { config } from '../config.ts';
import {
	revokeToken,
	validateRefreshToken,
} from '../db/queries/refresh_tokens.ts';
import { getBearerToken, makeJWT } from './auth/helpers.ts';
import { respondWithJSON } from './json.ts';

export async function handleTokenRefresh(req: Request, res: Response) {
	const refToken = getBearerToken(req);
	const userId = await validateRefreshToken(refToken);
	const jwt = makeJWT(userId, config.jwt.defaultDuration, config.jwt.secret);
	respondWithJSON(res, 200, { token: jwt });
}

export async function handleTokenRevoke(req: Request, res: Response) {
	const refToken = getBearerToken(req);
	await revokeToken(refToken);
	res.status(204).end();
}
