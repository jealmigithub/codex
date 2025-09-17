import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

router.get('/popular', async (_req, res) => {
  const items = await prisma.resource.findMany({ orderBy: [{ views: 'desc' }, { downloads: 'desc' }], take: 10 });
  res.json(items);
});

router.get('/trending', async (_req, res) => {
  // naive: order by recent createdAt and views
  const items = await prisma.resource.findMany({ orderBy: [{ createdAt: 'desc' }, { views: 'desc' }], take: 10 });
  res.json(items);
});

export default router;

