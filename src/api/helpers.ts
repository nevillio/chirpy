import type { Request } from 'express';
import { getBearerToken, hashPassword, validateJWT } from './auth/helpers.ts';
import { config } from '../config.ts';
import { createUser, updateUser } from '../db/queries/users.ts';
import type { LoginCredentials, User, UserResponse } from '../types.ts';
import { BadRequestError, NotFoundError } from './errors.ts';

export function validateCredentials({
	email = '',
	password = '',
}: Partial<LoginCredentials> = {}) {
	// NOTE: Type and isEmpty checks can be performed from the client side.
	if (typeof email !== 'string' || email.trim() === '') {
		throw new BadRequestError('Email should be valid');
	}

	if (typeof password !== 'string' || password.trim() === '') {
		throw new BadRequestError('Password should be valid');
	}

	return { email: email.trim(), password };
}

export async function createAndGetResponse(
	email: string,
	password: string,
): Promise<UserResponse> {
	const hashedPassword = await hashPassword(password);
	const user = await createUser({
		email,
		hashed_password: hashedPassword,
	});

	if (!user) {
		throw new BadRequestError('Email is already in use');
	}

	return toUserResponse(user);
}

export async function updateAndGetResponse(
	userId: string,
	email: string,
	password: string,
): Promise<UserResponse> {
	const hashedPassword = await hashPassword(password);
	const user = await updateUser(
		{ email, hashed_password: hashedPassword },
		userId,
	);
	if (!user) {
		throw new NotFoundError('User not found');
	}

	return toUserResponse(user);
}

export function toUserResponse(user: User): UserResponse {
	const {
		hashed_password: _hashedPassword,
		is_chirpy_red: isChirpyRed,
		...userResponse
	} = user;
	return { isChirpyRed, ...userResponse };
}

export function getLoggedUserId(req: Request): string {
	const token = getBearerToken(req);
	const userId = validateJWT(token, config.jwt.secret);
	return userId;
}
