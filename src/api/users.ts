import type { Request, Response } from 'express';
import { getUsers } from '../db/queries/users.ts';
import type { UserResponse } from '../types.ts';
import {
	createAndGetResponse,
	getLoggedUserId,
	updateAndGetResponse,
	validateCredentials,
} from './helpers.ts';
import { respondWithJSON } from './json.ts';

export async function handleUsersFetch(_req: Request, res: Response) {
	const users = await getUsers();
	if (users.length > 0) {
		return respondWithJSON(res, 200, users);
	}
	return respondWithJSON(res, 200, 'No user found');
}

export async function handleUserCreation(req: Request, res: Response) {
	const { email, password } = validateCredentials(req.body);

	const userResponse = (await createAndGetResponse(
		email,
		password,
	)) satisfies UserResponse;
	respondWithJSON(res, 201, userResponse);
}

export async function handleUserUpdation(req: Request, res: Response) {
	const userId = getLoggedUserId(req);
	const { email, password } = validateCredentials(req.body);
	const userResponse = (await updateAndGetResponse(
		userId,
		email,
		password,
	)) satisfies UserResponse;
	respondWithJSON(res, 200, userResponse);
}
