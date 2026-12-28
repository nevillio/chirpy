import type { Request, Response } from 'express';
import { upgradeUser } from '../db/queries/users.ts';
import type { UpgradeWebhookBody } from '../types.ts';

export async function handleUserUpgrade(req: Request, res: Response) {
	const { event = '', data: { userId = '' } = {} }: UpgradeWebhookBody =
		req.body ?? {};

	let statusCode = 204;
	if (event === 'user.upgraded' && userId) {
		const upgraded = await upgradeUser(userId);
		if (!upgraded) {
			statusCode = 404;
		}
	}
	res.status(statusCode).end();
}
