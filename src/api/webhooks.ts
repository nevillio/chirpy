import type { Request, Response } from 'express';
import { config } from '../config.ts';
import { upgradeUser } from '../db/queries/users.ts';
import type { UpgradeWebhookBody } from '../types.ts';
import { getAPIKey } from './auth/auth.ts';
import { UnauthorizedError } from './errors.ts';

export async function handleUserUpgrade(req: Request, res: Response) {
	const { event = '', data: { userId = '' } = {} }: UpgradeWebhookBody =
		req.body ?? {};

	const apiKey = getAPIKey(req);
	if (apiKey !== config.api.polkaKey) {
		throw new UnauthorizedError("Keys don't match");
	}

	let statusCode = 204;
	if (event === 'user.upgraded' && userId) {
		const upgraded = await upgradeUser(userId);
		if (!upgraded) {
			statusCode = 404;
		}
	}
	res.status(statusCode).end();
}
