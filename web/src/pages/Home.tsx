import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function Home() {
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [cats, setCats] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [popular, setPopular] = useState<any[]>([]);
  const [recs, setRecs] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API}/categories`).then(r=>r.json()).then(setCats);
    fetch(`${API}/rankings/popular`).then(r=>r.json()).then(setPopular);
    fetch(`${API}/recommendations`).then(r=>r.json()).then(setRecs);
  }, []);

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (type) params.set('type', type);
    if (category) params.set('category', category);
    const data = await fetch(`${API}/resources?${params.toString()}`).then(r=>r.json());
    setResults(data);
  };

  const typeOptions = useMemo(()=>[
    { value: '', label: '모두' },
    { value: 'DATASET', label: '데이터' },
    { value: 'API', label: 'AI SW API' },
    { value: 'COMPUTE', label: '컴퓨팅 자원' },
  ], []);

  const Section = ({ title, items }: { title: string, items: any[] }) => (
    <section style={{ marginTop: 24 }}>
      <h3 style={{ marginBottom: 8 }}>{title}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px,1fr))', gap: 12 }}>
        {items.map(it => (
          <Link key={it.id} to={`/r/${it.id}`} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8, color: 'inherit', textDecoration: 'none' }}>
            <div style={{ fontWeight: 600 }}>{it.title}</div>
            <div style={{ fontSize: 12, color: '#666' }}>{it.description}</div>
            <div style={{ marginTop: 6, fontSize: 12 }}>유형: {it.type} · 조회 {it.views} · 다운 {it.downloads}</div>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <div>
      <form onSubmit={search} style={{ display: 'grid', gridTemplateColumns: '1fr 160px 160px auto', gap: 8 }}>
        <input placeholder="필요한 데이터를 검색하세요" value={q} onChange={e=>setQ(e.target.value)} />
        <select value={type} onChange={e=>setType(e.target.value)}>
          {typeOptions.map(o=> <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select value={category} onChange={e=>setCategory(e.target.value)}>
          <option value=''>카테고리</option>
          {cats.map(c=> <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <button type="submit">검색</button>
      </form>

      {results.length > 0 && <Section title="검색 결과" items={results} />}
      <Section title="인기 데이터" items={popular} />
      <Section title="추천 데이터" items={recs} />
    </div>
  );
}

