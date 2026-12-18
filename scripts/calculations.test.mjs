import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

// 只运行人工审阅过的脚本。修改脚本时先复核差异，再更新对应的摘要。
// node:vm 只隔离运行状态，CI 仍须使用只读权限且不注入密钥。
const reviewed = {
  blackrock: '6831fc42445b40a33ffccdfd47ddbe8c59bfb804110ca77bdae8896aaab764c4',
  costco: '65bda0d7a249553154053431c9e617ced7ef8d93177eec0ed4d18be366810540',
  visa: '7505e8d6c0f1580305b4cdbe779b2a558f3ac197185d9db924df6aefa88e2b5f',
  apple: '9ffb851937ec22eaa660a588fb5e5664401cb928177eb4a6abe016295c56c8d1',
  nvidia: 'cde47f462030b85701ee9cb16cc82968fd8362aba3a59340df04a9c9e1f22323',
};

function calculator(name) {
  assert.ok(Object.hasOwn(reviewed, name));
  const html = readFileSync(new URL(`../content/${name}.html`, import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const script = scripts[0][1].replaceAll('\r\n', '\n').trim();
  assert.equal(createHash('sha256').update(script).digest('hex'), reviewed[name]);

  // 读取真实控件与默认值，模拟试算器用到的 DOM 接口。
  const nodes = Object.create(null);
  for (const [tag, id] of html.matchAll(/<\w+\b[^>]*?\sid="([^"]+)"[^>]*>/g)) {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => m.slice(1)));
    nodes[id] = {
      ...attrs, defaultValue: attrs.value, dataset: {},
      style: { setProperty(key, value) { this[key] = value; } },
      setAttribute(key, value) { this[key] = value; },
      addEventListener(event, callback) { this[event] = callback; },
      set(value) { this.value = String(value); this.input(); },
    };
  }
  const window = { addEventListener(event, callback) { this[event] = callback; } };
  runInNewContext(script, { document: { getElementById: id => nodes[id] }, window }, {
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

test('NVIDIA · 按合格吞吐量折算租金，三年节省额折现后扣除期初迁移费', () => {
  const n = calculator('nvidia');
  assert.equal(n.rent.textContent, '93.33 万');
  assert.equal(n.saving.textContent, '每年省 6.67 万');
  assert.equal(n.change.textContent, '−13.42 万');
  assert.match(n.boundary.textContent, /79\.6%/);
  n.speed.set(79);
  assert.equal(n.change.textContent, '−1.67 万');
  n.point.click();
  assert.equal(Number(n.speed.value), 80);
  assert.equal(n.change.textContent, '+1.09 万');
  n.move.set(32);
  assert.equal(n.change.textContent, '−0.91 万');
  n.discount.set(0);
  n.speed.set(50);
  n.move.set(60);
  assert.equal(n.change.textContent, '−308.69 万');
  n.discount.set(50);
  n.speed.set(150);
  n.move.set(0);
  assert.equal(n.change.textContent, '+165.79 万');
  n.point.click();
  assert.equal(Number(n.speed.value), 50);
  assert.equal(n.change.textContent, '0.00 万');
  n.reset.click();
  assert.deepEqual([n.discount.value, n.speed.value, n.move.value], ['30', '75', '30']);
  assert.equal(n.change.textContent, '−13.42 万');
});

test('NVIDIA · 每种折扣和迁移费下，最低可行吞吐量对应非负净现值', () => {
  const n = calculator('nvidia');
  // 10% 折现率下三年年金现值系数为 3310/1331。用整数分子判断恰好持平的情形。
  for (let discount = 0; discount <= 50; discount++) {
    n.discount.set(discount);
    for (let move = 0; move <= 60; move++) {
      n.move.set(move);
      n.point.click();
      const speed = Number(n.speed.value);
      const numerator = s => 100 * (s - 100 + discount) * 3310 - move * s * 1331;
      assert.ok(Number.isInteger(speed) && speed >= 50 && speed <= 150);
      assert.ok(numerator(speed) >= 0 && numerator(speed - 1) < 0,
        `折扣 ${discount}%，迁移费 ${move} 万，吞吐量 ${speed}%`);
      assert.equal(n.change.dataset.sign, numerator(speed) === 0 ? 'zero' : 'positive');
    }
  }
});

test('BlackRock · 到账时点影响首年管理费，年末年化收入只看期末规模和费率', () => {
  const b = calculator('blackrock');
  const check = (first, runRate, change, sign) => {
    assert.equal(b.first.textContent, first + ' 万');
    assert.equal(b.runRate.textContent, runRate + ' 万');
    assert.equal(b.change.textContent, change + ' 万');
    assert.equal(b.change.dataset.sign, sign);
  };
  check('260.00', '320.00', '−40.00', 'negative');
  b.months.set(11);
  check('310.00', '320.00', '+10.00', 'positive');
  b.months.set(6);
  b.point.click();
  assert.equal(Number(b.flow.value), 100);
  check('300.00', '400.00', '0.00', 'zero');
  b.flow.set(99);
  check('299.00', '398.00', '−1.00', 'negative');
  b.fee.set(1.5);
  b.months.set(3);
  b.flow.set(0);
  check('150.00', '150.00', '−150.00', 'negative');
  b.point.click();
  assert.equal(Number(b.flow.value), 400);
  check('300.00', '750.00', '0.00', 'zero');
  b.months.set(12);
  b.fee.set(3);
  check('1500.00', '1500.00', '+1200.00', 'positive');
  b.reset.click();
  assert.deepEqual([b.fee, b.flow, b.months].map(el => Number(el.value)), [2, 60, 6]);
  check('260.00', '320.00', '−40.00', 'negative');
});

test('BlackRock · 各费率与持有月数组合下，首年管理费持平所需的最低整亿美元流入', () => {
  const b = calculator('blackrock');
  for (let ticks = 15; ticks <= 30; ticks++) {
    b.fee.set(ticks / 10);
    for (let months = 3; months <= 12; months++) {
      b.months.set(months);
      b.point.click();
      const flow = Number(b.flow.value);
      // 费率以 0.1 个基点计，首年收入差额乘 120，避免舍入干扰临界判断。
      const delta = n => ticks * (100 * 12 + n * months) - 300 * 120;
      assert.ok(Number.isInteger(flow) && flow >= 0 && flow <= 400);
      assert.ok(delta(flow) >= 0 && (flow === 0 || delta(flow - 1) < 0),
        `费率 ${ticks / 10} 个基点，持有 ${months} 个月，新增 ${flow} 亿美元`);
      assert.equal(b.change.dataset.sign, delta(flow) === 0 ? 'zero' : 'positive');
    }
  }
});
