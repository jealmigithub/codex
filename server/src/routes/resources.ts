import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

// Search resources: q (text), type, category, tag, sort
router.get('/', async (req, res) => {
  const { q, type, category, tag, sort } = req.query as Record<string, string | undefined>;
  const where: any = {};
  if (q) where.OR = [
    { title: { contains: q, mode: 'insensitive' } },
    { description: { contains: q, mode: 'insensitive' } },
    { tags: { has: q } }
  ];
  if (type) where.type = type;
  if (tag) where.tags = { has: tag };
  if (category) where.categories = { some: { slug: category } };

  const orderBy = sort === 'downloads' ? { downloads: 'desc' } : sort === 'new' ? { createdAt: 'desc' } : { views: 'desc' };
  const items = await prisma.resource.findMany({ where, orderBy, include: { categories: true } });
  res.json(items);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const item = await prisma.resource.findUnique({ where: { id }, include: { categories: true } });
  if (!item) return res.status(404).json({ error: 'Not found' });
  // increment views
  await prisma.resource.update({ where: { id }, data: { views: { increment: 1 } } });
  res.json(item);
});

export default router;

