import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { build } from './build.mjs';

const dir = new URL('../docs/', import.meta.url);
const pages = build(false);
const files = JSON.parse(readFileSync(new URL('../content/cases.json', import.meta.url)));
const read = name => readFileSync(new URL(name,dir),'utf8').replaceAll('\r\n','\n');

test('目录和已构建文件一致，提交内容可以直接使用', () => {
  assert.deepEqual(readdirSync(dir).filter(f=>f.endsWith('.html')).sort(), [...pages.keys()].sort());
  assert.ok(existsSync(new URL('.nojekyll',dir)));
  assert.equal((read('index.html').match(/class="tile /g) || []).length,files.length);
  for (const [name,html] of pages) assert.ok(read(name)===html, name+' 与源码不同，请运行 npm run build');
});

for(const [name,html] of pages) {
  test(name+' · 离线资源、内部链接与公开内容', () => {
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,'出现重复 id');
    assert.doesNotMatch(html,/file:\/\/|\/Users\/|\/private\/tmp\/|localhost:|window\.openai|<script\s+src=|<iframe\b|on(?:click|load|error)\s*=|<link rel="stylesheet"/i);
    for (const [,target] of html.matchAll(/\shref="([^"]+)"/g)){
      if (/^(https:\/\/|data:image\/svg\+xml,)/.test(target)) continue;
      const [file,fragment]=target.split('#');
      assert.ok(pages.has(file||name),target);
      if (fragment) assert.ok(pages.get(file||name).includes('id="'+fragment+'"'),target);
    }
    for(const [,field] of html.matchAll(/<label [^>]*for="([^"]+)"/g)) assert.ok(ids.includes(field),field);
    for(const [,source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) assert.doesNotThrow(()=>new Function(source));
  });
}
for(const item of files) {
  test(item.company+' · 文章结构、复习卡与一手资料', () => {
    const html=pages.get(item.id+'.html');
    assert.ok(read('index.html').includes('href="'+item.id+'.html#decision"'));
    assert.ok(html.includes('class="recap"') && html.includes('class="exercise"'));
    assert.ok(html.includes('id="reset"') && html.includes('type="range"'));
    assert.ok(html.includes('教学假设')||html.includes('教学示例'));
    const sources = new Set([...readFileSync(new URL('../content/'+item.id+'.html',import.meta.url),'utf8').matchAll(/href="(https:\/\/[^"]+)"/g)].map(m=>m[1]));
    assert.ok(sources.size >= 2,'案例至少需要两个来源链接');
    assert.equal(html.match(/<section\b/g)?.length,9);
    assert.match(item.date,/^\d{4}-\d{2}-\d{2}$/);
  });
}
