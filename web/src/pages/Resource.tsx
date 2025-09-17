import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function Resource() {
  const { id } = useParams();
  const [item, setItem] = useState<any>();

  useEffect(() => {
    fetch(`${API}/resources/${id}`).then(r=>r.json()).then(setItem);
  }, [id]);

  if (!item) return <div>불러오는 중…</div>;
  return (
    <div>
      <h2>{item.title}</h2>
      <div style={{ color: '#666' }}>{item.description}</div>
      <div style={{ marginTop: 8 }}>유형: {item.type}</div>
      <div>카테고리: {item.categories?.map((c:any)=>c.name).join(', ')}</div>
      <a href={item.url} target="_blank" rel="noreferrer">바로가기</a>
    </div>
  );
}

