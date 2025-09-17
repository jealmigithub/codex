import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

// Simple content-based: top by tag overlap with query/tag param; fallback popular
router.get('/', async (req, res) => {
  const { tag } = req.query as Record<string, string | undefined>;
  if (tag) {
    const items = await prisma.resource.findMany({ where: { tags: { has: tag } }, orderBy: { views: 'desc' }, take: 10 });
    if (items.length) return res.json(items);
  }
  const popular = await prisma.resource.findMany({ orderBy: { views: 'desc' }, take: 10 });
  res.json(popular);
});

export default router;

