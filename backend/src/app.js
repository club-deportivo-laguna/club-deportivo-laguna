import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { buildCorsOptions } from './config/cors.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import catalogosRoutes from './routes/catalogos.routes.js';
import equiposRoutes from './routes/equipos.routes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors(buildCorsOptions()));
app.use(
  morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
    skip: () => process.env.NODE_ENV === 'test',
  })
);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/catalogos', catalogosRoutes);
app.use('/api/equipos', equiposRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
