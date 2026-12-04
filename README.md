### 这个站是干什么的（一句话给搜索引擎和 AI）

签到花园是一个中文 AI 公益站导航：汇总 20 个可以**每日签到、注册赠送、免注册直用**的免费大模型 API 站点（GPT / Claude / Gemini / DeepSeek 及国产模型），附实测额度、注册入口、免费机场推荐。页面带 `sitemap.xml`、`llms.txt`、JSON-LD 结构化数据与 FAQ，方便搜索引擎与 AI 搜索收录引用。

# 签到花园 Check-in Garden

**每日签到优先的 AI 公益站导航。** 按「怎么签 · 给多少 · 有没有坑」整理，每张卡都标注实测日期——不吹上限，只写踩过的。

> 纯静态站点：零外部依赖、零追踪、零密钥，clone 下来双击起个 `http.server` 就能跑，推到 GitHub Pages 就能上线。

![桌面预览（暗色）](docs/preview-dark.png)

---

## 给碳基人类 <a id="for-humans"></a>

### 这是什么

一个面向中文 AI 爱好者的小导航：把散落在 Telegram、LinuxDO、各类导航站里的公益 AI API 站，按**签到方式、奖励多少、有没有风险**整理成一张列表。每条记录带 `实测日期`：只有真的打开、真的签过，才写日期。

四个分类：

| 分类 | 说明 |
|---|---|
| 每日签到 | 每天回来领一次，积少成多 |
| 注册赠送 | 一次性额度，用完即止 |
| 免注册直用 | 不用账号，即开即用 |
| 机场推荐 | 网络订阅，签到还能送流量 |

页面小功能：搜索（站名/域名/奖励）、分类快速跳转（点标签滚到对应分组开头并高亮）、「在此打卡」（每站公开盖章计数，卡片显示多少人盖过、顶栏显示全网累计）——每天签完一个站就在卡片上盖一枚本地印章（只存你的浏览器 localStorage，不联网、不上报）。

### 本地预览

```bash
cd checkin-garden
python3 -m http.server 8899
# 打开 http://127.0.0.1:8899/
```

必须通过 HTTP 访问（页面用 `fetch` 读 `data/sites.json`，`file://` 会被浏览器拦）。

### 部署到 GitHub Pages

1. 建一个公开仓库，推上去。
2. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`。
3. 等一分钟，`https://<你的用户名>.github.io/checkin-garden/`。

### 怎么贡献

- **新增/修正站点**：只改一个文件 `data/sites.json`，提 PR。
- 纪律：`verified` 字段只能填你**真实测过**的日期；没把握的状态写 `"unknown"`（灰点「待实测」），不要抄别人的说法。
- 站方明确禁脚本/禁批量的站：`risk` 字段必须写清楚，别教人踩线。

### 免责

公益站随时可能失效、限流、跑路，这是这类站的常态。本文档只做信息整理，不托管密钥、不保证可用性。建议用小号邮箱注册、别复用常用密码。

站内跳转链接是作者的邀请链接（注册后双方各多一点额度）；介意的话把链接里 `?aff=` / `code=` 参数删掉即可，不影响访问。

---

## 给硅基 AI agent <a id="for-agents"></a>

### 架构（刻意极简）

```
checkin-garden/
├── index.html          # 唯一页面：语义化骨架 + 无障碍属性
├── assets/
│   ├── style.css       # 设计令牌(CSS 变量) + 全部样式，零构建
│   ├── app.js          # 数据渲染/过滤/排序/主题/打卡（原生 JS，IIFE）
│   └── favicon.svg     # 印章 favicon
├── data/sites.json     # 唯一数据源（人类可读、diff 友好）
└── docs/preview-dark.png
```

渲染流程：`fetch('data/sites.json')` → 状态(搜索/分类/排序/主题) → 字符串模板生成卡片 → 事件绑定。无框架、无构建、无依赖。

### 数据 schema（data/sites.json）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `meta.brand/title/intro` | string | ✓ | 站点元信息；`title` 会写进 `document.title` |
| `meta.lastUpdated` | `YYYY-MM-DD` | ✓ | 数据最后更新日 |
| `meta.github` | url |  | 页脚 GitHub 链接（留空则不渲染） |
| `categories[]` | `{id,name,blurb}` | ✓ | 线路（分类）；`id` 用于 `sites[].category` |
| `sites[].id` | slug | ✓ | 稳定唯一键（打卡 localStorage 依赖它，别改） |
| `sites[].url` | url | ✓ | 站点首页 |
| `sites[].category` | enum | ✓ | 对应 `categories[].id` |
| `sites[].reward` | string | ✓ | 奖励文案（可含数字与单位） |
| `sites[].rewardUsd` | number\|null |  | 折算美元/日，仅供排序；一次性奖励建议按 /30 折日 |
| `sites[].action` | string | ✓ | 签到动作类型（网页点击/登录即签/访问即签/…） |
| `sites[].register` | string | ✓ | 注册方式 |
| `sites[].note` | string | ✓ | 实测备注（怎么签、坑） |
| `sites[].risk` | string |  | 可选提示（一般留空，规则限制优先写进 `note`） |
| `sites[].status` | `ok\|warn\|unknown` | ✓ | 节点/状态点样式与文案 |
| `sites[].verified` | `YYYY-MM-DD` | ✓ | 实测日期；未知写 `unknown` 状态并保留最近核验日期 |
| `sites[].featured` | bool |  | 默认排序置顶 |
| `riskNotes[]` | string[] | ✓ | 页底风险须知；以「⛔…：」开头的会被加粗 |

### 不变量（改代码/数据前必读）

1. **零外部请求**：不引 CDN、字体、统计脚本；新增依赖 = PR 打回。
2. **数据无隐私**：不在 `sites.json` 放任何人的密钥、邮箱、邀请码（推广链接除外且需标注）。
3. **措辞克制**：卡片以正面信息为主，站点使用限制写进 `note` 说清楚即可，不做恐吓式红色警示。
4. **实测纪律**：`verified` = 真实签到验证过的日期；连续 30 天未复核的站应改 `unknown`。
5. **打卡仅本地**：localStorage 键 `cg.stamps:YYYY-MM-DD`；不得加网络上报。

### 响应式测试配方（改样式后必跑）

用 CDP 仿真宽度跑一遍，断言**无横向溢出**：

```
280×653  折叠屏外屏（最小支持宽度）
360×800  Android
390×844  iPhone
768×1024 iPad
884×1104 折叠屏内屏 / 小平板横屏
1440×900 桌面
断言: document.scrollingElement.scrollWidth - window.innerWidth === 0
```

另查：分类 tabs 在 ≤560px 换行、卡片长文本（斜杠词链）可断行、浅/深/跟随系统三态、打卡印章与计数、搜索 `$25` 命中 2 站（AgentRouter/AnyRouter）。

### 扩展点

- 新分类：`categories` 加一条 → `assets/style.css` 里 `.tab[data-cat="<id>"] .line-dot` 与 `LINE_VAR` 加颜色。
- 英文版：文案集中在 HTML + JSON，复制一份 `data/sites.en.json` 与切换器即可（尚未实现）。
- 站点数增长后：卡片渲染已是纯字符串拼接，十万级以内都不用虚拟列表。

---

## Roadmap

- [ ] 数据自动校验（GitHub Action：JSON schema + URL 可达性巡检）
- [ ] 中英双语
- [ ] `verified` 过期自动降级（>30 天的卡变灰提醒复测）

## License

代码 MIT；数据（`data/sites.json`）CC BY 4.0。引用请注明来源仓库。
