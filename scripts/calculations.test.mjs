import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

// 只运行人工审阅过的三段脚本。修改脚本时先复核差异，再更新对应的摘要。
// node:vm 只隔离运行状态，CI 仍须使用只读权限且不注入密钥。
const reviewed = {
  costco: '65bda0d7a249553154053431c9e617ced7ef8d93177eec0ed4d18be366810540',
  visa: '7505e8d6c0f1580305b4cdbe779b2a558f3ac197185d9db924df6aefa88e2b5f',
  apple: '9ffb851937ec22eaa660a588fb5e5664401cb928177eb4a6abe016295c56c8d1',
};

function calculator(name) {
  assert.ok(Object.hasOwn(reviewed, name));
  const html = readFileSync(new URL(`../content/${name}.html`, import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const script = scripts[0][1].replaceAll('\r\n', '\n').trim();
  assert.equal(createHash('sha256').update(script).digest('hex'), reviewed[name]);

  // 读取真实控件与默认值，模拟这三篇试算器用到的 DOM 接口。
  const nodes = Object.create(null);
  for (const [tag, id] of html.matchAll(/<\w+\b[^>]*?\sid="([^"]+)"[^>]*>/g)) {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => m.slice(1)));
    nodes[id] = {
      ...attrs, defaultValue: attrs.value, dataset: {},
      setAttribute(key, value) { this[key] = value; },
      addEventListener(event, callback) { this[event] = callback; },
      set(value) { this.value = String(value); this.input(); },
    };
  }
  runInNewContext(script, { document: { getElementById: id => nodes[id] } }, {
    filename: name + '.html', timeout: 1000, contextCodeGeneration: { strings: false, wasm: false },
  });
  return nodes;
}

test('Costco · 会费增加与购物贡献损失分别计入，最低续费人数向上取整', () => {
  const c = calculator('costco');
  assert.equal(c.feesChange.textContent, '+$60');
  assert.equal(c.change.textContent, '−$60');
  c.point.click();
  assert.equal(Number(c.renewals.value), 85);
  assert.equal(c.change.textContent, '+$25');
  c.renewals.set(84);
  c.contribution.set(10);
  assert.equal(c.change.textContent, '$0');
  c.fee.set(60);
  assert.equal(c.change.textContent, '−$420');
  c.reset.click();
  assert.equal(c.change.textContent, '−$60');
});

test('Visa · 全部交易返还与仅新增交易返还的差额取决于原有交易量', () => {
  const v = calculator('visa');
  assert.match(v.threshold.textContent, /25%/);
  v.gain.set(25);
  assert.equal(v.allDiff.textContent, '与原合同持平');
  const display = n => n.toLocaleString('zh-CN') + ' 万美元';
  for (let gain = 0; gain <= 60; gain++) {
    v.gain.set(gain);
    for (let rebate = 0; rebate <= 5; rebate++) {
      v.rebate.set(rebate);
      const beforeRebate = 1000 + gain * 10;
      assert.equal(v.all.textContent, display(beforeRebate - (100 + gain) * rebate));
      assert.equal(v.extra.textContent, display(beforeRebate - gain * rebate));
    }
  }
  v.reset.click();
  assert.equal(v.all.textContent, '960 万美元');
  assert.equal(v.extra.textContent, '1,160 万美元');
});

test('Apple · 补贴发给所有买家，获客成本仅按新增人数分摊', () => {
  const a = calculator('apple');
  assert.equal(a.cost.textContent, 'HK$2,500');
  a.point.click();
  assert.equal(Number(a.buyers.value), 534);
  assert.equal(a.change.textContent, '+HK$1,000');
  a.buyers.set(400);
  assert.equal(a.cost.textContent, '无新增成交');
  a.buyers.set(500);
  a.future.set(900);
  assert.equal(a.change.textContent, 'HK$0');
  a.subsidy.set(400);
  assert.equal(a.change.textContent, '+HK$50,000');
  a.reset.click();
  assert.equal(a.change.textContent, '−HK$50,000');
});

test('Apple · 所有补贴和未来贡献组合下，最低人数不亏，少一人就亏', () => {
  const a = calculator('apple');
  for (let subsidy = 0; subsidy <= 1000; subsidy += 25) {
    a.subsidy.set(subsidy);
    for (let future = 0; future <= 1400; future += 50) {
      a.future.set(future);
      a.point.click();
      const count = Number(a.buyers.value);
      const net = n => (n - 400) * (1600 + future) - n * subsidy;
      assert.ok(count >= 400 && count <= 1100 && Number.isInteger(count));
      assert.ok(net(count) >= 0 && net(count - 1) < 0, `补贴 ${subsidy}，未来贡献 ${future}，人数 ${count}`);
      assert.equal(a.change.dataset.sign, net(count) === 0 ? 'zero' : 'positive');
    }
  }
});
