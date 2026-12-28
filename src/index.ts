import express, { type Express } from 'express';
import { handleMetricsRead } from './admin/metrics.ts';
import { handleReadinessRead } from './api/readiness.ts';
import { config } from './config.ts';
import './db/migrationClient.ts';
import { handleUsersReset } from './admin/reset.ts';
import { handleUserLogin } from './api/auth/auth.ts';
import {
	handleChirpCreation,
	handleChirpDeletion,
	handleChirpFetch,
	handleChirpsFetch,
} from './api/chirps.ts';
import {
	middlewareError,
	middlewareLogResponse,
	middlewareMetricsInc,
} from './api/middleware.ts';
import { handleTokenRefresh, handleTokenRevoke } from './api/refresh_tokens.ts';
import {
	handleUserCreation,
	handleUsersFetch,
	handleUserUpdation,
} from './api/users.ts';
import { handleUserUpgrade } from './api/webhooks.ts';

const app: Express = express();
const port = config.api.port;

app.use(middlewareLogResponse);
app.use(express.json());
app.use('/app', middlewareMetricsInc, express.static('./src/app'));
app.get('/api/healthz', handleReadinessRead);

// chirps
app.get('/api/chirps', handleChirpsFetch);
app.get('/api/chirps/:chirpId', handleChirpFetch);
app.post('/api/chirps', handleChirpCreation);
app.delete('/api/chirps/:chirpId', handleChirpDeletion);

// users
app.get('/api/users', handleUsersFetch);
app.post('/api/users', handleUserCreation);
app.put('/api/users', handleUserUpdation);

// login
app.post('/api/login/', handleUserLogin);

// webhooks
app.post('/api/polka/webhooks', handleUserUpgrade);

// refresh_tokens
app.post('/api/refresh', handleTokenRefresh);
app.post('/api/revoke', handleTokenRevoke);

//admin
app.get('/admin/metrics', handleMetricsRead);
app.post('/admin/reset', handleUsersReset);

app.use(middlewareError);

app.listen(port, () => {
	console.log(`Example app listening on port: ${port}`);
});
