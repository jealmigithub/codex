import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cookieParser());

// Simple in-memory store
const sessions = new Map(); // sessionId -> { email }
const users = new Map([
  ['admin@example.com', { email: 'admin@example.com', password: 'admin123', name: 'Admin' }],
  ['user@example.com', { email: 'user@example.com', password: 'user123', name: 'User' }],
]);

const categories = [
  '컴퓨터 비전',
  '자연어 처리',
  '음성 인식',
  '추천 시스템',
  '강화 학습',
  '시계열 분석',
  '생성 모델',
  '의료 AI',
  '자율주행',
  '로보틱스'
];

const datasets = generateDatasets();
let recommended = pickRecommended(datasets, 3);

function generateDatasets() {
  const items = [];
  let id = 1;
  for (const cat of categories) {
    for (let i = 0; i < 12; i++) {
      items.push({
        id: id++,
        title: `${cat} 데이터셋 #${i + 1}`,
        category: cat,
        description: `${cat} 관련 샘플 데이터셋 설명입니다. 키워드: ${['모델','학습','평가','라벨','전처리'][i%5]}`,
      });
    }
  }
  return items;
}

function pickRecommended(all, n=8){
  // simple heuristic: pick first n spread across categories
  const byCat = new Map();
  for (const item of all){
    if (!byCat.has(item.category)) byCat.set(item.category, []);
    byCat.get(item.category).push(item);
  }
  const rec = [];
  for (const [_, arr] of byCat){
    if (arr.length) rec.push(arr[0]);
    if (rec.length >= n) break;
  }
  // fill remaining with early items
  let i = 0;
  while (rec.length < n && i < all.length){
    if (!rec.find(r=>r.id===all[i].id)) rec.push(all[i]);
    i++;
  }
  return rec;
}

function authMiddleware(req, res, next) {
  const sid = req.cookies['sid'];
  if (!sid) return res.status(401).json({ error: 'Unauthorized' });
  const session = sessions.get(sid);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  req.user = session;
  next();
}

// Auth endpoints
app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = users.get(email);
  if (!user || user.password !== password) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  }
  const sid = nanoid();
  sessions.set(sid, { email: user.email, name: user.name });
  res.cookie('sid', sid, { httpOnly: true, sameSite: 'lax' });
  res.json({ ok: true, user: { email: user.email, name: user.name } });
});

app.post('/api/logout', (req, res) => {
  const sid = req.cookies['sid'];
  if (sid) sessions.delete(sid);
  res.clearCookie('sid');
  res.json({ ok: true });
});

app.get('/api/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

// Data endpoints
app.get('/api/categories', (req, res) => {
  res.json({ categories });
});

app.get('/api/search', (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const cat = (req.query.category || '').toString();
  let results = datasets;
  if (cat) results = results.filter(d => d.category === cat);
  if (q) {
    results = results.filter(d =>
      d.title.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q)
    );
  }
  res.json({ results });
});

app.get('/api/recommended', (req, res) => {
  const { refresh } = req.query;
  if (refresh === 'true') {
    // reshuffle a bit for demo
    const shuffled = [...datasets].sort(()=>Math.random()-0.5);
    recommended = pickRecommended(shuffled, 3);
  }
  res.json({ results: recommended });
});

app.get('/api/dataset/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const item = datasets.find(d => d.id === id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json({ item });
});

app.get('/api/related/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const base = datasets.find(d => d.id === id);
  if (!base) return res.status(404).json({ error: 'Not found' });
  const related = datasets.filter(d => d.category === base.category && d.id !== base.id).slice(0, 6);
  res.json({ results: related });
});

// Static frontend
app.use(express.static(path.join(__dirname, '..', 'web')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AI Hub demo running on http://localhost:${PORT}`);
  console.log('Available APIs:');
  console.log('  GET /api/categories');
  console.log('  GET /api/search?q=&category=');
  console.log('  GET /api/recommended[?refresh=true]');
  console.log('  GET /api/dataset/:id');
  console.log('  GET /api/related/:id');
  console.log('  POST /api/login, POST /api/logout, GET /api/me (auth)');
});
