import express from 'express';
import cors from 'cors';
import { buildCorsOptions } from './config/cors.js';
import healthRoutes from './routes/health.routes.js';

const app = express();

app.use(cors(buildCorsOptions()));
app.use(express.json());

app.use('/api/health', healthRoutes);

export default app;
