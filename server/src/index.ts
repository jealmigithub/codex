import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRouter from './routes/auth';
import resourcesRouter from './routes/resources';
import categoriesRouter from './routes/categories';
import rankingsRouter from './routes/rankings';
import recsRouter from './routes/recommendations';

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/resources', resourcesRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/rankings', rankingsRouter);
app.use('/api/recommendations', recsRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
