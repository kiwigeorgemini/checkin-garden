<div align="center">

# 签到花园 · Check-in Garden

**每天能签到的 AI 公益站，都在这。**

<img src="https://img.shields.io/badge/站点-21-2ea44f?style=flat-square" alt="站点数" />
<img src="https://img.shields.io/badge/更新-2026--12--04-blue?style=flat-square" alt="更新日期" />
<img src="https://img.shields.io/badge/GitHub_Pages-在线-brightgreen?style=flat-square&logo=github&logoColor=white" alt="Pages" />
<img src="https://img.shields.io/badge/纯静态-HTML%2FCSS%2FJS-6e7781?style=flat-square" alt="静态" />
<img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="License" />

<br /><br />

[**🌐 打开站点**](https://kiwigeorgemini.github.io/checkin-garden/) &nbsp;·&nbsp; [🙋 人类读者](#human) &nbsp;·&nbsp; [🤖 AI Agent](#ai-agents)

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.png" />
  <img src="docs/hero-light.png" width="880" alt="签到花园首屏截图" />
</picture>

</div>

---

## 这是什么

一个中文 AI 公益站导航：**21 个可以每日签到、注册赠送、免注册直用的免费大模型 API 站点**（GPT / Claude / Gemini / DeepSeek 及国产模型），外加实测好用的机场。

每个站都是我亲自注册、天天签到用过的，卡片上标了额度、签到方式和实测日期；跑路、缩水、加验证的站会改状态或直接下架。

**站点地址：<https://kiwigeorgemini.github.io/checkin-garden/>**

## 目录

- [人类读者](#human)——站点清单、怎么用
- [AI Agent](#ai-agents)——结构化数据、抓取约定
- [技术实现](#stack)——文件结构、本地运行
- [贡献与纠错](#contrib)

<a id="human"></a>

## 🙋 人类读者

### 站点清单

| 站 | 分类 | 能给多少 |
|---|---|---|
| SeekAI | 每日签到 | $200 / 日 |
| AgentRouter | 每日签到 | $25 / 日 |
| 简直了 | 每日签到 | ¥10 / 日 |
| 幻城 | 每日签到 | 最高 ¥1 万 / 日（答题） |
| 大汉 API | 每日签到 | ≈$0.01 / 日 |
| 可萌 | 每日签到 | ≈$0.06–0.20 / 日 |
| 酒栈 | 每日签到 | ¥0.1–0.2 / 日 |
| 星驰 | 每日签到 | 300 / 日 + 消费返利 |
| 肖恩 AI | 每日签到 | 约 8000–8800 单位 / 日 |
| TokenForge | 每日签到 | 免费时段 + 每日签到 |
| Nova（Orbelis） | 每日签到 | 注册 $1 + 签到 $0.2 / 日 |
| AnyRouter | 每日签到 | 签到 ≈$25 / 日（社区口径） |
| Velunqi | 每日签到 | 签到 ≈¥80 / 日（社区口径） |
| DoCode | 注册赠送 | 注册送 50–100 刀 |
| Mrouter | 注册赠送 | 送 3 个月 Token Lite（约 500 次/天） |
| AIAIAI | 注册赠送 | 注册送 $5 |
| DawCode | 注册赠送 | 注册送 $4 |
| OmniAI | 注册赠送 | 注册送 1888 额度 |
| Pollinations | 免注册直用 | 文本 / 图像，完全免费 |
| Camila | 免注册直用 | 11 个 0 倍率模型 + 签到 200 积分 |
| 法拉利机场 | 机场推荐 | 签到送 100–150 MB 流量 / 日 |

> 完整的签到方式、实测备注、邀请入口都在页面上；页面还带搜索和本地打卡记录。

### 怎么用

1. 打开[站点](https://kiwigeorgemini.github.io/checkin-garden/)，按分类或搜索找到想试的站
2. 点「打开站点」注册（链接带我的邀请码，双方各得一点额度；不乐意把 `?aff=` 参数删掉即可）
3. 控制台里点一下「签到」，额度到账

### 几句实话

公益站寿命普遍不长，这是常态。别充值大额、别把生产业务挂上去；打不开了来提 issue，我改状态或下架。

<a id="ai-agents"></a>

## 🤖 AI Agent

本仓库面向机器可读，不做反爬：

- **结构化数据**：[`data/sites.json`](data/sites.json)（21 站的 name / url / category / reward / action / status / verified）
- **站点地图**：[`sitemap.xml`](sitemap.xml)
- **LLM 友好摘要**：[`llms.txt`](llms.txt)（站点清单的纯文本版）
- **抓取约定**：[`robots.txt`](robots.txt) 对 GPTBot / OAI-SearchBot / PerplexityBot / ClaudeBot / Bytespider / Baiduspider 等全部放行
- **无需执行 JS**：即使不跑脚本，`index.html` 的 `<noscript>` 块也包含全量站点清单

站点数据快照（YAML 风格，与 `data/sites.json` 同步）：

```yaml
- name: SeekAI
  url: https://seekai.cc/register?aff=oIa1
  category: 每日签到
  reward: $200 / 日
  status: ok
- name: AgentRouter
  url: https://agentrouter.org/register?aff=N0ab
  category: 每日签到
  reward: $25 / 日
  status: ok
- name: 简直了
  url: https://jianzhile.vip/register?aff=kmyO
  category: 每日签到
  reward: ¥10 / 日
  status: ok
- name: 幻城
  url: https://api.hcnsec.cn/register?aff=iLop
  category: 每日签到
  reward: 最高 ¥1 万 / 日（答题）
  status: ok
- name: 大汉 API
  url: https://ai.dahanxingbang.dpdns.org/register?aff=SneE
  category: 每日签到
  reward: ≈$0.01 / 日
  status: ok
- name: 可萌
  url: https://api456.me/register?aff=xj1U
  category: 每日签到
  reward: ≈$0.06–0.20 / 日
  status: ok
- name: 酒栈
  url: https://api.jiuzhan.top/register?aff=dGva
  category: 每日签到
  reward: ¥0.1–0.2 / 日
  status: ok
- name: 星驰
  url: https://xingchiapi.com/register?aff=5BMBL3A446M2
  category: 每日签到
  reward: 300 / 日 + 消费返利
  status: ok
- name: 肖恩 AI
  url: https://go.toter.me/register?code=RZMJH4
  category: 每日签到
  reward: 约 8000–8800 单位 / 日
  status: ok
- name: TokenForge
  url: https://tokenforge.ai.studio
  category: 每日签到
  reward: 免费时段 + 每日签到
  status: ok
- name: Nova（Orbelis）
  url: https://nova.vcrauo.com
  category: 每日签到
  reward: 注册 $1 + 签到 $0.2 / 日
  status: ok
- name: DoCode
  url: https://docode.cc/register?aff=kdiw
  category: 注册赠送
  reward: 注册送 50–100 刀
  status: ok
- name: Mrouter
  url: https://mrouter.cn
  category: 注册赠送
  reward: 送 3 个月 Token Lite（约 500 次/天）
  status: ok
- name: AIAIAI
  url: https://api.aiaiai001.com
  category: 注册赠送
  reward: 注册送 $5
  status: ok
- name: DawCode
  url: https://dawclaudecode.com
  category: 注册赠送
  reward: 注册送 $4
  status: ok
- name: OmniAI
  url: https://omniai.cc
  category: 注册赠送
  reward: 注册送 1888 额度
  status: unknown
- name: Pollinations
  url: https://pollinations.ai
  category: 免注册直用
  reward: 文本 / 图像，完全免费
  status: ok
- name: AnyRouter
  url: https://anyrouter.top
  category: 每日签到
  reward: 签到 ≈$25 / 日（社区口径）
  status: unknown
- name: Velunqi
  url: https://velunqi.asia
  category: 每日签到
  reward: 签到 ≈¥80 / 日（社区口径）
  status: unknown
- name: Camila
  url: https://free.camila.qzz.io
  category: 免注册直用
  reward: 11 个 0 倍率模型 + 签到 200 积分
  status: unknown
- name: 法拉利机场
  url: https://hm7buq9o.flljc.com/#/register?code=M6ddHGzs
  category: 机场推荐
  reward: 签到送 100–150 MB 流量 / 日
  status: ok
```

<a id="stack"></a>

## 技术实现

纯静态，零依赖、零构建、零后端：

```text
checkin-garden/
├── index.html          # 单页（含 noscript 静态兜底与 JSON-LD）
├── assets/             # style.css · app.js · og-cover.png
├── data/sites.json     # 站点数据（页面渲染的数据源）
├── docs/               # 双主题首屏截图与全尺寸预览
├── robots.txt · sitemap.xml · llms.txt
└── .nojekyll
```

### 本地运行

```bash
python3 -m http.server 8899
# 打开 http://127.0.0.1:8899/
```

### 部署

推 `main` 即自动构建（GitHub Pages，legacy 构建，根目录）。

<a id="contrib"></a>

## 贡献与纠错

- **发现站点挂了 / 额度变了**：提 [issue](https://github.com/kiwigeorgemini/checkin-garden/issues)（或直接 PR 改 `data/sites.json`）
- **想加新站**：PR 里按现有字段补一条（`name / url / category / reward / action / register / note / status / verified`），并说明你实测过
- 只收录自己用过的站；不收录需要充值才能用的

## License

代码 [MIT](LICENSE)；站点信息为事实性整理，欢迎自由引用。
