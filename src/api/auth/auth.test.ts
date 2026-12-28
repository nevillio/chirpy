import type { Request } from 'express';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { BadRequestError, UnauthorizedError } from '../errors.ts';
import { getAPIKey } from './auth.ts';
import {
	checkPasswordHash,
	extractBearerToken,
	hashPassword,
	makeJWT,
	validateJWT,
} from './helpers.ts';

describe('Password Hashing', () => {
	const password1 = 'correctPassword123!';
	const password2 = 'anotherPassword456!';
	let hash1: string;
	let hash2: string;

	beforeAll(async () => {
		hash1 = await hashPassword(password1);
		hash2 = await hashPassword(password2);
	});

	it('should return true for the correct password', async () => {
		const result = await checkPasswordHash(password1, hash1);
		expect(result).toBe(true);
	});
});

describe('JSON web tokens', () => {
	const userId1 = 'simple user';
	const userId2 = 'gigachad user';

	let token1: string = '';
	let token2: string = '';
	const correctSecret = 'secret';
	const wrongSecret = 'public';

	beforeAll(() => {
		token1 = makeJWT(userId1, 1000, correctSecret);
		token2 = makeJWT(userId2, 500, correctSecret);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('should return the userId for valid tokens', () => {
		const userId = validateJWT(token1, correctSecret);
		expect(userId).toBe(userId1);
	});

	it('should throw for an invalid token', () => {
		expect(() => validateJWT(token2, wrongSecret)).toThrowError(
			UnauthorizedError,
		);
	});

	it('should reject a token that has expired', () => {
		const token = makeJWT(userId1, 60, correctSecret);

		vi.useFakeTimers();
		vi.advanceTimersByTime(2 * 60 * 1000);

		expect(() => {
			validateJWT(token, correctSecret);
		}).toThrowError(UnauthorizedError);
	});
});

describe('extracting bearer tokens', () => {
	it('should return the token for valid header', () => {
		const authHeader = 'Bearer GafoorKa1stDosth';
		const token = extractBearerToken(authHeader);
		expect(token).toBe('GafoorKa1stDosth');
	});

	it('should throw for invalid header', () => {
		let authHeader: string | undefined;
		expect(() => {
			extractBearerToken(authHeader);
		}).toThrowError(BadRequestError);
	});

	it('should throw for wrong scheme', () => {
		const authHeader = 'Borer GafoorKa2ndDosth';
		expect(() => {
			extractBearerToken(authHeader);
		}).toThrowError(BadRequestError);
	});
});

describe('extracting api key', () => {
	function mockRequest(authHeader?: string): Request {
		return { get: () => authHeader } as unknown as Request;
	}

	it('should return the api key for valid header', () => {
		const apiKey = 'valid-api-key';
		const header = `ApiKey ${apiKey}`;
		expect(getAPIKey(mockRequest(header))).toBe(apiKey);
	});

	it('should extract the key even if there are extra parts', () => {
		const apiKey = 'super-duper-key kummanam';
		const header = `ApiKey ${apiKey}`;
		expect(getAPIKey(mockRequest(header))).toBe('super-duper-key');
	});

	it('should throw for invalid header', () => {
		expect(() => getAPIKey(mockRequest())).toThrowError(UnauthorizedError);
	});

	it('should throw for wrong scheme', () => {
		expect(() => getAPIKey(mockRequest('Bearer correct-key'))).toThrowError(
			BadRequestError,
		);
	});

	it('should throw for missing key', () => {
		expect(() => getAPIKey(mockRequest('ApiKey'))).toThrowError(
			BadRequestError,
		);
	});
});
