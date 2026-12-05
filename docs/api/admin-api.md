# 雷达AI 管理后台 Admin API 契约

版本：v0.19 / Mock schema 34（2026-12-05 源码同步；新增用户双平台注册比对字段与筛选；保留用户排序、订单列序与注册时间、消耗v53筛选及独立列、技能六项展示字段；保留 P0/P1/P2、R9–R11 与模型探测契约；无真实 Java/交易服务联调）

已拍板规则：标准/高级/旗舰三档同功能、单账号；升级按实付折算且负补差取 0，月转年即时并按 365 天重置锚点，年转月/降级到期切换，未来期锁价排队；当期/未来期一律不退款，无自动续费、提前 7 天提醒；常规赠分仅注册 100，积分包仅有效会员可购、365 天有效且不随会员到期清零。**规则文本、Mock 迁移及订单记录不等同真实报价、支付、会员时间轴、积分账本或提醒调度。** 本文明确保留当前写接口未强制规则的缺口，完整规则见 `../功能清单.md` 第 8 节。
基础路径：`/admin/api`
鉴权：`Authorization: Bearer <token>`（除登录外全部需要；前台工作台契约 `/api/v1/workspace/**` 与本鉴权体系隔离，见第 12 节）

## 变更记录

| 版本 | 日期 | 说明 |
|---|---|---|
| v0.19 | 2026-12-05 | **双平台注册比对（v55，schema 34）**：`MockUser` 新增 `dldRegisteredAt`（该有维AI手机号在店雷达的注册时间，null=未注册）；`GET /users` 新增 `dldRegistered`(registered/unregistered) 筛选，列表项与详情 `profile` 均返回该字段。用户管理筛选栏新增「店雷达注册」下拉，列表注册时间后新增同名列（已注册 primary 蓝 / 未注册 info 灰，已注册不用绿色以避免与到期状态列撞色；悬停显示店雷达注册时间），详情基本资料补「店雷达注册」「店雷达注册时间」两项。种子与 schema 34 迁移按同一确定性公式回填（id%5≠0 且 id%8≠0 → 已注册，约七成），店雷达注册时间一律早于本平台注册时间（演示口径：店雷达先上线）。字段为演示数据，真实跨平台比对待后端接入注册表查询 |
| v0.18 | 2026-11-19 | 用户四列服务端排序与到期分列；订单 `registeredAt?:string` 关联当前用户、注册/到期固定列和订单号操作前；消耗v53移除平台/场景/智能体独立主筛选但保留候选芯片及接口参数，明确全量零消耗候选；技能六展示字段、UI上限与接口类型校验分开，补保存/重开/发布/恢复断言；当前持久化schema33 |
| v0.17 | 2026-11-19 | 增补 `PUT /users/{id}/wechat-nickname`（独立 `user:nickname`，按同手机号同步用户及消耗记录昵称）、用户/订单列表隐藏ID但保留接口关联和导出；技能介绍附件实际字段 `skillIntroductionFiles`，独立于技能包 `files`，单文件≤10MB，补共享文件上传/读取与各格式预览边界 |
| v0.16 | 2026-11-19 | **后台手机号完整展示（schema 32）**：修复存量 Mock 用户手机号含星号掩码的问题；用户表作为唯一事实源，订单与消耗明细按 `userId` 同步回填完整的演示号码，保证列表、详情与导出一致。聊天正文内用于隐私保护的手机号脱敏逻辑保持不变 |
| v0.15 | 2026-11-18 | **列调整 + 用户排序（v52）**：`GET /users` 新增 `sort`（chatCount/registeredAt/expireAt/lastLoginAt 白名单）与 `order`(asc/desc) 参数，空值（未登录/无到期日）恒排最后；`ProTable` 内建服务端排序（`sortable="custom"` 列触发 sort-change 后随 load 透传，筛选/翻页保持）。订单列表项新增 `registeredAt`（取自用户表）。页面列调整：用户管理「到期状态/到期时间」拆两列且四列可排序；订单列重排（订单号移到最后、到期状态只留标签、注册/下单/到期时间紧跟其后、支付时间在金额列前）；消耗明细「成员」→「手机号」、「时间（北京）」→「消耗时间」，微信昵称/套餐/到期状态/到期时间四列移到手机号后 |
| v0.14 | 2026-11-18 | **删除封禁 + 到期状态（v50）**：`PUT /users/{id}/status`（封禁/解封）整条删除，权限点 `user:ban` 从字典与全部角色移除；`GET /users` 的 `status`(1正常/0封禁) 筛选替换为 `expiryStatus`（ACTIVE/EXPIRED/LIFETIME/NONE/UNKNOWN），用户列表项去掉 `status`/`assetsFrozen`、新增 `expiryStatus`；`keyword` 补微信昵称模糊匹配。**会员口径统一**：`formatMembership()` 文案改为「未到期 / 已到期 / 长期有效 / 无会员 / 期限未知」，用户、消耗明细及MEMBERSHIP模式订单共用；普通订单仍由 `formatOrderExpiry` 判定（含未生效）；`MockUser` 去掉 `status` 与 `frozenPeriods`，`readMockOrderExpiry` 不再按冻结期顺延。持久化 schema 28→30（29 回收 `user:ban`，30 回填「已到期」演示样本） |
| v0.13 | 2026-11-18 | **订单状态全覆盖 + 筛选（v49）**：`GET /orders` 新增 `keyword`（手机号/微信昵称/用户ID 模糊）、`source`（ONLINE/MANUAL/GIFT）、`orderCategory`（FIRST_PURCHASE/RENEW/UPGRADE/SWITCH/PACK）、`expiryStatus`（ACTIVE/EXPIRED/LIFETIME/INACTIVE）、`planId` 五个筛选参数；`/orders/export` 同参。**到期状态口径**：服务端复用 `formatOrderExpiry().status`，与列表徽标、导出三处同源——原逻辑前端只展示不筛选，且各处各写一套判据 |
| v0.12 | 2026-11-18 | **三维筛选 + 客户列（v48）**：`/credit-records` 新增 `platforms`（枚举，逗号分隔）、`scenarioIds`、`agentIds` 三个多选筛选；`/credit-records/options` 新增 `platforms`（固定枚举带 usedCount）、`scenarios`（带 platformId）、`agents` 三类候选，`experts`/`skills` 候选补 `platforms`/`scenarioId`/`agentId` 供下拉内收窄。列表字段新增 `planName`/`membershipStatus`/`membershipExpireAt`。**口径要点**：记录的 `platforms` 取该次对话实际执行渠道（channelKey → 平台），不是专家绑定技能的平台并集——并集会让每条记录都等于「全部平台」，筛选形同虚设 |
| v0.11 | 2026-11-18 | **详情展示顺序（v47）**：`GET /credit-records/:id` 返回的 `breakdown` 顺序不变（按 seed 生成顺序：第三方接口→技能→模型），改为**前端展示层排序**——`LLM_MODEL` 置顶（输入在输出前），其后 `MCP_TOOL`、`SKILL`；合计、成本、毛利仍按全量计算，不受排序影响。明细表限高内部滚动 + 表头固定 |
| v0.10 | 2026-11-18 | **筛选候选改口径（v46）**：`/credit-records/options` 不再从消耗记录反推候选，改为取专家/技能/MCP 管理模块的**全量配置**，每项带 `usedCount`（已产生消耗条数）与 `status`；修复「已配置但暂无消耗」的专家/技能/服务在筛选器中不可选的问题。同时补 `SKILL` 类型 breakdown 行（此前技能维度只有筛选没有数据）。持久化 schema 26→27 |
| v0.9 | 2026-11-18 | **消耗明细 /credit-records（v40–v45）**：新增后台对话扣点账接口——列表/汇总/候选/详情，权限 `credit:view`；记录按「一次对话回合」组织，breakdown 逐笔给出模型 token 与第三方 MCP 接口调用（含点数 `pointsPerCall`/`points`），并同时提供成本价 `costPrice` 与用户价 `userPrice` 双口径；v44 增专家/技能/MCP 多选与内容关键词筛选；计价规则见 `utils/credit-pricing.ts`（每分 ¥0.0049） |
| v0.8 | 2026-11-08 | 角色选项、封禁/解封、会员五态、modelId、上传响应 ID、默认专家 PUT、候选校验后提交/完整恢复、MCP 工具快照、特批权限/原因；明确自动保存与真实交易边界 |
| v0.1 | 2026-10-28 | P0：认证 / 管理员 / 角色 / 用户 / 订单 / 审计 |
| v0.2 | 2026-10-28 | P1 初版：套餐/专家/技能/MCP CRUD、权益绑定、变更刷新联动 |
| v0.3 | 2026-10-28 | 配置公共约定修订：细粒度 view/edit 权限、refresh 状态机、个体权益周期、对话管理 |
| v0.4 | 2026-10-28 | **附录 12 助手体系模型改造**：专家=助手预设（code/baseModel/建议问题/能力开关/tags/visibility/全量版本历史/导入导出）；技能=SKILL.md 内容型（content/files/版本快照 diff/恢复/克隆/导入导出/绑定助手数，paramSchema/execConfig 降级为可选高级字段）；MCP=MCP/OpenAPI 双类型连接（connType/path/transport/auth 掩码/toolFilter）；新增 C 端工作台只读 API（experts 列表+`{code}`详情、skills、mcps）；专家导出/导入复用 `expert:edit`，技能克隆/导出为 v4 新增权限点 |
| v0.5 | 2026-10-28 | **模型管理 / 平台维度 / 版本名称**：新增 `/models` 基础模型注册表（api_key 掩码、default_params、连通测试、删除引用 409、MODEL 变更事件，权限 `model:view`/`model:edit`）；专家/技能/MCP 全量增加 `platforms` 平台多选数组（1688/OZON/AMAZON/TEMU，至少一个）；保存/恢复走版本确认框（`versionName` 默认 yyyyMMddHHmmss + 可选 `note`），版本历史展示版本名称/操作人；MCP 补齐快照历史（`GET/POST /mcp/servers/{id}/versions|restore`）；workspace 响应带 `platforms` 并支持 `?platform=` 查询过滤（任一命中）；localStorage schema v4→v5 幂等迁移 |
| v0.6 | 2026-10-29 | **专家草稿对话预览**：新增 `POST /experts/preview-chat`（编辑抽屉右侧实时调试，左侧草稿未保存即生效：system_prompt/base_model/model_params.temperature/skill_ids/mcp_server_ids/capabilities/suggested_questions）；响应含 `trace`（matchedSkills/toolCalls/model/latencyMs）；Mock 为演示引擎（确定性仿真 400–900ms 延迟，标注「模拟回复」）；演示专用 `POST /models/{id}/reveal-key`（仅超管）支撑预览面板「真实调用」浏览器直连（OpenAI 兼容，生产走 Java 后端代理，Key 不下发浏览器） |
| v0.7 | 2026-10-29 | **模型端点自动发现（本次）**：新增 `POST /models/probe`（填接入地址 + API Key 一键拉取端点全部模型列表，新建模型表单「自动发现」使用，选中即回填 code/显示名/供应商）；开发环境经 Vite 本地代理 `/__llm-proxy` 转发绕过浏览器 CORS（Key 仅随请求头透传不落盘），生产由 Java 后端代理实现同契约；演示种子 glm-5.3 切换至内网演示网关 `http://192.168.1.10:8080/v1`（幂等迁移：仅原始 mock 凭据未动过时覆盖），预览「真实调用」直连失败自动经开发代理兜底重试 |

## 订单改价与可选首购价格配置（2026-11-07，后台 Mock；2026-11-08 v21 增强）

- `PUT /orders/{id}/price`，权限 `order:price`（默认超管、运营；其他角色可由角色管理独立授权）。请求 `{amount:number, expectedAmount:number, reason:string}`；amount 为新应付价，0～订单商品金额，最多两位小数且须改变；reason trim 后必填、最多 200 字；expectedAmount 必须等于当前应付价，否则返回 409 防止覆盖他人修改。仅线上待支付、未记录任何支付流水且未付的订单允许；已支付、关闭、手工、赠送拒绝 409。**v21 新增：待支付订单带 `quoteExpireAt`（报价有效期，种子自创建起 30 分钟演示口径），过期的待支付单改价返回 409"报价已过期，请关闭订单后重新创建"（规则场景 24）；改价原因同时写入订单本体 `priceChangeReason`，详情抽屉展示"本订单经过改价"告警条与原因、列表/导出含"改价原因"列，审计仍保留完整 before/after。**成功后商品金额不变，`discountAmount = goodsAmount - amount`。当前仅 Mock，真实渠道预下单/二维码必须作废并重建后才能开放改价；0 元订单的免支付履约需交易服务另行定义。
- 常规套餐 `POST/PUT /plans` 可选 `firstPurchasePrice?: number | null`（仅未配置月/年周期时使用基础首购价），以及 `billingCycles[].firstPurchasePrice?: number`（月付与年付分别配置）。留空不设置，显式 0 元有效，非负、最多两位小数；周期售价留空时该周期及首购价均不保存。赠送套餐无首购价。字段进入套餐版本快照和恢复。**v21 起手工订单（`POST /orders/manual`）已消费首购价与月/年周期**（见订单接口表）。仍不判定真实首购资格、不生成线上交易报价、不回改已有订单。
- **v21 订单模型扩展（为规则 v0.2 与交易服务预留）**：`orderCategory`（FIRST_PURCHASE 首购 / RENEW 同档续费 / UPGRADE 升级 / SWITCH 降级切换 / PACK 增购积分包；线上种子与手工单已写入，历史订单缺省）、`quoteExpireAt`（待支付报价有效期）、`paidPriceSnapshot`（实付价快照含促销价，升级补差按实付折算的场景 33 依赖此字段）、`queuedEffectiveAt`（已预付未来期排队生效时刻与锁定价，场景 32 依赖）。后四者为契约预留：当前仅 orderCategory 与 quoteExpireAt 有写入与展示路径，paidPriceSnapshot/queuedEffectiveAt 待交易服务接入后启用。

## R10 积分包统一入口与滑块配置预览（2026-11-05）

本修订为后台前端与 localStorage mock 契约，独立前台尚未消费，无真实支付或积分到账联调。新建类型顺序为常规套餐 / 积分包套餐 / 赠送套餐；积分包复用 CreditPackage 与 `/credit-packages`，不向 `/plans` 写 NORMAL 或重复记录。会员套餐历史版本、时长模式保留，类型创建后不可改；`/plans` 仅接受 NORMAL/GIFT，旧缺类型兼容 NORMAL，传 CREDIT_PACKAGE 返回422。手工订单只接受启用 NORMAL，不接入积分包。

| 方法 | 管理端路径 | 权限 | 数据/说明 |
|---|---|---|---|
| GET | /credit-packages | plan:view | 按sort、id升序；管理端含停用和内部备注 |
| POST / PUT | /credit-packages、/credit-packages/{id} | plan:edit | 新建/编辑固定包，独立于plans；无版本或刷新链路 |
| DELETE | /credit-packages/{id} | plan:edit | 删除固定包，不删会员套餐 |
| GET / PUT | /billing-settings | plan:view / plan:edit | 同源读取/保存计费设置；滑块快捷弹窗仅合并修改creditSlider，保留其他设置 |

固定包字段：`id,name,credits,bonusCredits,price,originalPrice?,badge?,sort,status,remark?,createdAt,updatedAt`。名称必填、积分正整数、售价非负、划线价可空且填值须大于售价、排序非负整数、状态0/1、备注最多200字。现行规则为购买不另赠积分：表单提交 `bonusCredits=0`，schema 19 迁移现存包赠分归零并留存旧配置；**当前 Mock 写接口只校验 bonusCredits 为非负整数，仍接受非零值，规则强制尚缺。** 审计 before 在覆盖前深复制，与 after 独立。商品不改变会员等级/期限；仅有效会员可购、积分365天有效且会员到期不清零为已拍板规则，购买、到账、独立批次到期服务仍未接。

`BillingSettings` 保留 `registerBonus`、`upgradePolicy`；UI 固定 `registerBonus=100`、`upgradePolicy=PRORATED`，写接口同样强制（非 100 赠分与 `FULL_PRICE` 均被 422 拦截，理由写明"按已拍板规则"）。这些枚举均不执行真实升级报价。`creditSlider` 为 `{enabled,min,max,step,defaultValue,unitPrice,tiers?}`（v21 新增 `tiers` 阶梯单价）。启用时 min/max/step 均为正安全整数且 max>min，`(max-min)%step=0`；defaultValue 为范围内安全整数且 `(defaultValue-min)%step=0`；单价为正有限数。`tiers` 为升序区间 `[{min,rate}]`：最低档 `min` 须等于滑块下限、各档起购量从下限起按步长对齐、高档 `rate` 不高于低档（量大更优惠）、任意两档总价不得倒挂（`min_i*rate_i` 递增不降），校验失败 422。未传 `tiers` 时按单一区间 `{min,rate:unitPrice}` 兼容生成并回写 `unitPrice=最低档价`；传了 `tiers` 则以阶梯为准并同步 `unitPrice=最低档价`。种子默认对齐前台拍板：`[{1000,0.015},{40000,0.0115},{50000,0.0095}]`（3 万 ¥450 / 4 万 ¥460 / 5 万 ¥475，档位间不倒挂）。旧配置或旧调用缺 defaultValue 时回填 min。停用参数允许非负数。无效提交 422 且不覆盖已有配置。后台预览从 defaultValue 起，命中"≥min 的最高档"单价；总价 `Math.round(credits*rate*100)/100` 元。前台自定义包报价必须消费同一 `tiers`（或后续报价接口），不得再使用本地写死的阶梯。

### GET /api/v1/workspace/credit-packages（公开只读 mock，待前台接入）

独立于 `/admin/api`，匿名 GET，响应仍包装 `{code,msg,data}`。data 包含 `packages`（仅status=1、sort/id升序）和 `creditSlider`。商品仅白名单 `id,name,credits,bonusCredits,price,originalPrice,badge,sort`，可选字段未配置时省略；内部备注、创建/修改审计字段、注册赠送、升级策略不下发。滑块启用时输出全部滑块字段，停用仅 `{enabled:false}`。没有公共写接口（未注册方法返回404）。

```json
{"packages":[{"id":1,"name":"示例固定包","credits":1000,"bonusCredits":0,"price":20,"sort":1}],"creditSlider":{"enabled":true,"min":1000,"max":200000,"step":1000,"defaultValue":3000,"unitPrice":0.015}}
```

示例仅说明字段映射；固定包采用独立售价，自定义采用积分乘单价。独立前台未修改，原有门槛阶梯价未联调。后台预览和目录均不创建订单，不构成会员或支付到账闭环。关联 PN-A04-18/19、PN-A06-05/06、TC-97～104；完整说明见 `docs/feature-spec.html`。

## 通用约定

- 响应包装：

```json
{ "code": 0, "msg": "ok", "data": {} }
```

- `code=0` 成功；`401` 未登录/Token 失效；`403` 无权限；`422` 参数校验失败；`500` 服务异常；业务错误 msg 直接透出给前端展示
- 分页参数：`page`（从 1 开始）、`pageSize`（默认 20，最大 100）；分页返回：

```json
{ "total": 123, "list": [] }
```

- 时间格式：`yyyy-MM-dd HH:mm:ss`（ISO 8601 亦可，前端按 dayjs 解析）
- 当前审计由 Mock handler 写入 localStorage；真实后端 `admin_audit_log`/AOP 属接入契约，不能据此称已联调。最新日志按 createdAt/id 降序保留前 500 条，配置历史按资源保留最近 20 条。
- 前端请求捕获 token + 会话版本；跨标签页切换使旧身份及在途响应失效，旧 `/auth/me` 或旧 401 不覆盖/清除新会话。身份恢复网络失败保留 token 并允许重试，成功后才判定 403；角色/管理员变更后刷新权限，受保护导航和窗口回焦再次校验。
- 对话列表、分析、报告和 JSON/XLSX 日期统一北京时间（UTC+08:00）；报告三个入口共用净化静态文档、禁脚本 CSP 与无权限 sandbox。

---

## 1. 认证 Auth

### POST /auth/login
```json
// 请求
{ "username": "admin", "password": "******" }
// 响应 data
{
  "token": "jwt...",
  "expiresIn": 7200,
  "admin": { "id": 1, "username": "admin", "displayName": "系统管理员" },
  "roles": ["SUPER_ADMIN"],
  "permissions": ["dashboard:view", "admin:manage", "..."]  // 权限点数组，前端菜单/按钮显隐依据
}
```
- 密码连续错误 5 次锁定 15 分钟：返回 `code=423, msg="账号已锁定，请15分钟后重试"`

### POST /auth/logout
无需参数，服务端将 token 加入黑名单。

### GET /auth/me
返回同 login 的 `admin/roles/permissions`，用于页面刷新时恢复会话。

---

## 2. 管理员账号 /admins

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /admins | admin:manage | 参数 `keyword`(用户名/显示名模糊)、`status`、分页 |
| POST | /admins | admin:edit | `{username, password, displayName, roleIds[]}` |
| PUT | /admins/{id} | admin:edit | `{displayName, roleIds[]}`（不含密码） |
| PUT | /admins/{id}/status | admin:edit | `{status: 0\|1}`，不能禁用自己 |
| PUT | /admins/{id}/password | admin:edit | `{password}` 重置密码 |
| DELETE | /admins/{id} | admin:edit | 不能删除自己 |

管理员列表项：`{id, username, displayName, status, roles:[{id,name}], lastLoginAt, createdAt}`

### GET /admin-role-options

权限：`admin:manage` 或 `admin:edit` 任一；响应 data 为 `[{id,code,name,status}]`（按 id 升序，不分页）。非超管仅返回启用且全部权限均在当前授权范围内的角色，不返回 SUPER_ADMIN；超管可读取停用角色供展示。创建/编辑管理员仍要求分配的角色存在、启用且不越权，无效角色 422、越权 403，不能用角色选项接口替代角色管理授权。表单字典失败可重试，未加载成功不可保存；保存响应绑定目标 ID、表单版本和会话，不关闭后打开的新草稿。

## 3. 角色 /roles

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /roles | role:manage | 全量列表（不分页）：`{id, code, name, remark, status, permissionIds[], createdAt}` |
| POST | /roles | role:manage | `{code, name, remark, permissionIds[]}` |
| PUT | /roles/{id} | role:manage | 同上 |
| PUT | /roles/{id}/status | role:manage | `{status}`，内置角色（SUPER_ADMIN）不可禁用 |
| DELETE | /roles/{id} | role:manage | 有账号绑定的角色拒绝删除 `code=409` |

### GET /permissions
全量权限点字典（不分页，按 module 分组返回）：`{module, permissions:[{id, code, name, type, sort}]}`

## 4. 审计日志 /audit-logs（接口 P0 提供，页面 P2）

| 方法 | 路径 | 权限点 |
|---|---|---|
| GET | /audit-logs | audit:view |

参数：`adminUserId`、`action`、`objectType`、`objectId`、`start`、`end`、分页。
返回项含 `beforeJson/afterJson` 原始对象，前端做 diff 展示。

---

## 5. 用户管理（C 端）/users

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /users | user:view | 参数 `keyword`(手机号/邮箱/微信昵称/ID)、`expiryStatus`(ACTIVE/EXPIRED/LIFETIME/NONE/UNKNOWN)、`dldRegistered`(registered/unregistered，v55 店雷达注册比对)、`start`/`end`(注册时间)、`sort`(chatCount/registeredAt/expireAt/lastLoginAt)、`order`(asc/desc)、分页 |
| GET | /users/{id} | user:view | 用户详情 |
| PUT | /users/{id}/wechat-nickname | user:nickname | `{wechatNickname:string}`；trim 后1–64字符，同手机号全部用户及其消耗记录昵称同步，成功 data=null，细则见下 |
| PUT | /users/{id}/entitlements | user:entitlement | 个体权益覆盖：`[{resourceType, resourceId, quotaType, quotaLimit}]` |

**v50：封禁/解封接口（原 `PUT /users/{id}/status`）整条下线**，权限点 `user:ban` 同步从权限字典与全部角色中移除（存量 localStorage 角色在 schema 29 迁移中回收 id=6）。用户列表不再有「正常/封禁」状态列与对应筛选、操作列只保留「详情」。原有 Mock 冻结区间（`frozenPeriods`）与按冻结时长顺延会员到期的逻辑一并删除：`readMockMembership` 只按当前时间与 `membershipExpireAt` 判定，`readMockOrderExpiry` 直接返回订单自身期限快照。真实账号登录阻断、注销及积分/未来期资产冻结恢复从未闭环，本次删除也不代表这些能力已具备。

**schema 30 迁移（演示样本回填）**：存量 localStorage 的付费用户到期日一律是「注册时间 +1 年」，全部落在未来，导致线上「到期状态 = 已到期」筛选恒为 0 条、无法验收。v30 迁移挑最多 6 个「有效付费、非长期、到期日仍在未来」的用户，把到期日改成近 1–4 天内，使五种状态在存量库里都拿得到样本。该迁移只动一次：跑过之后这些用户已在过去，条件不再命中，重复执行无副作用（幂等）。空库走种子逻辑（`i % 6 === 0`）产出同类样本，不依赖迁移。

### GET /users 列表项
`{id, wechatNickname, phone, email, region, planName, chatCount, registeredAt, lastLoginAt, expireAt, expiryStatus, membership, dldRegisteredAt}`。

`dldRegisteredAt`（v55）：该有维AI手机号在店雷达的注册时间，null=未在店雷达注册；非空即双向重合——既回答「有维AI注册的手机号是否在店雷达注册过」，也回答「店雷达注册的手机号是否在有维AI注册过」（同一手机号两个方向同一字段）。当前为演示数据：种子与 schema 34 迁移按 `id%5!==0 && id%8!==0` 确定性回填（40 用户中 28 已注册 / 12 未注册），注册时间取本平台注册时间减 7–96 天；真实跨平台比对需后端接入店雷达注册表查询。

`membership={source:'MOCK',status:'ACTIVE'|'EXPIRED'|'NONE'|'LIFETIME'|'UNKNOWN',expiresAt:string|null,isLifetime:boolean}`；列表在顶层、详情在 `plan.membership`；`expiryStatus` 是同一来源的扁平化字段，供列表标签与筛选直接使用；`expireAt` 为同源兼容字段。只有显式 LIFETIME 显示长期，NONE 为无会员，UNKNOWN 为期限未知，空日期不得推断终身。会员模式订单同用此来源。详情读取/权益保存由前端捕获目标ID与请求序号、复制提交载荷，旧回包失效，错误可重试。

`sort` 仅接受 `chatCount`（数值）、`registeredAt`、`expireAt`、`lastLoginAt`（时间值）四字段白名单；`order=asc|desc` 决定方向。无排序时沿默认列表顺序；排序中空到期/未登录等空值恒最后，不随升降序翻转，同值按ID倒序保证稳定。用户表四列使用 `sortable="custom"`，ProTable将sort-change转为查询参数，筛选查询和翻页保留当前排序。

用户列表「到期状态」仅标签，「到期时间」为独立列；ACTIVE/EXPIRED的日期显示在时间列，LIFETIME显示「长期有效」，NONE/UNKNOWN显示 `—`。验收覆盖四字段双向排序、空值末尾、同值ID倒序以及组合筛选/分页后排序不丢失。

### PUT /users/{id}/wechat-nickname（昵称编辑）

独立权限 `user:nickname`，无权限403，目标用户不存在404；请求 `{ "wechatNickname": "新的微信昵称" }`，只接受字符串，trim 后为空或长度超过64返回422「微信昵称须为 1-64 个字符」。成功响应 `{code:0,msg:'ok',data:null}`。

Mock 以目标用户的 `phone` 完全相等查找全部用户，一次修改这些记录的 `wechatNickname`，并按受影响 `userId` 同步 `creditRecords.wechatNickname` 昵称快照；不同手机号不受影响。审计 `user.wechat_nickname.update`：before 为 `[{userId,wechatNickname}]`，after 为 `{wechatNickname,affectedUserIds}`，再沿通用审计脱敏策略保存。订单的昵称由 `toOrderItem` 关联当前用户生成，重新查询列表、详情和导出即跟随，无需改写订单昵称快照。

用户列表昵称旁铅笔按钮按 `user:nickname` 显隐，弹窗同样校验1–64字符；取消或昵称未改变时前端不请求。用户列表去掉ID列、订单「用户」单元格仅展示手机号和昵称；响应中的 `id`/`userId`、ID筛选、详情关联、订单XLSX用户ID列继续保留。以上为当前前端与Mock契约，真实用户服务同步待联调。

### 会员到期状态口径（2026-11-19 当前分列）
| 值 | 状态标签 | 配色 | 独立到期时间列 |
|---|---|---|---|
| ACTIVE | 未到期 | success（绿） | 有限期限日期 |
| EXPIRED | 已到期 | danger（红） | 有限期限日期 |
| LIFETIME | 长期有效 | primary（蓝） | 长期有效 |
| NONE | 无会员 | info（灰） | `—` |
| UNKNOWN | 期限未知 | warning（橙） | `—` |

用户管理与消耗明细的会员字段使用 `formatMembership` / `MEMBERSHIP_META`；订单仅MEMBERSHIP模式共用会员映射。普通订单由 `formatOrderExpiry` 判为 `ACTIVE/EXPIRED/LIFETIME/INACTIVE/UNKNOWN`（UNKNOWN为缺失/非法期限），其筛选下拉仅四项，不含UNKNOWN；不能将普通订单的未生效等同用户无会员。状态标签不再附日期，时间单列展示。

### GET /users/{id} 详情
```json
{
  "profile": { "id": 1, "nickname": "...", "phone": "...", "email": "...", "registeredAt": "...", "lastLoginAt": "..." },
  "plan": { "planId": 1, "planName": "标准版", "expireAt": "...", "expiryStatus": "ACTIVE", "membership": { "source": "MOCK", "status": "ACTIVE", "expiresAt": "...", "isLifetime": false } },
  "entitlements": [{ "resourceType": "EXPERT", "resourceId": 3, "resourceName": "1688分销选品", "quotaType": "CHAT_COUNT", "quotaLimit": 100, "used": 32 }],
  "orders": { "totalCount": 5, "totalAmount": 897.00, "list": [ /* 最近10条，同订单列表项 */ ] },
  "chatStats": { "conversationCount": 12, "messageCount": 356, "lastChatAt": "..." },
  "loginLogs": [{ "ip": "...", "userAgent": "...", "loginAt": "..." }]
}
```

## 6. 订单管理 /orders

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /orders | order:view | 参数 `orderNo`、`userId`、`status`(PENDING/PAID/CLOSED)、`payChannel`(WECHAT/ALIPAY/OFFLINE)、`start`/`end`、分页 |
| GET | /orders/{id} | order:view | 详情，含支付流水列表 |
| POST | /orders/manual | order:create | `{phone, planId, cycle?, useFirstPurchase?, credits, amount}`；正常用户、启用常规套餐；R6 服务端先验证套餐存在、启用且为常规，再读取套餐 credits（含 0），不信任并忽略传入 credits（为兼容现有 payload 保留字段）；套餐积分非负有限；amount必须为原始有限number、非负且最多两位小数，null/空串/缺失/三位小数422，显式0有效。v21 新增 `cycle`（默认 MONTHLY；YEARLY 须套餐已配置年付周期价，否则 422）与 `useFirstPurchase`（须套餐已配置对应周期/月付基础首购价，否则 422；是否真实首购由交易服务核定，此处按申报记录审计）；年付订单 `durationDays=365`、套餐名追加"（年付）"、备注注明首购价申报；生成Mock PAID/OFFLINE订单及成功流水，`orderCategory=FIRST_PURCHASE`，不代表真实收款、不回写用户会员与积分 |
| POST | /orders/gift | order:create + order:gift（同时） | `{phone,planId,durationMonths,credits,remark}`；启用GIFT，有限1–36整数月（默认ceil(durationDays/30)）、长期0、MEMBERSHIP传null并读会员源；credits非负安全整数；remark为必填特批原因trim后≤200字；金额全0、无支付流水；记录creditBatchType=OPS_EXCEPTION并审计原因/类型，未生成真实积分批次 |
| PUT | /orders/{id}/remark | order:remark | `{remark}` 备注（留痕） |
| GET | /orders/export | order:export | R8：同列表筛选，忽略分页导出全部命中项；Mock 在 `{code:0,msg,data}` 的 data 中返回真正 OOXML XLSX Blob，exportBlob 在 mock 模式解包、真实模式按 responseType=blob 接收；前端下载 `orders-时间戳.xlsx`，MIME 为 `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`；真实后端待按同一二进制契约实现 |

### 订单项（R9，2026-11-05）

用户于 2026-11-05 确认「跟随会员有效期」：会员续费赠送继续有效，到期失效。仅本仓库后台实现，独立前台未改。

- 套餐 `durationMode: LIFETIME | CUSTOM_DAYS | MEMBERSHIP` 独立保存、白名单校验、进入版本快照及恢复字段；旧数据缺失模式按 `durationDays===0` 归一 LIFETIME，否则 CUSTOM_DAYS。LIFETIME 存 0 天，CUSTOM_DAYS 为正整数天，MEMBERSHIP 清空 durationDays，仅 GIFT 可用，NORMAL 传会员模式返回 422。恢复旧快照显式归一模式并清理当前值，禁止会员残留。
- 新订单显式记录 durationMode；会员模式 `durationMonths=null`（不能用 0），不存固定 expiresAt。赠送创建锁定「会员期内有效」，不显示 1–36 月，不允许客户端填写会员到期；服务端由套餐确定模式，忽略客户端 mode/到期字段。NONE/EXPIRED/UNKNOWN 用户拒绝 422，ACTIVE/LIFETIME 可创建。
- 当前唯一来源是 `readMockMembership`，只读取持久化 `MockUser.membershipExpireAt:string|null`、`membershipIsLifetime` 和明确付费计划，标准返回 `membership:{source:'MOCK',status:ACTIVE|EXPIRED|NONE|LIFETIME|UNKNOWN,expiresAt:string|null,isLifetime:boolean}`。用户列表/详情 expireAt 同源。v17 仅缺失期限字段时按旧注册+1年口径一次性补值：历史演示回填非真实权益；保留已有字段（含 null）与早期显式 mockMembership，不重置数据。读取时不再推算注册日期。免费版 null 是 NONE，付费版 null 是 UNKNOWN；终身需显式标记，不因 null 推断，无内置真实终身会员来源。真实会员服务、续费、退款及积分回收均未接入；mock 验证直接更新该单一记录。C端配置仅透传，会员模式消费未接入。
- MEMBERSHIP 订单每次列表/详情/导出经 toOrderItem 动态读取当前会员源并返回 expiresAt 与 membership；模拟源到期改变后再次查询即跟随，不把创建时会员有效期固定成订单历史。前端 format 仅消费标准返回值。ACTIVE 到期前未到期N天；EXPIRED 已到期N天；NONE 会员已失效/—；UNKNOWN —；长期会员显示「会员期内有效（长期会员）」，不作为赠送独立永久有效。XLSX 与列表/详情共用解析；历史到期补值跳过 MEMBERSHIP。
- 保留创建不回写用户权益边界；此链路仅已完成模拟源驱动的运行验证，真实会员联调仍待接入。以下固定时长规则仅适用于非 MEMBERSHIP 订单。
`{id, orderNo, userId, phone, wechatNickname, registeredAt?:string, planId, planName, source, amount, goodsAmount, discountAmount, remainingCredits, durationMode?, durationMonths:number|null, durationDays?, expiresAt?, membership?, last7DaysUsage, payChannel, status, remark, paidAt, createdAt}`；详情另含 `transactions[]`。来源 `ONLINE/MANUAL/GIFT`。退款接口、退款权限及退款状态已移除；状态仅待支付/已支付/已关闭。

- `registeredAt?:string` 由 `userId` 关联当前用户注册时间（类型为可选字符串），用户或字段缺失显示 `—`；不是订单创建时间，也不是注册时间快照。`phone`、`wechatNickname` 同样由 `userId` 关联当前用户信息；手机号按当前用户完整演示号码返回，用户查无时手机号 `—`、昵称 `-`；不保存订单手机号/昵称快照。列表「用户」单元格只显示手机号和昵称，不追加ID；`userId` 仍用于关联、筛选、详情和XLSX导出。昵称经用户接口修改后，重新查询订单即可更新。
- `expiresAt` 为订单级明确到期时间（`yyyy-MM-dd HH:mm:ss`，dayjs 同现有时间约定解析），长期有效明确为 `null`；可选以兼容旧接口，缺失或非法值显示 `—`，不可据此推断长期有效。`durationDays` 为新手工订单创建时套餐精确天数快照，不随套餐变更。
- 时长展示优先精确 `durationDays`（如1天显示1天），仅旧无天数快照时回退月数；赠送自定义默认月数按 `ceil(durationDays/30)`，不向下取整。新手工订单：以 `paidAt + durationDays 天` 计算 `expiresAt`，不先转换月数；套餐 0 天为长期有效。新赠送订单：以 `paidAt + 用户实际选择的 durationMonths 日历月` 计算，月底按目标月份末日收敛；长期有效固定 0 月、`expiresAt=null`。
- PAID 且明确长期标记（0 月或 0 天）并且 `expiresAt=null`：到期状态/时间均为「长期有效」。PENDING/CLOSED：状态「未生效」、时间 `—`。PAID 有限到期：`now < expiresAt` 显示「未到期 ceil((expiresAt-now)/86400000)天」，否则「已到期 ceil((now-expiresAt)/86400000)天」；相等为已到期 0 天。
- 列表/详情/XLSX 共用 `formatOrderExpiry` 与 `formatOrderDuration`；页面单一时钟每分钟只刷新当前返回值的倒计时，并在卸载时清理。会员记录变动后须重新查询列表或重开详情取得最新期限；XLSX 每次请求动态读取会员源，一次导出固定同一个 now。长期订单月份必须传 0，null 不转换成 0。2026-11-19页面列序：用户→商品→状态→订单来源→购买动作→注册时间→下单时间（可选）→到期状态→到期时间→支付渠道（可选）→支付时间（可选）→应付/成交金额→剩余积分/套餐时长/近7日消耗/商品金额/优惠金额/备注（均可选）→订单号→操作。注册时间、到期状态、到期时间固定展示，状态仅标签；支付渠道有可选列，订单号紧邻操作前。此为当前列表顺序，详情/XLSX不受列设置影响，导出列序独立。普通订单内部五态 `ACTIVE/EXPIRED/LIFETIME/INACTIVE/UNKNOWN`，筛选下拉四项排除UNKNOWN；仅MEMBERSHIP订单按会员五态展示。
- XLSX 单表「订单列表」表头及顺序：订单号、用户ID、用户手机号、微信昵称、套餐、订单来源、到期状态、剩余积分、套餐时长、近7日消耗、商品金额、优惠金额、实付金额、状态、支付时间、下单时间、到期时间、支付渠道、备注。订单号/手机号及用户输入以字符串单元格存储（保留前导零、中文、逗号、换行和公式样式原文，不生成公式）；用户ID、剩余积分、近7日消耗为整数（`0`），商品/优惠/实付金额为数值两位小数（`#,##0.00`）。支付/下单/有限到期时间使用完整 `yyyy-mm-dd hh:mm:ss` 文本（`@`），缺失/非法为 `—`，长期有效保持原语义，日期列宽 25，避免窄日期列出现 `####`。R8 通过 `src/utils/excel.ts` 按需加载 ExcelJS：绿色 `#00A83E` 表头、白字加粗微软雅黑、白/浅绿 `#E9F7EE` 斑马纹、`#BFE7CB` 细边框、26 表头行高，正文按内容调整行高；订单号宽 28、手机号 18、备注 40 并换行，冻结首行与全数据范围自动筛选；零行仍有完整表头；权限不足返回 403，不生成文件。
- Mock v17 非破坏性幂等补齐：仅对无自有 `expiresAt` 字段的历史订单回填，保留现存值（包括 null/非法值）；历史仅月数时用历史 `paidAt + durationMonths 日历月` 作演示回填，不读当前套餐覆盖历史；无有效支付时间或时长保持缺失。新种子同样含订单到期字段。
- 创建订单与审计已实现；订单到期展示不代表用户权益发放，手工/赠送仍不回写用户套餐、用户到期时间或积分权益（TC-39）。独立前台订单仍为原演示能力。

---

## 7. P1/P2 配置公共约定（v0.8 源码核对）

- **候选校验后提交**：save 在独立候选对象中归一字段并完成数值/枚举、引用、默认专家关系和版本名唯一性校验，全部通过后才同步修改业务对象、默认关系、工具、历史和审计。重复版本名422不改变上述内容。这是 Mock 内存提交路径，不承诺真实数据库事务，也不承诺 localStorage 配额写入失败自动回滚。
- **自动保存例外**：专家/技能 `skipVersion:true` 仍更新配置版本及保存状态，但不新增发布历史。前端只确认 sentSnapshot；在途继续输入保持 dirty 并排队，发布/恢复等待协调在途保存，编辑会话防换对象串写。新建首次发布后才自动保存。
- **完整恢复**：白名单字段按快照覆盖，缺失可选字段清除/归一；专家包含 scenarioId、技能包含 visibility。旧套餐缺durationMode按天数归一，GIFT固定price/credits=0、grantMode=ONCE、creditExpiry=NEVER并清首购价/周期/有效天数。套餐code创建后不可改，更新/恢复改码422；无效引用拒绝。恢复生成新版本，沿统一保存约束。
- **MCP工具恢复**：新快照包含 `tools:[{id,serverId,name,enabled,source?,method?,path?,summary?}]`，保留稳定ID、定义与启用状态；工具启停/发现生成版本，恢复前校验工具及工具裁剪/权益引用。非当前旧历史缺tools返回409「该历史版本缺少工具快照，无法完整恢复」；仅当前版本缺tools可从现存工具准确补齐基线，不能推断更早未知状态。
- **定价与删除**：`billingCycles:[]`明确清空旧周期，省略保留；启用周期必须填正常价，0与空分开，首购显式0保留，基础首购null清除，划线价大于正常价。套餐删除除用户/订单外，还检查专家/技能/MCP/知识库的PLAN可见范围引用，命中409。
- **刷新边界**：refresh只更新Mock应用状态，workspace当前直接读取配置；不代表生产运行时加载、独立前台已消费或真实交易报价已更新。

- 套餐读写权限分别为 `plan:view` / `plan:edit`；专家 `expert:view` / `expert:edit`；技能 `skill:view` / `skill:edit`；MCP `mcp:view` / `mcp:edit`。旧 `plan:manage` 保留为历史权限，不授予新增接口访问。所有 mock handler 均再次校验权限。
- 配置公共返回字段：`id,code,name,status,version,updatedAt,refreshStatus(PENDING/APPLIED/FAILED),appliedVersion,refreshMessage`。保存成功版本加一，进入 PENDING；`POST /{plans|experts|skills|mcp/servers}/{id}/refresh` 刷新当前版本，失败后同接口重试。Mock 请求可带 `{simulateFailure:true}` 模拟失败；真实请求不带此字段。APPLIED 仅在返回版本一致时生效，Mock 不代表 AgentScope 已接入。
- 四类配置均支持 GET 列表（数组）、GET /{id}、POST 新建、PUT /{id}、PUT /{id}/status `{status}`、DELETE /{id}。DELETE 被套餐权益、个体权益、专家绑定、默认专家、历史订单/会话引用时返回409。
- POST/PUT 返回保存后配置；仅允许业务字段，客户端不能修改 version / appliedVersion。
- 套餐写入 `code,name,price`（非负元，两位小数）、`durationMode`、`durationDays`、`status,entitlements`；R9 模式及兼容规则见订单项：MEMBERSHIP仅GIFT且清空天数，LIFETIME存0，CUSTOM_DAYS正整数；列表附 `salesCount`（已支付订单数）。
- 权益数组每项为 `{resourceType:EXPERT|SKILL|MCP_TOOL,resourceId,quotaType:CHAT_COUNT|SKILL_CALL,quotaLimit,quotaPeriod:DAY|MONTH|LIFETIME}`。专家使用 CHAT_COUNT，其余 SKILL_CALL；限额为非负整数，0 禁用；DAY / MONTH 按 Asia/Shanghai 自然日 / 自然月重置，LIFETIME 终身累计。资源不能重复，必须存在。个体覆盖优先于套餐，删除覆盖恢复继承。旧 Mock 权益增量迁移为 MONTH，不清空P0数据。当前仅管理配置，不执行真实配额扣减。
- `GET /entitlement-resources` 返回上述权益资源模板数组，权限为 user:entitlement 或 plan:view / plan:edit 任一。个体权益 PUT 同结构全量覆盖，服务层验证周期和资源，保留已有 used。
- 专家字段（v0.4 助手预设模型，附录 12.1）：`code`（助手 ID，创建后不可改，导入导出与前台 API 标识）、`name`、`description`（能力摘要）、`baseModel`（**v0.5 起存模型管理 `model_config.code`**，如表单只允许选择「启用」模型，选项显示 `名称（code）`；旧数据不在模型表的 base_model 迁移时自动注册为「自定义」模型）、`avatarUrl`、`systemPrompt`、`skillIds[]`（绑定技能）、`mcpServerIds[]`（绑定 MCP/OpenAPI 连接，替代旧 mcpToolIds 的服务层绑定）、`suggestedQuestions[]`（建议问题，非空字符串）、`capabilities`（能力开关对象，仅允许 file_context/file_upload/vision/web_search/image_generation/code_interpreter/terminal/citations/status_updates/memory/builtin_tools/usage，布尔值；v3 旧键 `file` 迁移时映射为 file_context+file_upload）、`tags[]`、`visibility:{type:PUBLIC|PLAN|PRIVATE, planIds[]}`（PLAN 必须携带有效非空套餐；PUBLIC/PRIVATE 服务层清空 planIds）、`isDefault`（默认专家必须启用；`PUT /experts/{id}/default` 原子切换）。旧字段 `intro/modelParams/mcpToolIds` 保留兼容展示，写入不再要求。`GET /experts/{id}/prompt-versions` 与 `POST /experts/{id}/restore-prompt` 为旧提示词版本接口（保留兼容）；新版本历史用 `GET /experts/{id}/versions` + `POST /experts/{id}/restore`（全量快照恢复，恢复生成新版本）。
- 技能字段（v0.4 SKILL.md 内容模型，附录 12.2）：`description`（触发意图，必填）、`content`（SKILL.md Markdown 正文，必填；建议按 触发条件/不适用范围/参数契约/执行步骤/结果校验/输出约定/异常边界 分节）、`files:[{name,content,encoding?,mime?}]`（附属文件，名称不重复；v35 起图片等二进制附件以 `encoding:"base64"` + `mime` 携带，`content` 为 base64 文本；`encoding` 仅允许 `utf8`/`base64`，单个文件内容上限 4MB）；旧 `paramSchema/execConfig` 降级为**可选高级字段**（留空不修改，填写须为 JSON 对象，兼容旧执行模型）。`GET /skills/{id}/versions` 返回已保留的发布快照（skipVersion自动保存不新增历史），`POST /skills/{id}/restore {version,note?}` 恢复生成新版本。被专家引用时停用/删除须传 `confirmReferences:true`（否则 `409` 并透出引用方清单）。`POST /skills/{id}/clone` 克隆为停用副本（code 加 `_copy` 后缀，需 skill:clone）。技能导出需 skill:export；**专家导出要求 `expert:export`，导入要求 `expert:edit`**，导出为独立权限点（技能克隆/导出为 v4 新增权限点，超管全量、运营增量授予）。
- MCP 字段（v0.4 双类型连接模型，附录 12.3）：`connType:MCP|OpenAPI`、`endpoint`、`path`（MCP 默认 `/mcp`；API 可选 `/openapi.json` 仅作来源记录，不自动请求）、`transport:STREAMABLE_HTTP|SSE|STDIO`（仅 MCP 类型，HTTP 旧值迁移为 STREAMABLE_HTTP）、`command/args[]`（仅 STDIO）、`authConfig:{type:NONE|BEARER|API_KEY|HEADER, headerName?, credential?}`（凭据掩码 `******` 回显，写入掩码或同类型留空保留凭据）、`toolFilter[]`（工具名过滤清单，工具发现落库时生效）、`apiOperations[]`（API 接口导入的结构化方法/路径/名称/摘要，进入版本快照及历史恢复）。`POST /mcp/servers/{id}/test-connection` 连接测试（Mock 规则：启用 + HTTPS + 鉴权完整即 HEALTHY），返回 `{healthStatus,healthDetail,lastHealthAt}` 并落库健康字段。删除被专家绑定时 `409` 拒绝（硬拦截，不提供确认通道）。
- **平台维度（v0.5，专家/技能/MCP 通用）**：`platforms` 为多选 JSON 数组，枚举 `1688 | OZON | AMAZON | TEMU`（AMAZON 显示「亚马逊」），**至少一个**，表单必填，非法值/空数组 `422`。列表支持平台多选筛选（命中任一所选平台即显示）与平台标签列；无单值「通用」（覆盖全平台=多选全部）。兼容回填：载荷未携带 `platforms` 时按旧单值 `platform` 映射（旧 `ALL`→全平台），否则按 code 关键词推断（ozon→OZON、amazon/亚马逊→AMAZON、temu→TEMU，否则 `['1688']`）。
- **版本名称与确认框（v0.5）**：专家/技能/MCP 保存（发布）与版本恢复均走「版本确认框」——`versionName`（默认按当前时间 `yyyyMMddHHmmss` 自动生成，可修改，≤64 字符）+ 可选 `note`（变更说明）；确认后才写库、`version+1` 并生成快照。版本历史条目含 `{version, versionName, operator, note, createdAt, snapshot}`，前端列表展示版本名称/版本号/变更说明/操作人/时间。恢复时新版本名默认「恢复自 <源版本名>」（源版本无名称则 `v{N}`）。**MCP 快照历史（v0.5 补齐）**：`GET /mcp/servers/{id}/versions`（mcp:view）+ `POST /mcp/servers/{id}/restore {version, versionName?, note?}`（mcp:edit），快照含连接配置（connType/endpoint/path/transport/authConfig）、工具过滤（toolFilter）及完整tools列表（旧缺快照的拒绝条件见本节开头），支持历史/差异/恢复。存量 v4 快照迁移时按其时间戳回填 versionName（幂等）。
- `GET /mcp/tools` 返回 `[{id,serverId,name,enabled,source?,method?,path?,summary?}]`，需 mcp:view。工具启停需 mcp:edit，更新所属服务版本；发现工具返回数组，健康检查返回服务配置。OpenAPI 类型支持从本地 OpenAPI 3.x JSON 的 `paths` 解析操作，或手工录入接口方法、路径、名称，作为 `apiOperations:[{name,method,path,summary?}]` 保存（至少一项，名称和方法+路径不可重复），不存文件原文；发现工具按该数组同步，重复发现不重复创建，移除定义后旧工具停用。MCP 类型继续返回按服务编码预置的平台示例工具；`toolFilter` 限定同步范围。Mock 不调用远端 API/MCP，连接测试与健康检查也不发网络请求；真实模式需要服务端实现同一契约后才可使用。
- 对话列表返回 `{total,list:[{id,userId,expertId,expertName,summary,messageCount,createdAt,deletedAt,deleteReason}]}`；额外筛选 `deleted` 省略=未删除、true=已删除、all=全部。消息 `{role,content,createdAt}` 数组始终去除凭据及联系方式，GET 每次记 `chat.messages.view`。DELETE 请求体 `{reason}` 必填；`POST /chats/{id}/restore` 独立权限 chat:restore。导出 format=json|xlsx，需独立 chat:export，不隐式授予 chat:view；具体响应见第11节，其他格式422。消息/标题/摘要/分析/报告/导出统一脱敏，HTML文本再转义。
- 审计 beforeJson/afterJson 由服务层递归移除 token/password/secret/credential/authorization/authConfig、提示词与消息正文；联系方式及文本凭据脱敏。配置保存/恢复的 afterJson 额外携带 `platforms` 与本次 `versionName`。前端只展示脱敏diff，不接收原始凭据。已有Mock审计同样迁移清理。
- `GET /dashboard` 需要 dashboard:view，返回 `{source,userTotal,userToday,orderTotal,revenueTotal,chatTotal,expertTotal,skillTotal,serverTotal,trend:[{date,users,orders,chats}]}`；revenueTotal为PAID订单金额合计（并非净收入），趋势为近7天本地现存记录。真实模式只请求真实API，失败不回退Mock。
- 超管拥有所有新权限；客服仅获得对话查看（不含删除、恢复、导出）；只读不具 chat:view 或配置编辑。P0已有用户/订单权限保留。localStorage沿用 leidaai-admin-demo-v1，当前schema版本33增量迁移（历史v5补platforms/versionName/模型注册表，v19迁移三档同功能、注册100、包赠分0及规则标记，v33补运营昵称编辑权限；旧规则存legacyRuleSettings，保留历史订单/版本）。
- 保存请求可携带可选 `note`（变更说明，写入专家/技能版本历史与审计）；`POST /experts/import`、`POST /skills/import` 直接以导出 JSON 作为请求体（code 冲突返回 `409`）；`GET /experts/{id}/export`、`GET /skills/{id}/export` 返回 `{filename,content}`，导出内容剥离 id/version/刷新状态等运行时字段，**包含 `platforms` 与当前版本 `versionName`（导入时随载荷进入版本历史）**，凭据与提示词按审计策略脱敏。

### 技能六项展示字段（2026-11-19）

`POST /skills`、`PUT /skills/{id}`（skill:edit）保存并返回下列字段；它们进入配置及发布快照、完整版本恢复，与技能包 `content/files` 分别保存。

| 字段 | 编辑器名称/类型 | 前端限制与归一 | Mock接口校验边界 |
|---|---|---|---|
| `titleHtml` | 技能标题，富文本字符串 | UI上限200字符，缺省空串 | 传入须为string |
| `description` | 技能简介，普通文本字符串 | UI上限300字符，缺省空串 | 仍按技能必填描述规则校验 |
| `introduction` | 技能介绍，富文本字符串 | UI上限2000字符，缺省空串 | 传入须为string |
| `greeting` | 技能开场白，富文本字符串 | UI上限500字符，缺省空串 | 传入须为string |
| `coreAbilities` | 核心能力，字符串数组 | 可增删，缺省 `[]`，保存逐项trim去空 | 须为数组且各元素为string |
| `referencePrompts` | 参考提示词，Markdown 富文本条目的字符串数组 | 可增删，缺省 `[]`，保存逐项trim去空 | 须为数组且各元素为string |

200/300/2000/500为编辑器字符上限，不能据此声明Mock接口强制相同最大长度。自动保存沿用skipVersion规则，不新增发布历史；正式发布将六字段写入快照，恢复按完整字段白名单覆盖，旧缺项归一。验收须覆盖六字段修改后保存重开回显、数组增删与空白项去除、发布快照及历史恢复回退（含旧缺项）；界面回显不代表真实技能执行或前台已消费。

### 技能介绍附件与共享文件服务

技能 `POST /skills`、`PUT /skills/{id}`（`skill:edit`）新增保存字段 `skillIntroductionFiles?: IntroFileMeta[]`，与 `titleHtml/introduction/greeting/coreAbilities/referencePrompts` 等技能展示字段一同保存并进入版本快照、恢复；专家介绍附件使用独立字段 `introductionFiles`。技能包执行文件仍为 `files:[{name,content,encoding?,mime?}]`，介绍附件不加入该数组及技能包ZIP。

`IntroFileMeta={id:string,name:string,type:string,size:number,uploadedAt:string,url?:string}`。技能Mock保存时校验数组、每项非空字符串ID/名称、字符串类型、有限非负大小且 `size<=10*1024*1024`，无效返回422「技能介绍附件元数据无效（单文件不得超过 10MB）」。客户端上传也校验同一单文件10MB上限，选择器接受 `image/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv`；该选择器声明不等于后端已做实体格式验证。

| 模式 / 操作 | 路径与载荷 | 当前实现 |
|---|---|---|
| Mock上传 / 读取 | IndexedDB 文件实体，以元数据ID关联 | `uploadIntroFile` 存Blob；元数据随技能配置写localStorage |
| 真实上传 | `POST /files`，FormData字段 `file` | 服务端 data 应返回 `{id:string\|number,name?,type?,size?,uploadedAt?,url?}`；ID须非空且数值有限，客户端统一转字符串，缺有效ID报错且不保存引用；其余元数据缺省采用本地文件值 |
| 真实预览 / 下载 | `GET /files/{encodeURIComponent(id)}` | 按Blob读取并创建临时Object URL；真实文件服务及服务端鉴权待联调，不能从Mock推断已实现 |
| 从技能介绍删除 | 保存新的 `skillIntroductionFiles` 数组 | 仅移除当前引用，不删除IndexedDB/服务端实体；没有技能介绍附件实体删除HTTP接口 |

共享 `FilePreviewDialog`：图片可缩放，PDF内嵌；txt/md/csv按文本分流并最多展示60000字符；xls/xlsx只读首张工作表，首行表头、最多100行数据；docx提取正文段落文字，pptx按幻灯片序号遍历全部页面的段落文字（不还原原排版/图片）；doc/ppt等类型下载兜底。上传与列表删除受 `skill:edit` 控制，只读可预览/下载。编辑器会话变更后丢弃旧上传回包，附件实体可能保留为未引用文件。

验收须覆盖：恰好10MB允许、超过10MB拒绝且无新引用；自动保存/发布/重开/恢复后元数据正确；介绍附件与 `files`/ZIP隔离；同名附件按ID独立读取；csv文本、xls/xlsx首表100行、pptx全部幻灯片及doc/ppt下载行为与本文一致。

## 7. 套餐管理 /plans（P1）

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /plans | plan:view | 全量：`{id, name, price, durationDays, status, salesCount, entitlements[]}` |
| POST | /plans | plan:edit | `{code,name,price,durationDays,status,entitlements}` |
| PUT | /plans/{id} | plan:edit | 基本信息（version +1） |
| PUT | /plans/{id}/status | plan:edit | 上下架；`{status}` |
| PUT | /plans/{id}/entitlements | plan:edit | 权益全量覆盖；quotaPeriod 必填 |
| DELETE | /plans/{id} | plan:edit | 用户、订单或专家/技能/MCP/知识库PLAN可见范围引用时409 |
| POST | /plans/{id}/refresh | plan:edit | 刷新/重试配置版本 |

## 8. 专家 /experts（P1；v0.4 助手预设）

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /experts | expert:view | 列表（含 tags/visibility/boundSkillCount/boundMcpCount/isDefault/version）；参数 `keyword`、`status` |
| GET | /experts/{id} | expert:view | 详情（助手预设全量字段；MCP 凭据类字段掩码） |
| POST | /experts | expert:edit | 新建（code 创建后不可改） |
| PUT | /experts/{id} | expert:edit | 保存（写库 version+1 → 发刷新事件；可选 `note` 进版本历史） |
| PUT | /experts/{id}/status | expert:edit | 启停（启用=上架到前台选择器） |
| PUT | /experts/{id}/default | expert:edit | 统一复用专家save设置默认；目标必须启用，切换取消旧默认并写关联版本/审计；不可直接清除当前默认，恢复也执行同一约束；失败不改变默认关系 |
| GET | /experts/{id}/versions | expert:view | 全量快照版本历史 `[{version,note,createdAt,snapshot}]`（新版本倒序） |
| POST | /experts/{id}/restore | expert:edit | `{version}` 恢复快照并生成新版本；恢复默认专家的停用版本被拒绝 |
| GET | /experts/{id}/export | expert:export | 导出预设 JSON `{filename,content}`（凭据脱敏；独立导出授权） |
| POST | /experts/import | expert:edit | 导入预设 JSON（code 冲突 `409`） |
| GET | /experts/{id}/prompt-versions | expert:view | 旧提示词历史（保留兼容）`[{version,systemPrompt,createdAt}]` |
| POST | /experts/{id}/restore-prompt | expert:edit | 旧接口：仅恢复提示词并生成新版本 |
| POST | /experts/{id}/refresh | expert:edit | 刷新/重试；版本状态见公共约定 |

## 9. 技能 /skills（P1；v0.4 SKILL.md 内容型）

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /skills | skill:view | 列表 + 参数 `keyword`、`status`；附 `boundExpertCount`（由 expert.skillIds 统计）；**v25 附 `agentId`（归属智能体）；v34 起 `agentId` 必填，技能必定归属唯一一个智能体，不再有未归属状态** |
| GET | /agents | skill:view 或 expert:view | **v25 智能体列表** `{id,name,code,description,status,sort}`，按 sort 升序；技能通过 `agentId` 归属智能体（一个技能最多归属一个，各智能体互不关联） |
| POST | /agents | skill:edit | **v26 新增智能体** `{name(必填1~40字), code(必填,2~32位小写字母/数字/短横线且以字母开头), description(≤200), status(0|1), sort}`；编码唯一（重复 422）；返回新建实体 |
| PUT | /agents/{id} | skill:edit | **v26 修改智能体** `{name?, description?, status?, sort?}`；`code` 创建后不可改（传入不同值 422）；不存在 404；写审计 agent.update |
| DELETE | /agents/{id} | skill:edit | **v26 删除智能体**；该智能体仍归属技能时 409 并列出技能名，提示先转移至其他智能体或未归属；不存在 404；写审计 agent.delete |
| GET | /skills/{id} | skill:view | 详情（description/content/files；paramSchema/execConfig 为可选高级字段，兼容保留） |
| POST | /skills | skill:edit | 新建 |
| PUT | /skills/{id} | skill:edit | 保存（版本更新；发布写快照，skipVersion自动保存不新增历史；可选note） |
| PUT | /skills/{id}/status | skill:edit | 启停；被专家引用时须 `confirmReferences:true`，否则 `409` |
| DELETE | /skills/{id} | skill:edit | 同上；确认后自动解除专家绑定并删除 |
| GET | /skills/{id}/versions | skill:view | SKILL.md 快照历史 `[{version,note,createdAt,snapshot}]` |
| POST | /skills/{id}/restore | skill:edit | `{version,note?}` 恢复生成新版本 |
| POST | /skills/{id}/clone | skill:clone | 克隆为停用副本（`_copy` 后缀） |
| GET | /skills/{id}/export | skill:export | 导出 JSON |
| POST | /skills/import | skill:edit | 导入 JSON（code 冲突 `409`） |
| GET | /skills/{id}/stats | skill:view | 调用统计（近7/30天次数、成功率、数据来源） |
| POST | /skills/{id}/refresh | skill:edit | 刷新/重试配置版本 |

## 10. MCP /mcp（P1；v0.4 双类型连接）

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /mcp/servers | mcp:view | 列表含 `connType/endpoint/path/toolFilter/healthStatus/lastHealthAt/healthDetail`，鉴权凭据掩码 `******` |
| GET | /mcp/servers/{id} | mcp:view | 详情；credential 仅掩码，编辑留空表示不修改 |
| POST | /mcp/servers | mcp:edit | 登记连接（MCP：transport+endpoint+path 或 STDIO command/args；API：endpoint+至少一个 apiOperations，path 可选），API定义由本地 OpenAPI 3.x JSON 导入或手工录入；不调用外部 API |
| PUT | /mcp/servers/{id} | mcp:edit | 保存（触发刷新事件） |
| PUT | /mcp/servers/{id}/status | mcp:edit | 启停 |
| DELETE | /mcp/servers/{id} | mcp:edit | 被专家绑定时 `409` 拒绝 |
| POST | /mcp/servers/{id}/test-connection | mcp:edit | 连接测试（Mock：仅按启用、HTTPS地址、鉴权完整模拟，不发生 MCP 握手或 OpenAPI schema 解析），结果落库健康字段 |
| POST | /mcp/servers/{id}/discover | mcp:edit | 工具发现：MCP 生成 Mock 示例工具；API 从保存的 apiOperations 同步定义（不请求用户 API）；均受 `toolFilter` 过滤，服务须启用 |
| POST | /mcp/servers/{id}/health-check | mcp:edit | 立即健康检查 |
| PUT | /mcp/tools/{id}/enabled | mcp:edit | `{enabled}` 工具启停，所属服务 version +1 |
| GET | /mcp/tools | mcp:view | 工具列表 |
| POST | /mcp/servers/{id}/refresh | mcp:edit | 刷新/重试配置版本 |

## 11. 对话管理 /chats（P2）

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /chats/expert-options | chat:view | 专家名称/ID筛选选项，不依赖expert:view；前端多选下拉（v22）可搜索、多选、重置 |
| GET | /chats | chat:view | 参数 `userId`、`expertIds`（v22 逗号分隔多专家 ID，命中任一即显示；兼容旧单值 `expertId`）、`keyword`(消息内容全文)、`start`/`end`、分页；返回脱敏摘要 |
| GET | /chats/users | chat:view | 用户聚合列表（一行=一用户+最新对话）。v22 起筛选栏移除会话状态下拉：不传 `deleted` 时返回全部（含已删除，行内展示删除数）；`expertIds` 多选同 /chats；**v23 `phone` 支持顿号/逗号/分号/空格分隔多号片段搜索（任一片段命中即显示该用户）**；传 `scope=user-aggregate` 标记来源（语义占位）。二级 `/chats` 列表仍显式传 `deleted=all` 展示全部并可在行内恢复 |
| GET | /chats/{id}/messages | chat:view | 完整消息流（每次调用记审计） |
| DELETE | /chats/{id} | chat:delete | 软删除，`{reason}` |
| GET | /chats/{id}/export | chat:export | R8 参数 `format=json` 或 `format=xlsx`（默认 json），独立于 chat:view 授权；仅导出目标会话完整脱敏消息并审计，不扩大至跨会话全量；其他格式返回 422 |
| POST | /chats/{id}/restore | chat:restore | 恢复软删除会话 |

- JSON 保留原 `{filename,content}` Mock 描述，真实模式按 Blob 接收。XLSX Mock 在业务包装 data 中返回真正 OOXML Blob；`exportFile` 保留两种响应支持，真实后端待按相同二进制契约实现。下载文件名 `chat-{id}.xlsx`，MIME 与订单 XLSX 相同。
- XLSX 单表「对话消息」，列为角色、消息内容、创建时间，宽度 16/80/25；创建时间为完整秒级文本、缺失/非法为 `—`。与订单复用 R8 统一绿色表头/浅绿斑马纹/细边框/冻结/自动筛选及按内容调整行高；消息保持脱敏结果，以文本写入不生成公式；空消息也有完整表头。保留 chat:export、审计与原目标会话范围；缺权限 403、会话不存在 404。历史跨会话「全量 CSV」待实现；专家/技能 JSON、技能 ZIP 与报告 HTML 不属于表格改造。

## 11.1 消耗明细 /credit-records（v40–v45，后端 Mock）

后台把「一次对话扣了多少积分」拆成可对账的成本账，回答「钱花在哪个模型、哪个第三方接口」。前台只展示总扣分，本组接口仅供后台。

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /credit-records | credit:view | 列表（分页）。参数见下 |
| GET | /credit-records/summary | credit:view | 顶部卡片：记录数、总扣分、总成本、总用户价、毛利率、接口点数、已扣减/免费条数、退回积分、按类型分布 |
| GET | /credit-records/options | credit:view | v44 专家/技能/MCP 服务下拉候选。**v46 改口径**：取专家/技能/MCP 管理模块的**全量配置**（不再从消耗记录反推），每项 `{id,name,usedCount,status}`。`usedCount=0` 表示已配置但暂无消耗，前端淡化显示「无消耗」。此前的反推实现会漏掉「已配置但没有专家引用」的服务（实际 6 个 MCP 服务只显示 4 个），用户选了也永远查不到数据。**v48 扩展**：追加 `platforms`（固定枚举 `{value,label,usedCount}`，不按库内出现与否裁剪）、`scenarios`（来自场景管理，含 `platformId`、`usedCount`）、`agents`（来自智能体管理，含 `usedCount`）；`experts` 补 `platforms`/`scenarioId`，`skills` 补 `platforms`/`scenarioId`/`agentId`，供下拉内二级收窄使用 |
| GET | /credit-records/projects | credit:view | 消耗项目候选（按库内记录去重） |
| GET | /credit-records/{id} | credit:view | 单条详情（含逐笔 breakdown）；不存在返回 404 |

**2026-11-19 当前UI（v53）**：日期（默认近30天）、专家/技能/MCP服务三组多选、消耗内容关键词、多手机号；平台/场景/智能体三个独立主筛选已删除。专家下拉的平台/场景、技能下拉的智能体/平台/场景芯片仍只收窄候选，点击芯片本身不向列表添加筛选条件。`/options` 仍返回全量配置及维度元数据，`usedCount=0` 候选显示「无消耗」。

当前列表列序：手机号、微信昵称、套餐、到期状态、到期时间（前五个独立列）→消耗项目→消耗内容→消耗时间→状态→算力变更→成本价→用户价→毛利→操作。不再使用成员合列或「时间（北京）」旧名；会员状态与日期分列，长期时间列「长期有效」，无会员/未知期限 `—`。

列表查询参数（过滤条件与 `/summary` 共用同一实现，保证卡片与列表口径一致；接口兼容参数不等于当前UI有独立控件）：

| 参数 | 说明 |
|---|---|
| `phone` | 手机号片段搜索，支持顿号/逗号/分号/空格分隔多个，命中任一即保留 |
| `project` | 消耗项目精确匹配 |
| `from` / `to` | `YYYY-MM-DD` 或完整 ISO；**结束日含当日**（内部按 `23:59:59` 处理） |
| `status` | `CHARGED` / `FREE` / `REFUNDED`。v44 起页面不再提供该筛选项，状态仍在列表展示，接口保留 |
| `type` | `LLM_MODEL` / `MCP_TOOL` / `SKILL`，命中该记录任一笔 breakdown 即保留 |
| `expertIds` / `skillIds` / `mcpServerIds` | v44 新增，逗号分隔 ID 列表；**同组内多值为「或」，不同组之间为「与」** |
| `content` | v44 新增，关键词模糊匹配 `content` / `projectName` / `expertName`（忽略大小写） |
| `platforms` | v48 新增，逗号分隔**枚举值**（`1688,OZON,AMAZON,TEMU,TIKTOK,SHOPEE`，注意是枚举而非 ID）；命中该记录 `platforms` 任一即保留；v53当前UI无独立平台主筛选 |
| `scenarioIds` / `agentIds` | v48 新增，逗号分隔 ID 列表；与上面三组同规则，组内「或」、组间「与」；v53当前UI无独立场景/智能体主筛选 |
| `page` / `pageSize` | 默认 1 / 20，pageSize 上限 200 |

记录结构（`CreditRecord`，一条 = 一次对话回合）：

- 主体：`id`、`userId`、`phone`、`wechatNickname`、`chatId`、`projectName`、`content`、`createdAt`、`source`
- 状态与算力：`status`（`CHARGED` 已扣减 / `FREE` 免费 / `REFUNDED` 已退回）、`credits`（用户看到的扣分）、`originalCredits`（免费/退回时保留的原始应扣分，对账用）
- 双口径金额：`cost`（成本价合计，元）、`userPriceTotal`（用户价合计，元）、`grossMargin`（0–1）；免费/退回记录 `userPriceTotal=0`，原值留在 `originalUserPrice`
- v44 维度：`expertId`/`expertName`、`skillIds`/`skillNames`、`mcpServerIds`/`mcpServerNames`（由会话 → 专家 → 绑定技能/服务推导）
- v48 维度：`platforms[]`、`scenarioId`/`scenarioName`、`agentId`/`agentName`。**`platforms` 取该次对话实际执行的渠道**（`task.channelKey` → 平台映射），**不是**专家绑定技能的平台并集——一个专家绑定 7 个技能覆盖 4 个平台时，并集会等于「全部平台」，导致平台筛选形同虚设（v48 首版即此错误）。
- v48 客户维度（列表展示用）：`planName`（用户套餐名快照）、`membershipStatus`（`ACTIVE`/`EXPIRED`/`NONE`/`LIFETIME`/`UNKNOWN`，与用户管理同一 `readMockMembership` 口径）、`membershipExpireAt`（到期 ISO，终身/无会员为 `null`）
- `breakdown[]`：逐笔消耗，字段 `name`、`code`（接口编码）、`type`、`channel`、`basis`（如「3 次 × 5 点 = 15 点」）、`credits`、`costPrice`（成本价）、`userPrice`（用户价）、`grossMargin`、`markup`、`calls`、`pointsPerCall`、`points`
- **三种 breakdown 类型都必须在一条记录里可共存**（v46 补齐）：`MCP_TOOL`（第三方接口，按点数成本）、`LLM_MODEL`（模型 token，按 tokens）、`SKILL`（技能执行，本地编排无第三方成本，`credits=0` 只记录调用次数与技能名）。v46 之前 `SKILL` 从未写入，导致「消耗类型=技能执行」恒返回空、「技能」筛选虽有候选但无法与明细对齐。

计价口径（`admin-frontend/src/utils/credit-pricing.ts`，严格对齐《积分消耗与定价方案 v1》）：

- 每分 **¥0.0049**（¥98 / 20000 分）。用户价 = 扣分 × 0.0049；扣分 = `ceil(成本价 × 加价倍数 ÷ 0.0049)`
- 成本价 = 渠道单位成本 × `pointsPerCall` × `calls`
- 五渠道：亚马逊 Sorftime ¥0.0033/点（10 倍加价 → 1 点 7 分）、云启 OZON/TEMU ¥0.0133/点（27 分）、1688 店雷达 ¥0.0180/点（5 倍 → 18 分）、TK FastMoss ¥0.0878（179 分）、虾皮 ¥0.0999（204 分）
- 亚马逊按 Sorftime 官方逐接口点数：`product_detail`/`product_search` 1 点、`similar_product_feature`/`product_customers_say`/`category_report`/`category_keywords`/`keyword_research`/`seller_search` 5 点、`product_reviews` 10 点、`patent_search_from_keyword` 60 点、`patent_search_from_image` 450 点；云启字典/字段/配额查询 0 点不计费
- 模型：输入 ¥2/百万 tokens（4 分/千）、输出 ¥8/百万（16 分/千），多轮累计后统一向上取整

`db.ts` 中该集合的迁移为**幂等自愈**（判据：存在 `CHARGED` 且 `userPriceTotal>0` 的记录，且 breakdown 带 `costPrice`），不依赖 `storedVersion` 版本号，避免已上线库永不迁移导致用户价全 0。

## 12. 前台工作台只读 API（C 端，附录 12.4）

后台「上架」即前台可用：专家 `status=1` 且通过 visibility 过滤后，出现在 C 端工作台选择器。本组契约与 admin 契约**完全隔离**：

- 基础路径：`/api/v1/workspace`（不走 `/admin/api`、不使用管理端 JWT；真实接入时由 C 端网关按用户 token 鉴权，Mock 中按 `userPlanIds` 查询参数模拟用户套餐）
- 全部只读 GET，响应同样为 `{code,msg,data}` 包装；`code=0` 成功
- 过滤口径：
  - **专家**：`status=1`（上架）且 `visibility=PUBLIC`（全员可见）或 `visibility=PLAN` 且 `planIds` 与用户套餐有交集；`PRIVATE` 一律不返回
  - **技能**：按自身 `status=1`、`visibility=PUBLIC|PLAN|PRIVATE` 及 platform 过滤；PLAN需与模拟用户套餐相交，PRIVATE不返回，不再仅依赖专家可见性。专家详情skillNames复用此过滤；展示许可与专家内部绑定调用许可分开。
  - **MCP**：`status=1` 且被至少一个"对当前用户可见的专家"绑定
- 匿名（未传套餐）仅可见 PUBLIC；历史会话不受下架影响（契约不返回已下架专家的历史绑定）

### GET /api/v1/workspace/experts
参数：`userPlanIds`（逗号分隔的套餐 ID，可省略=匿名）；`platform`（可选，单值 `1688|OZON|AMAZON|TEMU`）：按资源 `platforms` 数组**命中任一即返回**该资源，未传=不过滤，非法值匹配不到资源返回空数组。三个列表端点（experts/skills/mcps）均支持该参数。

```json
// data
[{
  "id": 1, "code": "product-selection-assistant", "name": "1688分销选品",
  "description": "面向 1688 分销场景的选品助手…", "avatarUrl": "",
  "baseModel": "glm-5.3", "platforms": ["1688"], "tags": ["选品", "1688", "分销"],
  "suggestedQuestions": ["帮我分析\"收纳盒\"关键词的竞争度", "…"],
  "capabilities": { "file_context": true, "file_upload": true, "web_search": true, "citations": true },
  "boundSkillCount": 7, "boundMcpCount": 1
}]
```

### GET /api/v1/workspace/experts/{code}
按助手 ID 返回已上架且对该视角可见的专家详情（列表字段 + `skillNames[]`/`mcpNames[]` 绑定名称）；系统提示词全文不下发；未上架/不可见/不存在返回 404。

### GET /api/v1/workspace/skills
参数同上。按技能自身启用、可见性和平台返回（含 `platforms`），与是否被可见专家绑定无关：

```json
[{ "id": 11, "code": "dld-selection-search", "name": "1688选品搜索", "description": "按关键词/类目在 1688 搜索候选商品并返回结构化清单…", "platforms": ["1688"], "boundExpertCount": 1 }]
```

### GET /api/v1/workspace/mcps
参数同上。返回被可见专家绑定的启用连接（不暴露鉴权信息，含 `platforms`）：

```json
[{ "id": 1, "code": "gateway", "name": "聚合网关（OpenAPI）", "connType": "OpenAPI", "endpoint": "https://gateway.example.com", "path": "/openapi.json", "platforms": ["1688", "AMAZON", "TEMU"], "enabledToolCount": 4 }]
```

- 管理端「前台预览」抽屉复用以上三个接口，以普通用户视角展示上架后前台卡片（名称/描述/标签/建议问题/绑定技能），并支持切换模拟用户持有套餐验证 PLAN 过滤与下架即消失；**v0.5 起支持平台页签过滤（1688/Ozon/亚马逊/Temu，对齐 work.html 电商专家库）**，页签经 `?platform=` 查询参数生效（按响应 `platforms` 字段命中任一即显示）
- 预设导出 JSON 可直接导入 OpenWebUI/AgentScope Java，作为运行时接通的过渡手段

---

## 13. 模型管理 /models（v0.5 基础模型注册表）

基础 LLM 模型注册表（`model_config`），专家 `base_model` 由此选择（存 `code`）。权限点：`model:view` / `model:edit`（超管全量、运营增量授予；support/viewer 不授予）。种子示例：GLM-5.3（智谱）、GLM-4.7（智谱）、deepseek-v3（OpenAI兼容）、qwen-max（OpenAI兼容），端点仅示意。

| 方法 | 路径 | 权限点 | 说明 |
|---|---|---|---|
| GET | /models | model:view | 分页列表 `{total, list}`；参数 `keyword`（名称/编码模糊）、`status`、`page`/`pageSize`（默认 1/20，pageSize 上限 100） |
| GET | /models/{id} | model:view | 详情 |
| POST | /models | model:edit | 新建（code 创建后不可改，唯一；重复 `422`） |
| PUT | /models/{id} | model:edit | 保存（不产生版本快照；api_key 留空=不修改） |
| PUT | /models/{id}/status | model:edit | **v24 起前端已下线该能力（模型无启停，一律启用）**；端点按原契约保留兼容旧调用（`{status}` 0\|1），但不再有页面入口 |
| POST | /models/{id}/test | model:edit | 连通测试（**Mock 演示模拟**，不发真实网络请求） |
| POST | /models/probe | model:view | **端点自动发现（v0.7）**：`{baseUrl, apiKey}` → 拉取 OpenAI 兼容端点全部模型；见下方「端点自动发现」 |
| DELETE | /models/{id} | model:edit | 被专家 base_model 引用时 `409` 硬拦截（不提供确认删除通道） |

### 模型字段

```json
{
  "id": 41, "code": "glm-5.3", "modelId": "glm-5.3", "name": "GLM-5.3",
  "provider": "智谱",                                  // 供应商字典：智谱/OpenAI兼容/Anthropic兼容/自定义（可扩展，前端 allow-create）
  "endpoint": "https://open.bigmodel.cn/api/paas/v4",  // 接入地址 base URL，仅示意；须 http(s):// 开头
  "apiKeyMasked": "****1a2b",                          // 掩码回显（****后4位）；明文 apiKey 任何响应永不回显
  "defaultParams": { "temperature": 0.7, "max_tokens": 4096 },  // 默认生成参数 JSON
  "remark": "1688选品助手默认基础模型", "status": 1,
  "createdAt": "2026-10-28T10:00:00.000Z", "updatedAt": "..."
}
```

- `modelId`：供应商原始标识，与内部稳定code分离，合法斜杠等字符原样保留；发现/批量接入按规范化endpoint+modelId去重，内部code冲突加后缀；旧缺modelId回退code，真实调试发送 `model.modelId || model.code`，不发送净化后的内部编码。
- `api_key`：常规列表/详情保存后不回显明文（演示超管reveal-key例外见第15节），列表/详情/编辑仅显示掩码（如 `****abcd`）；保存载荷携带明文 `apiKey` 时更新，留空/未传=不修改。审计 before/after 同样只含掩码。
- `default_params`：JSON 对象（temperature、max_tokens 等），传入须为对象否则 `422`；未传保留原值。
- **连通测试（Mock）**：按 网络可达（HTTPS 地址）/ 认证（已配置 API Key）/ 模型可用（已启用）**三项**演示判定，返回 `{result: SUCCESS|FAILED, detail, latencyMs, testedAt}`；detail 逐项给出 ✓/✗ 并明示「演示模拟，未发起真实网络请求」。
- **事件契约**：模型保存/更新均发布配置变更事件 `type=MODEL`（载荷含 code/version/status）；v24 起无独立启停入口，`/models/{id}/status` 仅保留接口兼容。与 expert/skill/mcp 的 `EXPERT/SKILL/MCP` 变更事件同构；mock 不需真实运行时，契约由后端 AOP 保证。

### 端点自动发现（v0.7：POST /models/probe）

新建模型表单「自动发现」：填接入地址 + API Key 后一键拉取端点全部模型，下拉选中即回填模型编码/显示名（供应商未手动改过时自动置「OpenAI兼容」），替代手工填写模型编码。

请求：

```json
{ "baseUrl": "http://192.168.1.10:8080/v1", "apiKey": "sk-…" }
```

响应：

```json
{
  "models": [{ "id": "glm-5.3", "displayName": "GLM-5.3", "ownedBy": "zhipu" }],
  "resolvedUrl": "http://192.168.1.10:8080/v1/models",
  "via": "proxy"
}
```

- 服务端 `GET {baseUrl}/models`（地址未带 `/v1` 等版本段时回退 `{baseUrl}/v1/models`），解析 OpenAI 兼容 `{data:[{id, ...}]}`；`displayName` 取端点返回的 `display_name`（缺省 `name`，再缺省 `id`）。
- 鉴权：`Authorization: Bearer <apiKey>` 由服务端透传至端点，**Key 不落盘、不入审计**（与 api_key 掩码约定一致）。
- 路径回退顺序先 `{baseUrl}/models` 后 `{baseUrl}/v1/models`；全部失败 `422`，msg 汇总各尝试的错误（区分 CORS 拦截/鉴权失败/非 OpenAI 兼容响应），中文引导。
- 开发环境（Vite）：浏览器经本地代理 `/__llm-proxy/*`（请求头 `x-llm-base-url` 携带目标端点，路径为相对 baseUrl 的剩余部分）转发，绕过浏览器 CORS；生产环境由 Java 后端直接实现本契约（服务端内网调用无 CORS 问题）。

## 14. 平台维度与版本名称字段汇总（v0.5）

- 专家/技能/MCP 列表项与详情均含 `platforms: ['1688'|'OZON'|'AMAZON'|'TEMU', ...]`（至少一个）。平台过滤两个层面：管理端列表的多选筛选为前端对返回数据的过滤（命中任一所选平台即显示）；workspace 三列表支持 `?platform=` 单值查询过滤（任一命中，服务端执行）。
- 版本历史三类资源统一：`GET /{experts|skills|mcp/servers}/{id}/versions`、`POST /{experts|skills|mcp/servers}/{id}/restore`；条目 `{version, versionName, operator, note, createdAt, snapshot}`，恢复生成新版本（新版本名默认「恢复自 <源版本名>」）。

## 15. 专家草稿对话预览 /experts/preview-chat（v0.6：编辑抽屉右侧实时调试）

专家编辑（新建/编辑均可）抽屉右侧提供「对话预览」面板：左侧表单当前**草稿态**（未保存修改：`system_prompt`、`base_model`、`model_params.temperature`、`skill_ids`、`mcp_server_ids`、`capabilities`、`suggested_questions`）对右侧对话**即时生效**——改提示词马上出效果，用于发布前验证角色设定、技能路由与工具绑定。

### POST /experts/preview-chat（expert:view）

请求：

```json
{
  "draft": {
    "name": "1688分销选品", "baseModel": "glm-5.3",
    "systemPrompt": "你是1688分销选品助手，请基于可验证的数据回答…",
    "skillIds": [11, 12], "mcpServerIds": [1],
    "modelParams": { "temperature": 0.7 },
    "capabilities": { "web_search": true },
    "suggestedQuestions": ["帮我分析\"收纳盒\"关键词的竞争度"]
  },
  "sessionId": "preview-1730000000000",
  "message": "帮我分析\"收纳盒\"关键词的竞争度",
  "history": [{ "role": "user", "content": "…" }, { "role": "assistant", "content": "…" }]
}
```

响应：

```json
{
  "reply": "你好，我是1688分销选品助手（草稿配置已生效）。…已加载技能：1688选品搜索…",
  "trace": {
    "matchedSkills": [{ "id": 11, "code": "dld-selection-search", "name": "1688选品搜索" }],
    "toolCalls": [{ "server": "聚合网关（OpenAPI）", "tool": "ali_product_search", "args": { "keyword": "收纳盒", "page_size": 20 } }],
    "model": "glm-5.3",
    "latencyMs": 640
  }
}
```

行为约定（两侧实现需一致）：

- **拒绝生成**：草稿 `base_model` 为空或不在模型注册表时，不生成回复并提示「请先选择基础模型」；
- **技能路由**：`message` 与绑定技能 `name`/`description` 关键词匹配 → `trace.matchedSkills` 命中清单，回复说明「已加载技能：X」；未绑定任何技能时提示「当前专家未配置技能」；
- **工具调用**：命中技能时从绑定 MCP 连接的**已启用工具**中模拟 1–2 次 `toolCalls`（`server`=连接名称、`tool`=工具名、`args`=依据消息关键词生成的示例参数），前端以「工具调用轨迹」折叠展示（el-collapse）；
- **温度元话语**：`model_params.temperature > 1` 时回复附「高温度=更具发散性」提示性元话语；
- **建议问题**：`suggested_questions` 由前端在空会话时渲染为可点击快捷问题（点击即发送），服务端不处理；
- **Mock 演示引擎**：人为延迟 400–900ms（`trace.latencyMs` 同步返回、确定性），回复明确标注「模拟回复（演示引擎）」；回复为基于草稿内容的确定性合理仿真（从 system_prompt 提取角色线索/关键词改变语气与结构），**不假装真实 LLM**。
- **真实模式（生产）**：Java 后端按「模型管理」配置的供应商（OpenAI 兼容格式）代理转发，`temperature` 取草稿 `model_params`；`trace` 中 `matchedSkills`/`toolCalls` 由后端运行时填充（无则为空数组）。

### 真实调用（浏览器直连调试，演示环境，仅超管可见）

- 预览面板「真实调用」开关默认关闭，仅超级管理员角色可见；旁注「浏览器直连，Key 不出本机（演示环境）」。
- 开启后若所选模型（`model_config`）配置了 `endpoint`+`apiKey`，前端直接 `POST {endpoint}/chat/completions`（OpenAI 兼容）：`model=model.modelId || model.code`，`messages=[{role:'system',content:system_prompt(草稿)},...history,{role:'user',content:message}]`，`temperature` 取草稿 `model_params`，`Authorization: Bearer <apiKey>`。
- **开发环境代理兜底（v0.7）**：浏览器直连因 CORS/网络失败（非用户主动超时/中止）时，自动改经 Vite 本地代理 `/__llm-proxy/chat/completions`（请求头 `x-llm-base-url` 携带目标端点）重试一次；生产环境不兜底，仍引导走 Java 后端代理。
- 错误处理（中文引导）：CORS 拦截/网络不可达（建议改用后端代理模式）、`401/403` 鉴权失败（检查模型管理密钥）、20s 超时、非 OpenAI 兼容响应格式；未配置 Key 时仅给引导提示，**不发起外部请求**。
- mock 演示专用：`POST /models/{id}/reveal-key`（权限 `model:view` 且仅超管角色，审计 `model.key.reveal`）返回明文 apiKey 供直连；**生产环境绝不提供该端点**——真实调用一律走 Java 后端代理（Key 不下发浏览器）。mock db 中 apiKey 明文存储（仅本地演示），界面仍仅显示掩码。

## 16. 专家附件文件服务 /files（真实服务待联调）

客户端 `api/files.ts` 真实模式通过 `POST /files` 上传 FormData 文件；响应按通用业务包装解包后必须提供服务端有效 `id:string|number`，可选 `name,type,size,uploadedAt,url`。客户端将ID转字符串并保存为附件引用，缺有效ID即失败，不能生成本地随机ID伪装服务端文件。预览/下载使用 `GET /files/{encodeURIComponent(id)}` 获取Blob。Mock文件实体存IndexedDB，本地ID仅属于演示模式。知识库批量上传捕获选择时uploadTarget，逐文件绑定同一库；切库不串写，成功/失败逐项统计，仅当前库一致时刷新。

## 17. 反馈处理与运营奖励边界

反馈查看 `feedback:view`，采纳/驳回/删除 `feedback:manage`；采纳奖励非负安全整数，处理说明必填，有奖励时作为运营特批原因，保存处理结果与审计。前端详情按ID/请求版本隔离，提交期间禁关闭及重复操作。**当前仅记录rewardCredits，不创建真实账本或OPS_EXCEPTION批次；不等同订单赠送的order:create + order:gift授权，也不能称真实到账。**

## 错误码汇总

| code | 含义 | 前端行为 |
|---|---|---|
| 0 | 成功 | — |
| 401 | 未登录/Token 失效 | 仅当请求会话仍为当前会话时清除并跳登录；旧会话401不影响新登录 |
| 403 | 无权限 | 提示"无权限"，不跳转 |
| 409 | 冲突（如删除被引用资源） | 透出 msg |
| 422 | 参数/业务校验失败 | 表单内展示 msg |
| 423 | 登录锁定 | 登录页展示 msg |
| 500 | 服务异常 | 统一错误提示 |
