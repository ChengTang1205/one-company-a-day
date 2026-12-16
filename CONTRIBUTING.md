# 怎样写一篇互动案例

每篇从一道需要权衡的真实经营问题出发。拿不准的数据直接说明。保留假设、计算过程和一手资料，读者才有可能提出更好的答案。

## 内容清单

1. 用一笔订单、订阅或合同写开头，交代谁买、谁卖、谁付费。
2. 用消费者的具体选择说明产品的价值。
3. 至少比较两个可比期间，标明财年截止日、单位、币种和口径。把原文链接放在数据附近，区分披露事实与作者复算。
4. 说明竞争优势靠什么形成，给出一个可推翻判断的情景。
5. 拆开增长因素，说明哪些结论尚缺证据。
6. 指出最重要的成本、监管或竞争风险。
7. 给出一个经营决策，让读者先表态，再试算。明确哪些参数是假设，列出公式、单位、初始值、边界和改变决定的条件。
8. 把得到的经验用到另一项具体业务。最后附一张复习卡和一道自测题。

## 新增一期

1. 在 `content/cases.json` 末尾追加一条，顺序决定期号。原有英文小写 `id` 也是文章地址的一部分，请勿重排或改名。`date` 为发布日期，采用 YYYY-MM-DD。
2. 参考 `content/apple.html`，在 `content/<id>.html` 中写 8 节和 1 张复习卡，加一个自包含的试算脚本。只保留 section 与 script，外层导航、标题、说明、CSS 由构建器添加。按原有结构保留 03 节标题、`id="decision"` 和复习卡标题前缀，供快捷导航定位。
3. `art` 指向 `site/` 下不带扩展名的 SVG。可使用 cart、card、phone，或添加自制插图。若增加新配色，在 `site/base.css` 里配套定义颜色。不要嵌入第三方追踪、远程脚本、账户信息、私人聊天或受限素材。
4. 在 `scripts/calculations.test.mjs` 补充新模拟器的测试。现有脚本指纹只覆盖已检查的脚本。若有意修改，先复核变动，再按相同规范更新指纹。浏览器里的脚本直接随页面运行，发布前必须人工审阅。
5. 执行 `npm run check`，用 `npm run preview` 检查移动端换行、快捷导航、试算初始值、最小值、最大值和重置。向仓库提交源码、元数据和重新生成的 `docs/`。

### 试算脚本指纹

从仓库根目录运行以下命令可以列出各篇脚本的 SHA-256。确认变更确实符合预期后再更新测试。

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
for (const {id} of JSON.parse(readFileSync('content/cases.json'))) {
  const source = readFileSync('content/' + id + '.html', 'utf8')
  const code = source.split('<script>')[1].split('</script>')[0].replaceAll('\r\n', '\n').trim()
  console.log(id, createHash('sha256').update(code).digest('hex'))
}
JS
```

## 复核与纠错

欢迎通过 Issues 提供原文页码、你采用的计算方法和修订建议。提交前确认资料可公开分享，避免附带客户信息、私人链接或完整受版权保护的报告。项目只链接公开资料。

## 部署到 GitHub Pages

项目使用静态文件，发布目录是 `docs/`。按 [GitHub Pages 发布源说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) 在仓库 Settings → Pages 选择 Deploy from a branch，设置为 main 分支及 /docs 目录。

`site/project.json` 中的 `github` 填仓库的完整 HTTPS 地址，`base` 填以斜杠结尾的网站地址，然后运行 `npm run check`。这会在网页中添加仓库入口、反馈链接和社交分享元数据。自托管或本地使用时可将两个值留空。

仓库社交预览图位于 `docs/assets/share.png`，可按 [GitHub 社交预览说明](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview) 设置。
