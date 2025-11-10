import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { connectMongo } from './config/db.js';
import { setupSocket } from './socket/index.js';
import authRoutes from './routes/auth.js';
import entityRoutes from './routes/entities.js';
import liveRoutes from './routes/live.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api', entityRoutes);
app.use('/api/live', liveRoutes);

const server = http.createServer(app);
setupSocket(server, config.socketPath);

server.listen(config.port, async () => {
  await connectMongo();
  console.log(`Server listening on :${config.port}`);
});
