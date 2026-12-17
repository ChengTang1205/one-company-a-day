import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n','\n').trim();
const escape = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const { name, english, github, base } = JSON.parse(read('site/project.json'));
const items = JSON.parse(read('content/cases.json'));
const days = items.map((entry,i) => ({ ...entry, day: String(i+1).padStart(2,'0') }));
const key = /^[a-z][a-z0-9-]*$/;
if (!days.length || new Set(days.map(d=>d.id)).size !== days.length) throw Error('案例编号重复，或目录为空');
for (const item of days) {
  if (!key.test(item.id) || !key.test(item.art) || item.id === 'index' || !key.test(item.color)) throw Error('案例文件名或配色无效');
}
if (base && (!base.startsWith('https://') || !base.endsWith('/'))) throw Error('站点 base 需为带尾斜线的 HTTPS 地址');
if (github && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(github)) throw Error('请核对仓库地址');
const icons = {
  book:'M6 3h12v18l-6-4-6 4Z',
  arrow:'M3 12h17m-7-7 7 7-7 7',
  search:'M20 20l-4.7-4.7M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0Z',
  link:'M9 15l6-6m-4-2 2-2a5 5 0 1 1 7 7l-3 3m-6 2-2 2a5 5 0 1 1-7-7l3-3',
  diagonal:'M6 18 18 6M6 6h12v12',
  adjust:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
};
const icon = id => `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
const brand = read('site/mark.svg');
const art = item => read('site/'+item.art+'.svg');
const gitLink = github ? `<a class="pill quiet" href="${github}">GitHub ${icon('diagonal')}</a>` : '';
const about = `<a class="wide" href="index.html#library">案例库</a><a href="index.html#guide">阅读指南</a>`;
const intro = '用一份公开财报，拆解一门生意。读懂收入和利润，再亲手调整参数，做一次经营决策。';
function page(title, summary, slug, css, body, js) {
  const meta = base ? `<link rel="canonical" href="${base+slug}">
<meta property="og:url" content="${base+slug}">
<meta property="og:image" content="${base}assets/share.png">
<meta property="og:image:alt" content="每天一家公司 · 互动商业案例">
<meta name="twitter:card" content="summary_large_image">` : '';
  return `<!doctype html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(summary)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(summary)}">
<meta property="og:type" content="${slug ? 'article':'website'}">
<meta property="og:locale" content="zh_CN">
${meta}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(brand)}">
<style>
${read('site/base.css')}
${read('site/'+css+'.css')}
</style>
</head>
<body id="top">
<div class="top"><div class="wrap barrow">
<a class="brand" href="index.html" aria-label="${name}首页">${brand}<span><b>${name}</b><small>${english.toUpperCase()}</small></span></a>
<nav class="links" aria-label="主菜单">${about}${gitLink}</nav>
</div></div>
${body}
<footer class="foot wrap"><div><strong>${name}</strong>　独立学习项目，含 AI 辅助整理。<br>资料以原始披露为准。练习参数为教学假设，不构成投资建议。</div>
${github ? `<a class="mini" href="${github}/issues">建议选题或纠错 ${icon('diagonal')}</a>` : '<a class="mini" href="#top">回到顶部 ↑</a>'}</footer>
<script>
${read('site/'+js+'.js')}
</script>
</body>
</html>
`;
}

function tile(d) {
  const filename = d.id+'.html';
  const text = read('content/'+filename).split('<script>')[0].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
  const words = [d.company,d.localName,d.title,d.industry,...d.concepts,'Day '+d.day,
    ...['毛利率','会员费','手续费','获客成本','现金转换周期','卡方检验','CFA','AI'].filter(w=>text.includes(w))];
  return `<article class="tile ${d.color}" data-case="${d.id}" data-search="${escape(words.join(' '))}">
<div class="cover"><span class="serial">DAY ${d.day}</span>${art(d)}
<button class="save" type="button" aria-label="收藏 ${d.company}" aria-pressed="false">${icon('book')}</button></div>
<div class="tilemain">
<div class="by"><b>${escape(d.company)}</b><span>${escape(d.industry)}</span></div>
<h3><a href="${filename}">${escape(d.title)}</a></h3>
<div class="tags">${d.concepts.map(t=>`<span>${escape(t)}</span>`).join('')}</div>
<a class="try" href="${filename}#decision">${icon('adjust')} ${escape(d.exercise)} ${icon('arrow')}</a></div></article>`;
}

function home() {
  const first = days[0], last = days.at(-1);
  const content = `<main class="wrap">
<div class="hero">
<div><div class="kicker">互动商业案例　/　10–15 MIN</div>
<h1>每天 15 分钟，<br>读懂<em>一家公司<svg viewBox="0 0 300 15" preserveAspectRatio="none" aria-hidden="true"><path d="M3 10Q104-2 295 5Q301 6 296 10Q129 8 8 15Z" fill="#ff935b"/></svg></em><span class="end">。</span></h1>
<p>从一份财报看懂一门生意。<br class="introBreak">亲手调一调数字，看看你的经营决策会赚还是亏。</p>
<div class="actions"><a class="pill" href="${first.id}.html">从第 1 期开始 ${icon('arrow')}</a>
<a class="pill quiet" href="${last.id}.html#decision">${icon('adjust')} 最新决策题</a></div></div>
<div class="art">${read('site/hero.svg')}</div></div>
<section id="library" aria-labelledby="libraryTitle">
<div class="line"><h2 id="libraryTitle">案例库<span id="count" aria-live="polite">${days.length} 篇</span></h2>
<div class="tools"><label class="finder">${icon('search')}<input type="search" id="query" placeholder="搜索公司或概念" aria-label="搜索公司或概念"></label>
<button class="pill quiet" type="button" id="saved" aria-pressed="false">${icon('book')} 我的收藏</button></div></div>
<p id="temporary" hidden>当前浏览器不支持持久保存，收藏仅在本页有效。</p>
<div class="cards">${days.slice().reverse().map(tile).join('\n')}</div>
<div id="empty" hidden><p></p><button class="pill quiet" type="button">查看全部案例</button></div>
</section>
<section id="guide" class="guide"><h2>一篇案例，怎么读？</h2>
<div class="steps">
<div><b><span>01</span>看懂一笔交易</b><p>从顾客的付款开始，找出谁在付钱，公司给了什么，哪些钱能留得下来。</p></div>
<div><b><span>02</span>跟着财报算一次</b><p>选一个指标复算，打开旁边的年报链接，核对年份、单位和分母。</p></div>
<div><b><span>03</span>坐到 CEO 的位置上</b><p>先做选择，再调参数找出盈亏分界。最后用复习卡说说什么会让你改主意。</p></div>
</div></section>
</main>`;
  return page(name+' · '+english,intro,'','home',content,'home');
}

function reader(d,i) {
  const filename = d.id+'.html';
  const raw = read('content/'+filename);
  const fragment = raw.replace('<section>\n<h2>复习卡片', '<section id="review">\n<h2>复习卡片')
    .replace('<section>\n<h2><span>03', '<section id="financials">\n<h2><span>03');
  const newer = days[i+1], older = days[i-1];
  const content = `<div id="readerProgress" aria-hidden="true"></div>
<main><div class="trail"><a href="index.html#library">← 返回案例库</a><span>${d.date.replaceAll('-','.')}　·　10–15 分钟</span></div>
<header>
<div class="banner ${d.color}"><div><div class="kicker">DAY ${d.day}　/　${escape(d.company)}　·　${escape(d.industry)}</div>
<h1>${escape(d.title)}</h1></div>${art(d)}</div>
<p class="intro">${escape(d.intro)}</p>
<div class="actions"><a class="pill" href="#decision">${icon('adjust')} ${escape(d.exercise)}</a>
<button type="button" id="share" class="pill quiet">${icon('link')} 复制链接</button>
<a download="${filename}" class="pill quiet" href="${filename}">${icon('save')} 离线保存</a>
<span class="sharebox" role="status" id="notice" hidden></span></div>
<nav class="jump" aria-label="快速跳转"><a href="#financials">财报拆解</a><a href="#decision">CEO 决策题</a><a href="#review">复习卡片</a></nav>
</header>
${fragment}
<nav class="pager" aria-label="更多案例">
${older?`<a href="${older.id}.html">← 上一期 · ${escape(older.company)}</a>`:'<a href="index.html#library">← 案例库</a>'}
${newer?`<a href="${newer.id}.html">下一期 · ${escape(newer.company)} →</a>`:'<a href="index.html#library">浏览全部案例 →</a>'}
</nav></main>`;
  return page(d.title+' | '+name,d.intro,filename,'reader',content,'reader');
}

export function build(write = true) {
  const pages = new Map([['index.html',home()], ...days.map((d,i)=>[d.id+'.html',reader(d,i)])]);
  if (write) {
    mkdirSync(new URL('docs/',root), {recursive:true});
    for (const [filename, value] of pages) writeFileSync(new URL('docs/'+filename,root),value);
    console.log('已构建首页和 '+days.length+' 篇互动案例。');
  }
  return pages;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) build();
