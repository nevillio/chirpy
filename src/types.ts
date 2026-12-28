import type { chirps, refresh_tokens, users } from './db/schema.ts';

export type NewUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type UserResponse = Omit<User, 'hashed_password'>;

export type NewChirp = typeof chirps.$inferInsert;
export type Chirp = typeof chirps.$inferSelect;

export type NewRefreshToken = typeof refresh_tokens.$inferInsert;
export type RefreshToken = typeof refresh_tokens.$inferSelect;

export type LoginCredentials = {
	email: string;
	password: string;
};

export type UpgradeWebhookBody = {
	data?: { userId?: string };
	event?: string;
};
