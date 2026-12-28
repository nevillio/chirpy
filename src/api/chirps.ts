import type { Request, Response } from 'express';
import { getBearerToken, validateJWT } from '../auth/auth.ts';
import { config } from '../config.ts';
import {
	createChirp,
	deleteChirp,
	getChirp,
	getChirps,
} from '../db/queries/chirps.ts';
import { BadRequestError, ForbiddenError, NotFoundError } from './errors.ts';
import { respondWithJSON } from './json.ts';

function censor(chirp: string) {
	return chirp.replace(/\b(kerfuffle|sharbert|fornax)\b/gi, '****');
}

export async function handleChirpsFetch(_req: Request, res: Response) {
	const chirps = await getChirps();
	if (chirps.length > 0) {
		respondWithJSON(res, 200, chirps);
	}
	respondWithJSON(res, 200, 'No chirps found');
}

export async function handleChirpFetch(req: Request, res: Response) {
	const { chirpId } = req.params;
	if (typeof chirpId !== 'string') {
		throw new BadRequestError('Invalid chirp id');
	}

	const chirp = await getChirp(chirpId);
	if (chirp == null) {
		throw new NotFoundError('Chirp not found');
	}

	respondWithJSON(res, 200, chirp);
}

export async function handleChirpCreation(req: Request, res: Response) {
	const { body: chirp } = req.body ?? {};

	const token = getBearerToken(req);
	const userId = validateJWT(token, config.jwt.secret);
	const body = validateChirp(chirp);

	try {
		const newChirp = await createChirp({ body, userId });
		res
			.status(201)
			.header('Content-Type', 'application/json')
			.send({ ...newChirp });
	} catch (error: any) {
		throw new Error(error);
	}
}

export async function handleChirpDeletion(req: Request, res: Response) {
	const { chirpId } = req.params;

	if (typeof chirpId !== 'string') {
		throw new BadRequestError('Invalid chirp ID');
	}

	const chirp = await getChirp(chirpId);
	if (chirp == null) {
		throw new NotFoundError('Chirp not found');
	}

	const token = getBearerToken(req);
	const userId = validateJWT(token, config.jwt.secret);

	if (chirp.userId !== userId) {
		throw new ForbiddenError('Action not allowed');
	}

	const deleted = await deleteChirp(chirpId);
	if (!deleted) {
		throw new Error(`Failed to delete chirp with id: ${chirpId}`);
	}
	res.status(204).send();
}

function validateChirp(chirp: string) {
	if (typeof chirp !== 'string' || chirp.trim() === '') {
		throw new BadRequestError('invalid chirp');
	}

	if (chirp.length > 140) {
		throw new BadRequestError('Chirp is too long. Max length is 140');
	}
	return censor(chirp);
}
