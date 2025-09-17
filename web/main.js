const API_BASE = '';
async function fetchJSON(url, opts) {
  const res = await fetch(url, { credentials: 'include', ...opts, headers: { 'Content-Type': 'application/json', ...(opts&&opts.headers) } });
  if (!res.ok) throw new Error((await res.json().catch(()=>({error:res.statusText}))).error || 'Request failed');
  return res.json();
}

const authArea = document.getElementById('auth-area');
const loginForm = document.getElementById('login-form');
const loginMsg = document.getElementById('login-msg');
const qInput = document.getElementById('q');
const catSelect = document.getElementById('category');
const resultsEl = document.getElementById('results');
const recEl = document.getElementById('recommended-list');

function setAuthUI(user){
  if (user){
    authArea.innerHTML = `안녕하세요, ${user.name} <button id="logout-btn">로그아웃</button>`;
    document.getElementById('logout-btn').onclick = async () => {
      await fetchJSON('/api/logout', { method: 'POST' });
      setAuthUI(null);
    };
  } else {
    authArea.textContent = '로그인 필요 없음 (데모)';
  }
}

async function init(){
  // try get me
  try{
    const me = await fetchJSON(API_BASE + '/api/me');
    setAuthUI(me.user);
  }catch{ setAuthUI(null); }

  // categories
  const { categories } = await fetchJSON(API_BASE + '/api/categories');
  catSelect.innerHTML = `<option value="">전체 카테고리</option>` +
    categories.map(c=>`<option value="${c}">${c}</option>`).join('');

  // search interactions
  document.getElementById('search-btn').onclick = search;
  qInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter') search(); });

  // default search
  await loadRecommended();
  await search();
}

async function search(){
  const q = qInput.value.trim();
  const category = catSelect.value;
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  const { results } = await fetchJSON(API_BASE + '/api/search?'+params.toString());
  renderResults(results);
}

function renderResults(items){
  if (!items.length){ resultsEl.innerHTML = '<div class="msg">검색 결과가 없습니다.</div>'; return; }
  resultsEl.innerHTML = items.map(item => `
    <a class="card" href="/detail.html?id=${encodeURIComponent(item.id)}">
      <div class="cat">${item.category}</div>
      <div class="title">${item.title}</div>
      <div class="desc">${item.description}</div>
    </a>
  `).join('');
}

async function loadRecommended(){
  try{
    const { results } = await fetchJSON(API_BASE + '/api/recommended');
    if (!results || !results.length){ recEl.innerHTML = '<div class="msg">추천 데이터가 없습니다.</div>'; return; }
    recEl.innerHTML = results.map(item => `
      <a class="card" href="/detail.html?id=${encodeURIComponent(item.id)}">
        <div class="title">${item.title}</div>
        <div class="tags">
          <span class="tag"><span class="dot"></span>${item.category}</span>
        </div>
      </a>
    `).join('');
  }catch(e){
    recEl.innerHTML = `<div class="msg">추천 데이터를 불러오지 못했습니다: ${e.message}</div>`;
  }
}

// Optional: expose refresh function for a button
window.refreshRecommended = async function(){
  try{
    const { results } = await fetchJSON(API_BASE + '/api/recommended?refresh=true');
    if (!results || !results.length){ recEl.innerHTML = '<div class="msg">추천 데이터가 없습니다.</div>'; return; }
    recEl.innerHTML = results.map(item => `
      <a class="card" href="/detail.html?id=${encodeURIComponent(item.id)}">
        <div class="title">${item.title}</div>
        <div class="tags">
          <span class="tag"><span class="dot"></span>${item.category}</span>
        </div>
      </a>
    `).join('');
  }catch(e){
    recEl.innerHTML = `<div class="msg">추천 데이터를 새로고침하지 못했습니다: ${e.message}</div>`;
  }
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMsg.textContent = '';
  const form = new FormData(loginForm);
  const email = form.get('email');
  const password = form.get('password');
  try{
    const res = await fetchJSON('/api/login', { method:'POST', body: JSON.stringify({ email, password }) });
    setAuthUI(res.user);
    loginMsg.style.color = '#4ade80';
    loginMsg.textContent = '로그인 성공';
  }catch(err){
    loginMsg.style.color = '#fda4af';
    loginMsg.textContent = err.message;
  }
});

init();
