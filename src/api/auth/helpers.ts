import argon2 from 'argon2';
import crypto from 'crypto';
import type { Request } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../config.ts';
import { validateRefreshToken } from '../../db/queries/refresh_tokens.ts';
import { getUser } from '../../db/queries/users.ts';
import type { Payload, User } from '../../types.ts';
import { BadRequestError, UnauthorizedError } from '../errors.ts';

export function hashPassword(password: string): Promise<string> {
	return argon2.hash(password);
}

const INVALID_CREDENTIALS_MSG = 'incorrect email or password';
export async function authenticateUser(
	email: string,
	password: string,
): Promise<User> {
	const user = await getUser(email);
	if (user === null) {
		throw new UnauthorizedError(INVALID_CREDENTIALS_MSG);
	}

	if (!(await checkPasswordHash(password, user.hashed_password))) {
		throw new UnauthorizedError(INVALID_CREDENTIALS_MSG);
	}
	return user;
}

export function checkPasswordHash(
	password: string,
	hash: string,
): Promise<boolean> {
	return argon2.verify(hash, password);
}

export function makeJWT(
	userId: string,
	expiresIn: number,
	secret: string,
): string {
	const iat = Math.floor(Date.now() / 1000);
	const payload: Payload = {
		iss: config.jwt.issuer,
		sub: userId,
		iat,
		exp: iat + expiresIn,
	};
	return jwt.sign(payload, secret, { algorithm: 'HS256' });
}

export function validateJWT(tokenString: string, secret: string): string {
	try {
		const payload = jwt.verify(tokenString, secret);
		if (typeof payload !== 'string' && typeof payload.sub === 'string') {
			return payload.sub;
		}
	} catch {}
	throw new UnauthorizedError('token invalid');
}

export function extractBearerToken(authorization: string | undefined): string {
	const regex = /(?<scheme>\w+)\s+(?<token>[A-Za-z0-9._-]+)/;
	const { scheme = '', token = '' } = authorization?.match(regex)?.groups || {};
	if (scheme !== 'Bearer' || token === '') {
		throw new BadRequestError('Invalid token');
	}
	return token;
}

export function getHeader(req: Request): string {
	const authHeader = req.get('authorization');
	if (!authHeader) {
		throw new UnauthorizedError('No token');
	}
	return authHeader;
}

export function getBearerToken(req: Request): string {
	const authHeader = getHeader(req);
	return extractBearerToken(authHeader);
}

export function makeRefreshToken(): string {
	return crypto.randomBytes(32).toString('hex');
}

export async function refreshToken(token: string): Promise<{ token: string }> {
	const userId = await validateRefreshToken(token);
	const jwt = makeJWT(userId, config.jwt.defaultDuration, config.jwt.secret);
	return { token: jwt };
}
