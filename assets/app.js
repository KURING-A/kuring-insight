/* 장바구니 인덱스 — 검색·카테고리 필터·테마 */
(function () {
  const root = document.documentElement;
  const toggle = document.getElementById('theme');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      toggle.setAttribute('aria-label', next === 'dark' ? '라이트 모드로 보기' : '다크 모드로 보기');
    });
  }

  const grid = document.getElementById('grid');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.card'));
  const chips = Array.from(document.querySelectorAll('.chip[data-cat]'));
  const q = document.getElementById('q');
  const more = document.getElementById('more');
  const empty = document.getElementById('empty');
  const countEl = document.getElementById('visible-count');
  const PAGE = 12;
  let cat = 'all';
  let limit = PAGE;

  const normalize = (s) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();

  function apply() {
    const term = normalize(q ? q.value : '');
    let shown = 0;
    const matches = [];
    cards.forEach((card) => {
      const okCat = cat === 'all' || card.dataset.cat === cat;
      const okText = !term || normalize(card.dataset.text).includes(term);
      if (okCat && okText) matches.push(card);
      else card.hidden = true;
    });
    matches.forEach((card) => {
      shown += 1;
      card.hidden = shown > limit;
    });
    if (empty) empty.hidden = matches.length !== 0;
    if (more) more.hidden = matches.length <= limit;
    if (countEl) countEl.textContent = `${matches.length}편`;
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      cat = chip.dataset.cat;
      limit = PAGE;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      apply();
      const filters = document.getElementById('filters');
      if (filters) window.scrollTo({ top: filters.offsetTop - 80, behavior: 'smooth' });
    });
  });

  if (q) {
    q.addEventListener('input', () => { limit = PAGE; apply(); });
  }
  if (more) {
    more.addEventListener('click', () => { limit += PAGE; apply(); });
  }

  const params = new URLSearchParams(location.search);
  const initial = params.get('cat');
  if (initial) {
    const chip = chips.find((c) => c.dataset.cat === initial);
    if (chip) { cat = initial; chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip))); }
  }
  apply();

  // 해시태그·키워드 배지에서 검색어를 눌러 들어온 경우
  const term = params.get('q');
  if (term && q) { q.value = term; apply(); }
})();
