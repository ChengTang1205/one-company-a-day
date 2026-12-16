(() => {
  const cards = [...document.querySelectorAll('.tile')];
  const query = document.querySelector('#query');
  const onlySaved = document.querySelector('#saved');
  const empty = document.querySelector('#empty');
  const count = document.querySelector('#count');
  const storageKey = 'company-a-day:bookmarks';
  const bookmarks = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(ids)) ids.forEach(id => bookmarks.add(id));
  } catch {}
  function show() {
    const keyword = query.value.trim().toLowerCase();
    const saved = onlySaved.getAttribute('aria-pressed') === 'true';
    let matches = 0;
    cards.forEach(card => {
      const marked = bookmarks.has(card.dataset.case);
      const button = card.querySelector('.save');
      button.setAttribute('aria-pressed', String(marked));
      button.title = marked ? '取消收藏' : '收藏本篇';
      card.hidden = (saved && !marked) || !card.dataset.search.toLowerCase().includes(keyword);
      if (!card.hidden) matches++;
    });
    count.textContent = matches + ' 篇';
    empty.hidden = !!matches;
    empty.querySelector('p').textContent = saved && !keyword ? '还没有收藏。点案例封面右上方的书签，就能留到下次读。' : '没有匹配的案例，试试公司名或“毛利率”等关键词。';
  }
  cards.forEach(card => {
    const id = card.dataset.case;
    card.querySelector('.save').addEventListener('click', () => {
      if (bookmarks.has(id)) bookmarks.delete(id); else bookmarks.add(id);
      try { localStorage.setItem(storageKey, JSON.stringify([...bookmarks])); }
      catch { document.querySelector('#temporary').hidden = false; }
      show();
      if (card.hidden) onlySaved.focus();
    });
  });
  query.addEventListener('input', show);
  onlySaved.addEventListener('click', () => {
    onlySaved.setAttribute('aria-pressed', String(onlySaved.getAttribute('aria-pressed') !== 'true'));
    show();
  });
  empty.querySelector('button').addEventListener('click', () => {
    query.value = '';
    onlySaved.setAttribute('aria-pressed', 'false');
    show();
    query.focus();
  });
  show();
})();
