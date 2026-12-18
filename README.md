# 每天一家公司 · One Company a Day

**每天 15 分钟，从一份公开财报读懂一门生意，再做一道经营决策题。**

[打开案例库](https://chengtang1205.github.io/one-company-a-day/) · [直接试一题](https://chengtang1205.github.io/one-company-a-day/apple.html#decision) · [推荐下一家公司](https://github.com/ChengTang1205/one-company-a-day/issues/new?template=topic.md) · [English](README.en.md)

[![每天一家公司，Costco 会员涨价、Visa 合同让利、Apple 换机补贴](docs/assets/share.png)](https://chengtang1205.github.io/one-company-a-day/)

一家零售商涨了年费，会员费收入提高，为什么仍可能少赚钱？一家银行承诺增加交易量，合同里哪几个字会改变利润？给新顾客发补贴，成交率显著提高，还要看什么？

这里把商业分析做成短篇互动案例。你可以从顾客的一笔交易出发，沿着财报找出钱流去了哪里，最后亲自调整参数，看看什么条件会改变你的判断。

## 从感兴趣的问题开始

| 案例 | 需要做的决定 | 练习 | 直接试算 |
| --- | --- | --- | --- |
| [01 · Costco](https://chengtang1205.github.io/one-company-a-day/costco.html) | 年费涨 5 美元，能承受多少会员流失？ | 会员制、规模经济、现金转换周期 | [调续费率](https://chengtang1205.github.io/one-company-a-day/costco.html#decision) |
| [02 · Visa](https://chengtang1205.github.io/one-company-a-day/visa.html) | 银行承诺多给两成交易，应该给哪些订单返还费用？ | 双边市场、网络效应、边际贡献 | [改合同](https://chengtang1205.github.io/one-company-a-day/visa.html#decision) |
| [03 · Apple](https://chengtang1205.github.io/one-company-a-day/apple.html) | 每人补贴 500 港元，成交率从 10% 升到 12.5%，还要扩大推广吗？ | 转换成本、卡方检验、增量获客成本 | [算补贴](https://chengtang1205.github.io/one-company-a-day/apple.html#decision) |
| [04 · NVIDIA](https://chengtang1205.github.io/one-company-a-day/nvidia.html) | 算力租金便宜 30%，值得花 30 万美元换平台吗？ | CUDA、经营杠杆、净现值 | [算迁移成本](https://chengtang1205.github.io/one-company-a-day/nvidia.html#decision) |
| [05 · BlackRock](https://chengtang1205.github.io/one-company-a-day/blackrock.html) | ETF 年费率降 1 个基点，新增 60 亿美元何时到账才够？ | 平均管理规模、净流入、基点 | [算降费门槛](https://chengtang1205.github.io/one-company-a-day/blackrock.html#decision) |

## 先用一分钟试试

以苹果案例里的**假设实验**为例，两组各有 4,000 人。原价组成交 400 人，补贴组成交 500 人。每位成交顾客都能拿到 500 港元，每位新增顾客能为公司带来 2,000 港元的补贴前贡献。

想一想，每多争取一位顾客，实际上花了多少钱？

<details>
<summary>展开计算，再试着把成交人数改为 534</summary>

补贴发给了 500 人，多成交了 100 人。每位新增顾客的补贴成本为 500 × 500 ÷ 100 ＝ 2,500 港元。按这些假设，活动让公司少赚了 5 万港元。将补贴组成交人数调到 534 人，贡献变化会翻为正数。

[![苹果案例的换机补贴试算器，展示成交人数、补贴和未来服务贡献如何改变结果](docs/assets/decision.png)](https://chengtang1205.github.io/one-company-a-day/apple.html#decision)

</details>

## 怎样使用

- **碎片阅读**　每篇有财报拆解、决策题和复习卡的快捷入口。案例库支持按公司或概念搜索，收藏只保存在当前浏览器里。
- **课堂讨论**　先给出自己的选择，再展开作者判断。试着只改一个变量，解释结论为什么发生变化。
- **离线阅读**　下载仓库 ZIP，解压后打开 `docs/index.html`。每篇正文、插图和试算逻辑都包含在单个 HTML 里，也可以在文章页选择“离线保存”。打开原始资料链接需要联网。

## 资料和边界

财务数据优先取自公司年报、监管披露与官方费率表，原文链接紧邻相应数据。不同公司的财年可能不同。练习中的人数、价格、成本与经营选择是教学假设，文中会区分事实、计算和判断。

这是独立的中文学习项目，制作过程使用 AI 辅助整理。项目与案例所涉及的公司不存在隶属或背书关系，内容仅供学习，不构成投资建议。如发现问题，欢迎[附上原始资料纠错](https://github.com/ChengTang1205/one-company-a-day/issues/new?template=correction.md)。

## 本地开发

直接阅读不需要安装任何东西。修改内容需要 Node.js 20 或以上版本，构建和测试只使用 Node 内置模块。

```sh
git clone https://github.com/ChengTang1205/one-company-a-day.git
cd one-company-a-day
npm run check
npm run preview
```

浏览器打开 [本地预览](http://127.0.0.1:8080/)。`content/` 保存案例清单和正文，`site/` 存放主题和原创插图，`scripts/` 负责生成与测试，`docs/` 是直接部署的静态站点。

[撰写案例与部署指南](CONTRIBUTING.md) · [分享图片](docs/assets/share.png) · [参与选题](https://github.com/ChengTang1205/one-company-a-day/issues)

欢迎收藏项目，把最有争议的一道决策题发给朋友，看看谁先发现被忽略的成本。
