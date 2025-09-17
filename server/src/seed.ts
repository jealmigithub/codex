import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();
const prisma = new PrismaClient();

async function main() {
  const cats = [
    { name: 'Computer Vision', slug: 'cv' },
    { name: 'NLP', slug: 'nlp' },
    { name: 'Audio', slug: 'audio' },
    { name: 'API Services', slug: 'apis' },
    { name: 'Compute', slug: 'compute' },
  ];
  for (const c of cats) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });

  const sample = [
    { title: 'Open Images Subset', description: 'Image dataset for detection', type: 'DATASET', url: 'https://example.com/open-images', tags: ['vision','images','detection'], catSlugs: ['cv'] },
    { title: 'Korean NLP Corpus', description: 'Text dataset for Korean NLP', type: 'DATASET', url: 'https://example.com/ko-nlp', tags: ['korean','nlp','text'], catSlugs: ['nlp'] },
    { title: 'Speech Commands', description: 'Audio commands dataset', type: 'DATASET', url: 'https://example.com/speech', tags: ['audio','speech'], catSlugs: ['audio'] },
    { title: 'Vision Inference API', description: 'Hosted CV inference API', type: 'API', url: 'https://api.example.com/vision', tags: ['api','vision'], catSlugs: ['apis','cv'] },
    { title: 'GPU Compute Pool', description: 'On-demand GPU compute', type: 'COMPUTE', url: 'https://example.com/compute', tags: ['compute','gpu'], catSlugs: ['compute'] },
  ];
  for (const r of sample) {
    const cats = await prisma.category.findMany({ where: { slug: { in: r.catSlugs } } });
    await prisma.resource.create({ data: {
      title: r.title,
      description: r.description,
      type: r.type,
      url: r.url,
      tags: JSON.stringify(r.tags),
      views: Math.floor(Math.random()*1000),
      downloads: Math.floor(Math.random()*500),
      categories: { connect: cats.map(c=>({ id: c.id })) }
    }});
  }
}

main().then(()=>{ console.log('Seeded'); process.exit(0); }).catch(e=>{ console.error(e); process.exit(1); });
