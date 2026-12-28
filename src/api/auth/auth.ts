import type { Request, Response } from 'express';
import { config } from '../../config.ts';
import { saveRefreshToken } from '../../db/queries/refresh_tokens.ts';
import { BadRequestError, UnauthorizedError } from '../errors.ts';
import { toUserResponse, validateCredentials } from '../helpers.ts';
import { respondWithJSON } from '../json.ts';
import {
	authenticateUser,
	getHeader,
	makeJWT,
	makeRefreshToken,
} from './helpers.ts';

export async function handleUserLogin(req: Request, res: Response) {
	const { email, password } = validateCredentials(req.body);

	const user = await authenticateUser(email, password);
	const userResponse = toUserResponse(user);
	const userId = userResponse.id;
	const jwt = makeJWT(userId, config.jwt.defaultDuration, config.jwt.secret);
	const refreshToken = makeRefreshToken();

	const saved = await saveRefreshToken(userId, refreshToken);
	if (!saved) {
		throw new UnauthorizedError('could not save refresh token');
	}

	respondWithJSON(res, 200, { ...userResponse, token: jwt, refreshToken });
}

const API_KEY_REGEX = /^ApiKey\s+(?<apiKey>[A-Za-z0-9._-]+)/;

export function getAPIKey(req: Request): string {
	const header = getHeader(req);
	const apiKey = header.match(API_KEY_REGEX)?.groups?.apiKey;
	if (!apiKey) {
		throw new BadRequestError('Invalid api key');
	}
	return apiKey;
}
