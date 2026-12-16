(() => {
  const meter = document.getElementById('readerProgress');
  function updateProgress() {
    const height = document.documentElement.scrollHeight - innerHeight;
    meter.style.width = Math.min(100, Math.max(0, height ? 100 * scrollY / height : 0)) + '%';
  }
  window.addEventListener('scroll', updateProgress, {passive: true});
  window.addEventListener('resize', updateProgress);
  document.addEventListener('toggle', updateProgress, true);
  updateProgress();
  const share = document.getElementById('share');
  share.hidden = location.protocol === 'file:';
  share.addEventListener('click', async () => {
    const url = new URL(location.pathname, location.origin).href;
    const notice = document.getElementById('notice');
    try {
      await navigator.clipboard.writeText(url);
      notice.textContent = '已复制本篇链接';
    } catch {
      notice.textContent = '本篇链接  ' + url;
    }
    notice.hidden = false;
  });
})();
