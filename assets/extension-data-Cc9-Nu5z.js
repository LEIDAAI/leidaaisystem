import{ac as ue}from"./index-BzPyAISn.js";import{b as Me}from"./chat-time-DrZi5wK8.js";import{e as Ee}from"./static-chat-report-sgeU36L8.js";import{P as ke}from"./config-DLf19M13.js";const S=.0049,Ne=[{key:"amazon",label:"亚马逊 Sorftime",plan:"¥99 档",monthlyCost:99,quota:3e4,unitCost:.0033,markup:10,creditsPerCall:7,margin:1-.0033/(7*S),granularity:"逐工具扣量（1/2/5/10/60/150/450 额度/次）",tools:[{name:"product_detail",label:"产品详情",pointsPerCall:1},{name:"product_search",label:"产品搜索",pointsPerCall:1},{name:"similar_product_feature",label:"相似产品特征",pointsPerCall:5},{name:"product_customers_say",label:"评论 AI 提炼",pointsPerCall:5},{name:"category_report",label:"类目报告",pointsPerCall:5},{name:"category_keywords",label:"类目关键词",pointsPerCall:5},{name:"keyword_research",label:"关键词研究",pointsPerCall:5},{name:"product_reviews",label:"评论抓取",pointsPerCall:10},{name:"seller_search",label:"卖家搜索",pointsPerCall:5},{name:"patent_search_from_keyword",label:"专利检索",pointsPerCall:60},{name:"patent_search_from_image",label:"专利图搜",pointsPerCall:450}]},{key:"yunqi-ozon",label:"云启 OZON",plan:"¥398 档",monthlyCost:398,quota:3e4,unitCost:.0133,markup:10,creditsPerCall:27,margin:1-.0133/(27*S),granularity:"按次扣（不分工具）；字典/字段/额度查询不计次",tools:[{name:"yq_ozon_goods_search",label:"Ozon 商品搜索",pointsPerCall:1},{name:"yq_ozon_goods_detail",label:"Ozon 商品详情",pointsPerCall:1},{name:"yq_ozon_spu_search",label:"Ozon SPU 搜索",pointsPerCall:1},{name:"yq_ozon_spu_detail",label:"Ozon SPU 详情",pointsPerCall:1},{name:"yq_ozon_mall_search",label:"Ozon 店铺搜索",pointsPerCall:1},{name:"yq_ozon_mall_detail",label:"Ozon 店铺详情",pointsPerCall:1},{name:"yq_ozon_market_stat",label:"Ozon 大盘统计",pointsPerCall:1},{name:"yq_ozon_brand_search",label:"Ozon 品牌搜索",pointsPerCall:1},{name:"yq_dict_lookup",label:"字典查询",pointsPerCall:0},{name:"yq_fields_lookup",label:"字段查询",pointsPerCall:0},{name:"yq_quota_status",label:"配额查询",pointsPerCall:0}]},{key:"yunqi-temu",label:"云启 TEMU",plan:"¥398 档（与 OZON 共额度池）",monthlyCost:0,quota:0,unitCost:.0133,markup:10,creditsPerCall:27,margin:1-.0133/(27*S),granularity:"按次扣（不分工具）",tools:[{name:"yq_goods_search",label:"TEMU 商品搜索",pointsPerCall:1},{name:"yq_goods_detail",label:"TEMU 商品详情",pointsPerCall:1},{name:"yq_goods_comment",label:"TEMU 商品评论",pointsPerCall:1},{name:"yq_goods_img_search",label:"TEMU 图搜",pointsPerCall:1},{name:"yq_goods_data",label:"TEMU 商品数据",pointsPerCall:1},{name:"yq_mall_search",label:"TEMU 店铺搜索",pointsPerCall:1},{name:"yq_mall_detail",label:"TEMU 店铺详情",pointsPerCall:1},{name:"yq_brand_search",label:"TEMU 品牌搜索",pointsPerCall:1},{name:"yq_market_semi",label:"TEMU 大盘半托管",pointsPerCall:1},{name:"yq_market_fully",label:"TEMU 大盘全托管",pointsPerCall:1}]},{key:"dld-1688",label:"1688 店雷达",plan:"旗舰年付 ¥2,598",monthlyCost:216.5,quota:12e3,unitCost:.018,markup:5,creditsPerCall:18,margin:1-.018/(18*S),granularity:"按次扣（1 次业务操作 = 1 点）",tools:[{name:"product_search_list",label:"选品库",pointsPerCall:1},{name:"cross_border_product_search_list",label:"跨境选品库",pointsPerCall:1},{name:"product_trend_new_list",label:"趋势新品",pointsPerCall:1},{name:"product_billboard_list",label:"商品榜",pointsPerCall:1},{name:"product_info",label:"商品分析",pointsPerCall:1},{name:"monitor_shop_analysis",label:"店铺分析",pointsPerCall:1},{name:"get_category_info",label:"类目查询",pointsPerCall:1},{name:"image_search",label:"图搜",pointsPerCall:1},{name:"shop_rank_list",label:"店铺榜",pointsPerCall:1},{name:"ali_offer_realtime_detail",label:"属性与证书",pointsPerCall:1},{name:"ali_offer_sku_prices",label:"SKU 价格",pointsPerCall:1},{name:"monitor_shop_add",label:"店铺监控",pointsPerCall:1},{name:"monitor_offer_add",label:"商品监控",pointsPerCall:1},{name:"get_ali_offerRates",label:"评论抓取",pointsPerCall:1},{name:"global_image_search",label:"全网图搜",pointsPerCall:1}]},{key:"fastmoss",label:"TK FastMoss",plan:"Max 首年 ¥439",monthlyCost:439,quota:5e3,unitCost:.0878,markup:10,creditsPerCall:179,margin:1-.0878/(179*S),granularity:"按 credits 扣",tools:[{name:"echotik_video_search",label:"TK 视频搜索",pointsPerCall:1},{name:"echotik_influencer_ranklist",label:"达人榜",pointsPerCall:1},{name:"echotik_live_list",label:"直播榜",pointsPerCall:1}]},{key:"shopee",label:"虾皮 Shopee",plan:"基础 ¥999",monthlyCost:999,quota:1e4,unitCost:.0999,markup:10,creditsPerCall:204,margin:1-.0999/(204*S),granularity:"按次扣",tools:[{name:"shopee_product_search",label:"虾皮商品搜索",pointsPerCall:1},{name:"shopee_shop_search",label:"虾皮店铺搜索",pointsPerCall:1}]}],ve={label:"DeepSeek",inputCostPerMillion:2,outputCostPerMillion:8,markup:10,inputCreditsPerKToken:4,outputCreditsPerKToken:16};function we(e,a,u=1){const i=((a==null?void 0:a.pointsPerCall)??1)*u;return Number((e.unitCost*i).toFixed(6))}function De(e,a,u=1){const i=((a==null?void 0:a.pointsPerCall)??1)*u,A=e.unitCost*i*e.markup/S;return Math.ceil(A)}function xe(e,a){const u=a*S;if(!(u<=0))return 1-e/u}const Le=Object.freeze(Object.defineProperty({__proto__:null,CHANNEL_RULES:Ne,CREDIT_UNIT_PRICE:S,MODEL_RULE:ve,marginOf:xe,toolCostPrice:we,toolCredits:De},Symbol.toStringTag,{value:"Module"})),Ke=["file_context","file_upload","vision","web_search","image_generation","code_interpreter","terminal","citations","status_updates","memory","builtin_tools","usage"],Ve={file_context:"文件上下文",file_upload:"文件上传",vision:"图片理解",web_search:"联网搜索",image_generation:"图像生成",code_interpreter:"代码解释器",terminal:"终端执行",citations:"引用来源",status_updates:"状态推送",memory:"长期记忆",builtin_tools:"内置工具",usage:"用量统计"},Ue={11:[{name:"docs/搜索流程.md",content:`# 搜索流程

1. 解析关键词与类目
2. 分页拉取候选商品
3. 过滤与去重
4. 输出候选清单`},{name:"docs/字段字典.md",content:`# 字段字典

| 字段 | 含义 |
| --- | --- |
| keyword | 搜索关键词 |
| category_id | 1688 类目 ID |
| page_size | 每页条数 |`},{name:"references/类目映射.md",content:`# 类目映射

- 厨房收纳 → 家居日用
- 户外用品 → 运动户外
- 宠物用品 → 宠物生活`},{name:"scripts/export-result.md",content:`# 导出说明

导出 CSV 时按「结论 / 证据 / 风险」三列输出，仅导出结论通过的候选。`}],12:[{name:"docs/价格模型.md",content:`# 价格模型

到手价 = 报价 × (1 − 优惠) + 运费；跨境成本另计。`},{name:"references/竞品口径.md",content:`# 竞品口径

同款以标题核心词 + 规格近似匹配，销量取近 30 天。`}],13:[{name:"docs/分析步骤.md",content:`# 分析步骤

1. 拉取会话内候选
2. 计算关键词竞争度
3. 输出机会与风险清单`}],14:[{name:"docs/解析规则.md",content:`# 解析规则

优先解析 SKU 属性与包装规格，缺失时回退标题关键词。`},{name:"scripts/parse-notes.md",content:`# 解析备注

型号后缀（如 Pro / Max）需单独归一，避免误判为不同 SKU。`}],17:[{name:"docs/报告结构.md",content:`# 报告结构

结论前置 → 章节（市场 / 竞品 / 利润 / 风险）→ 数据来源标注。`},{name:"references/图表规范.md",content:`# 图表规范

所有图表必须标注数据来源与统计口径。`}]};function me(e={}){const a={file_context:!1,file_upload:!1,vision:!1,web_search:!1,image_generation:!1,code_interpreter:!1,terminal:!1,citations:!1,status_updates:!1,memory:!1,builtin_tools:!1,usage:!1};for(const u of Ke)typeof e[u]=="boolean"&&(a[u]=e[u]);return typeof e.file=="boolean"&&(e.file_context===void 0&&(a.file_context=e.file),e.file_upload===void 0&&(a.file_upload=e.file)),a}const $e=`# {技能名称}

## 触发条件
<!-- 描述什么意图/问题应路由到本技能 -->

## 不适用范围
<!-- 明确不处理的场景，防止误路由 -->

## 参数契约
<!-- 输入参数名、类型、必填性与示例 -->

## 执行步骤
<!-- 1. ... 2. ... -->

## 结果校验
<!-- 如何判断执行成功 -->

## 输出约定
<!-- 输出结构与展示格式 -->

## 异常边界
<!-- 超时/失败/部分成功时的行为 -->
`;function ze(e,a){return $e.replace("{技能名称}",e).replace("<!-- 描述什么意图/问题应路由到本技能 -->",a||"（待补充触发意图）")}const Ae="http://192.168.1.10:8080/v1",Ie="sk-demo-internal-gateway";function Pe(){const e=new Date().toISOString();return[{id:41,code:"glm-5.3",name:"GLM-5.3",provider:"OpenAI兼容",endpoint:Ae,apiKey:Ie,defaultParams:{temperature:.7,max_tokens:4096},remark:"1688选品助手默认基础模型（内网演示网关）",status:1,createdAt:e,updatedAt:e},{id:42,code:"glm-4.7",name:"GLM-4.7",provider:"智谱",endpoint:"https://open.bigmodel.cn/api/paas/v4",apiKey:"sk-mock-glm47-3c4d",defaultParams:{temperature:.7,max_tokens:4096},remark:"",status:1,createdAt:e,updatedAt:e},{id:43,code:"deepseek-v3",name:"DeepSeek-V3",provider:"OpenAI兼容",endpoint:"https://api.deepseek.com/v1",apiKey:"sk-mock-ds3-5e6f",defaultParams:{temperature:.5,max_tokens:8192},remark:"OpenAI 兼容接入（端点仅示意）",status:1,createdAt:e,updatedAt:e},{id:44,code:"qwen-max",name:"Qwen-Max",provider:"OpenAI兼容",endpoint:"https://dashscope.aliyuncs.com/compatible-mode/v1",apiKey:"",defaultParams:{temperature:.7,max_tokens:6e3},remark:"OpenAI 兼容接入（端点仅示意）",status:1,createdAt:e,updatedAt:e}]}function Re(e){const a=`${e.code||""} ${e.name||""} ${e.description||""}`.toLowerCase();return/ozon/.test(a)?["OZON"]:/amazon|亚马逊/.test(a)?["AMAZON"]:/temu/.test(a)?["TEMU"]:/tiktok/.test(a)?["TIKTOK"]:/shopee|虾皮/.test(a)?["SHOPEE"]:["1688"]}function Ge(){const e={status:1,version:1,updatedAt:ue().format("YYYY-MM-DD HH:mm:ss"),refreshStatus:"APPLIED",appliedVersion:1,refreshMessage:"Mock 演示配置已生效；未连接 AgentScope"},a=[{...e,id:1,code:"product-selection-assistant",name:"1688分销选品",description:"面向 1688 分销场景的选品助手：关键词分析、竞品监控、类目趋势与利润测算，一键生成选品报告。",avatarUrl:"",baseModel:"glm-5.3",platforms:["1688"],scenarioId:1,systemPrompt:"你是1688分销选品助手，请基于可验证的数据回答。先理解选品意图，再路由到合适技能；调用工具前先确认参数契约；输出结论必须附带数据来源与校验结果。",skillIds:[11,12,13,14,15,16,17],mcpServerIds:[1],mcpToolIds:[21],suggestedQuestions:['帮我分析"收纳盒"关键词的竞争度',"对比近30天竞品价格并测算分销毛利","生成一份厨房收纳类目的选品报告"],capabilities:me({file:!0,web_search:!0,citations:!0}),tags:["选品","1688","分销"],visibility:{type:"PUBLIC",planIds:[]},isDefault:!0,titleHtml:"1688分销选品专家",introduction:"<p>深耕 1688 分销场景的数据选品助手。支持从<b>关键词竞争度</b>、<b>竞品价格监控</b>、<b>类目趋势</b>三个维度完成选品决策，并一键生成选品报告。</p><ul><li>覆盖 1688 全类目榜单与价格带分布</li><li>内置利润测算与分销毛利模型</li><li>输出结论均附带数据来源校验</li></ul>",greeting:"你好！我是 1688 分销选品专家，可以帮你分析关键词、监控竞品、测算利润并生成选品报告。",coreAbilities:["关键词竞争度分析","竞品价格与销量监控","类目趋势洞察","分销利润测算","一键生成选品报告"],referencePrompts:['帮我分析"收纳盒"关键词在1688的竞争度',"对比近30天收纳类目TOP10竞品的价格分布","生成一份厨房收纳类目的月度选品报告"],nextQuestionConfig:{enabled:!0,model:"deepseek-v4.1-flash",mode:"default"}},{...e,id:2,code:"cross-border-selection",name:"跨境电商选品",description:"面向跨境电商（亚马逊/TikTok）场景的选品助手，结合平台榜单与趋势数据。",avatarUrl:"",baseModel:"deepseek-v3",platforms:["AMAZON","TEMU"],scenarioId:4,systemPrompt:"你是跨境电商选品助手，请基于可验证的数据回答，注意不同站点的价格与合规差异。",skillIds:[12,14,16],mcpServerIds:[1,3,4],suggestedQuestions:["美国站家居类目最近什么品好卖？"],capabilities:me({file:!0,vision:!0,web_search:!0}),tags:["选品","跨境"],visibility:{type:"PLAN",planIds:[2,3]},isDefault:!1,titleHtml:"跨境电商选品专家",introduction:"<p>面向<b>亚马逊 / Temu / TikTok</b> 等跨境站点的选品助手，结合平台榜单、广告数据与站点合规差异给出选品建议。</p>",greeting:"你好！我是跨境电商选品专家，告诉我目标站点与类目，我来帮你找品。",coreAbilities:["亚马逊 BSR 榜单解读","Temu 爆款趋势追踪","站点合规与价格差异提示"],referencePrompts:["美国站家居类目最近什么品好卖？","对比亚马逊与Temu同款收纳盒的价格带"],nextQuestionConfig:{enabled:!0,mode:"default"}},{...e,id:3,code:"douyin-selection",name:"抖音带货选品",description:"面向抖音直播/短视频带货的选品助手，结合达人带货榜与内容趋势。",avatarUrl:"",baseModel:"glm-4.7",platforms:["1688","OZON","AMAZON","TEMU"],systemPrompt:"你是抖音带货选品助手，请基于可验证的数据回答，并给出内容选题建议。",skillIds:[12,17],mcpServerIds:[5],suggestedQuestions:["最近什么商品在短视频渠道转化好？"],capabilities:me({vision:!0,status_updates:!0}),tags:["选品","抖音"],visibility:{type:"PLAN",planIds:[3,4]},isDefault:!1,titleHtml:"抖音带货选品专家",introduction:"<p>面向抖音直播/短视频带货的选品助手，结合<b>达人带货榜</b>与<b>内容趋势</b>，给出选品与内容选题双建议。</p>",greeting:"你好！我是抖音带货选品专家，可以帮你分析达人带货榜和内容趋势。",coreAbilities:["达人带货榜分析","爆款视频内容拆解","选品与内容选题联动建议"],referencePrompts:["最近一周美妆类目哪些达人在带货？","帮我拆解一条百万播放的收纳好物视频"],nextQuestionConfig:{enabled:!1,mode:"default"}}],i=[{id:11,code:"dld-selection-search",name:"1688选品搜索",description:"按关键词/类目在 1688 搜索候选商品并返回结构化清单，适用于选品前期调研",content:`# 1688选品搜索

## 触发条件
用户给出品类、关键词或使用场景（如"厨房收纳"），需要寻找候选商品/货源时触发。

## 不适用范围
不做价格趋势解读与利润测算（分别由趋势分析与利润测算技能承接）。

## 参数契约
- keyword: string，必填，搜索关键词
- category_id: string，可选，1688 类目 ID
- page_size: number，可选，默认 20，最大 50

## 执行步骤
1. 调用 ali_product_search 检索候选商品
2. 按销量与复购率预排序，过滤无货源商品
3. 返回前 N 条结构化清单

## 结果校验
每条结果必须包含商品 ID、标题、拿货价、起批量；缺失任一字段则剔除。

## 输出约定
Markdown 表格：商品ID / 标题 / 拿货价 / 起批量 / 销量；结尾附数据来源与检索时间。

## 异常边界
接口超时（>10s）返回部分结果并标注"数据不完整"；无结果时给出放宽关键词的建议。`},{id:12,code:"competitor-price-monitor",name:"竞品价格监控",description:"持续跟踪竞品价格与销量变化，识别异常波动",content:`# 竞品价格监控

## 触发条件
用户需要跟踪指定商品/竞品的价格与销量变化时触发。

## 不适用范围
不负责寻找新商品（由选品搜索承接），不做利润测算。

## 参数契约
- product_ids: string[]，必填，监控商品 ID（≤20 个）
- days: number，可选，回看天数，默认 30

## 执行步骤
1. 按商品 ID 拉取价格/销量时间序列
2. 识别异常波动（单日涨跌 > 15%）并标注

## 结果校验
时间序列需覆盖请求天数的 80% 以上，否则标注"样本不足"。

## 输出约定
每商品一段：当前价 / 区间均价 / 波动摘要；异常波动用【异常】标出。

## 异常边界
单商品失败不影响整批；全部失败时返回错误与建议重试时间。`},{id:13,code:"category-trend-analysis",name:"类目趋势分析",description:"追踪类目大盘趋势与热销榜单变化，发现增量机会",content:`# 类目趋势分析

## 触发条件
用户询问某类目大盘趋势、热销榜单或增量机会时触发。

## 不适用范围
不针对单个商品做分析（见竞品价格监控 / 商品详情解析）。

## 参数契约
- category_id: string，必填，类目 ID
- range: '7d'|'30d'|'90d'，可选，默认 30d

## 执行步骤
1. 拉取类目大盘销量与趋势曲线
2. 叠加热销榜单，识别上升子类目

## 结果校验
趋势点数需与所选区间一致，缺失则标注。

## 输出约定
趋势摘要（3 句内）+ 上升子类目清单表格。

## 异常边界
类目无效时提示最近似类目候选，不臆造数据。`},{id:14,code:"product-detail-parse",name:"商品详情解析",description:"解析商品 SKU、价格带、主图与卖点，输出结构化商品档案",content:`# 商品详情解析

## 触发条件
用户提供 1688 商品链接或 ID，需要结构化商品档案时触发。

## 不适用范围
不做价格趋势与竞品对比。

## 参数契约
- product_id: string，必填，商品 ID 或链接

## 执行步骤
1. 拉取商品详情与 SKU 列表
2. 提炼价格带、主图卖点与资质信息

## 结果校验
SKU 数量 > 0 且含价格，否则视为解析失败。

## 输出约定
商品档案：标题 / 价格带 / SKU 概览 / 卖点 / 风险提示。

## 异常边界
链接失效时提示并请求确认 ID；下架商品标注状态。`},{id:15,code:"shop-rank-analysis",name:"店铺排行分析",description:"分析店铺销量排行与爆款结构，定位对标店铺",content:`# 店铺排行分析

## 触发条件
用户需要定位对标店铺或了解店铺排行时触发。

## 不适用范围
不做商品级分析。

## 参数契约
- category_id: string，必填
- metric: 'sales'|'growth'，可选，默认 sales

## 执行步骤
1. 拉取类目店铺排行
2. 汇总头部店铺爆款结构

## 结果校验
至少返回 5 家有效店铺，否则标注样本不足。

## 输出约定
表格：店铺 / 销量 / 主营类目 / 爆款数；附对标建议一句。

## 异常边界
数据缺失时降级为销量口径并说明。`},{id:16,code:"profit-calc",name:"利润测算",description:"按拿货价、物流与平台费用测算分销毛利与建议售价",content:`# 利润测算

## 触发条件
用户给出拿货价与售价，需要测算分销毛利时触发。

## 不适用范围
不负责选品与比价。

## 参数契约
- cost: number，必填，拿货价（元）
- price: number，必填，预售售价（元）
- shipping: number，可选，物流费（默认按重量估算）

## 执行步骤
1. 计算平台费用（佣金 + 履约）
2. 毛利 = 售价 - 拿货价 - 物流 - 平台费用

## 结果校验
输出必须附计算明细，各项费用可追溯。

## 输出约定
明细表格 + 毛利率与保本售价结论。

## 异常边界
售价低于成本时给出负毛利警示，不隐藏。`},{id:17,code:"selection-report-gen",name:"选品报告生成",description:"汇总各技能结论，生成结构化选品报告",content:`# 选品报告生成

## 触发条件
用户明确要求"生成选品报告"，或已完成多个前置分析需要汇总时触发。

## 不适用范围
不做原始数据采集，只汇总既有结论。

## 参数契约
- topic: string，必填，报告主题
- sections: string[]，可选，指定章节

## 执行步骤
1. 汇总本轮会话中各技能结论
2. 按市场 / 竞品 / 利润 / 风险组织章节

## 结果校验
每个商品结论必须能溯源到前置技能输出，缺失则标注"待补充"。

## 输出约定
结构化 Markdown 报告：结论前置，图表占位符标注数据来源。

## 异常边界
前置数据不足时输出精简版并明示缺口。`}].map(({id:o,code:s,name:k,description:p,content:c})=>({...e,id:o,code:s,name:k,description:p,content:c,files:Ue[o]||[],platforms:{11:["1688"],12:["1688","AMAZON","TEMU"],13:["1688"],14:["1688","AMAZON","TEMU"],15:["1688"],16:["1688","AMAZON","TEMU"],17:["1688","OZON","AMAZON","TEMU"]}[o]||["1688"],scenarioId:{11:1,12:3,13:1,14:1,15:2,16:1,17:1}[o],agentId:{11:1,12:2,13:3,14:1,15:2,16:3,17:1}[o]||1,paramSchema:{type:"object",properties:{keyword:{type:"string"}},required:["keyword"]},execConfig:{handler:"demo",timeoutMs:3e4}})),A=[{...e,id:1,code:"gateway",name:"聚合网关（OpenAPI）",platforms:["1688","AMAZON","TEMU"],connType:"OpenAPI",transport:"STREAMABLE_HTTP",endpoint:"https://gateway.example.com",path:"/openapi.json",authConfig:{type:"BEARER",credential:"MOCK_SECRET_CONFIGURED"},toolFilter:[],healthStatus:"UNKNOWN"},{...e,id:2,code:"dld",name:"有维AI数据（MCP）",platforms:["1688"],connType:"MCP",transport:"STREAMABLE_HTTP",endpoint:"https://dld.example.com",path:"/mcp",authConfig:{type:"NONE"},toolFilter:[],healthStatus:"UNKNOWN"},{...e,id:3,code:"amazon_data",name:"亚马逊数据（MCP）",platforms:["AMAZON"],connType:"MCP",transport:"STREAMABLE_HTTP",endpoint:"https://amazon-data.example.com",path:"/mcp",authConfig:{type:"API_KEY",headerName:"X-Api-Key",credential:"MOCK_SECRET_CONFIGURED"},toolFilter:[],healthStatus:"UNKNOWN"},{...e,id:4,code:"gateway-amazon",name:"亚马逊网关（OpenAPI）",platforms:["AMAZON"],connType:"OpenAPI",transport:"STREAMABLE_HTTP",endpoint:"https://gateway-amazon.example.com",path:"/openapi.json",authConfig:{type:"BEARER",credential:"MOCK_SECRET_CONFIGURED"},toolFilter:[],healthStatus:"UNKNOWN"},{...e,id:5,code:"echotik",name:"EchoTik 达人数据（MCP）",platforms:["1688","OZON","AMAZON","TEMU"],connType:"MCP",transport:"SSE",endpoint:"https://echotik.example.com",path:"/mcp",authConfig:{type:"NONE"},toolFilter:[],healthStatus:"UNKNOWN"},{...e,id:6,code:"gateway-ozon",name:"Ozon 网关（OpenAPI）",platforms:["OZON"],connType:"OpenAPI",transport:"STREAMABLE_HTTP",endpoint:"https://gateway-ozon.example.com",path:"/openapi.json",authConfig:{type:"BEARER",credential:"MOCK_SECRET_CONFIGURED"},toolFilter:[],healthStatus:"UNKNOWN"}],_=[{id:1,name:"分销选品",platformId:"1688",description:"1688 平台分销场景下的选品分析",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:2,name:"供应链对接",platformId:"1688",description:"1688 平台供应商对接与管理",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:3,name:"竞品监控",platformId:"1688",description:"1688 平台竞品价格与销量监控",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:4,name:"亚马逊选品",platformId:"AMAZON",description:"亚马逊平台商品选择与榜单分析",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:5,name:"跨境物流",platformId:"AMAZON",description:"亚马逊跨境物流与仓储管理",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:6,name:"Temu 爆款追踪",platformId:"TEMU",description:"Temu 平台爆款商品趋势追踪",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:7,name:"Ozon 选品",platformId:"OZON",description:"Ozon 平台商品选择与市场分析",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:8,name:"TikTok 带货",platformId:"TIKTOK",description:"TikTok 直播带货选品与内容分析",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:9,name:"Shopee 运营",platformId:"SHOPEE",description:"Shopee 平台店铺运营与商品管理",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}],E=[{id:1,name:"有维AI",code:"youwei",description:"有维AI 自有智能体，默认承载现有选品技能",status:1,sort:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:2,name:"WorkBuddy",code:"workbuddy",description:"WorkBuddy 智能体，技能独立维护",status:1,sort:2,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:3,name:"千问",code:"qwen",description:"千问智能体，技能独立维护",status:1,sort:3,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}],C=[{id:1,name:"1688 选品指南",description:"1688 平台选品策略与最佳实践",platform:"1688",access:"PUBLIC",fileCount:2,status:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:2,name:"跨境电商合规手册",description:"各平台跨境电商合规要求与政策",platform:"AMAZON",access:"PUBLIC",fileCount:2,status:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:3,name:"利润测算模型",description:"分销利润测算公式与案例",platform:"1688",access:"PUBLIC",fileCount:1,status:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:4,name:"竞品分析模板",description:"竞品分析标准模板与方法论",access:"PRIVATE",fileCount:0,status:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},{id:5,name:"TikTok 内容运营指南",description:"TikTok 短视频与直播运营策略",platform:"TIKTOK",access:"PUBLIC",fileCount:1,status:1,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}],I=o=>new Date(Date.now()-o*864e5).toISOString(),l=[{id:71,kbId:1,name:"1688选品核心指标说明.md",size:0,createdAt:I(12),updatedAt:I(3),content:`# 1688 选品核心指标说明

选品决策依赖以下核心指标，结论必须附带数据来源与采集时间。

## 指标定义与健康区间

| 指标 | 含义 | 健康区间 | 说明 |
| --- | --- | --- | --- |
| 竞争度 | 搜索结果数 / 搜索热度比值 | < 0.35 | 越低代表供给缺口越大 |
| 复购率 | 90 天内重复采购买家占比 | > 18% | 分销场景核心指标 |
| 起批量 | 最低起订数量 | ≤ 10 件 | 过高不利于中小分销商 |
| 拿货毛利 | 售价 - 拿货价 - 物流 | > 25% | 低于 15% 建议放弃 |
| 48h 发货率 | 48 小时内发货订单占比 | > 95% | 供应链稳定性指标 |

## 使用约定

1. 竞争度与复购率优先级高于毛利，二者不达标直接淘汰。
2. 数据源以有维AI 1688 接口为准，禁止凭经验臆造。
3. 结论输出时必须列出指标快照表，便于回溯。`},{id:72,kbId:1,name:"2026年Q4厨房收纳类目简报.md",size:0,createdAt:I(6),updatedAt:I(1),content:`# 2026 年 Q4 厨房收纳类目简报

## 类目大盘

Q4 受年终备货驱动，厨房收纳类目销量环比明显增长，抽屉式收纳盒与调料架为两大主力款式。

| 子类目 | 月销量（件） | 环比 | 客单价（元） | 备注 |
| --- | --- | --- | --- | --- |
| 抽屉式收纳盒 | 486,000 | +22.4% | 18.5 | 头部集中在 3-5 家 |
| 调料架 | 312,000 | +15.1% | 12.8 | 不锈钢材质占比上升 |
| 水槽置物架 | 198,000 | +9.7% | 24.0 | 下沉市场增速快 |
| 密封罐套装 | 154,000 | +4.2% | 16.2 | 玻璃材质退货率高 |

## 选品建议

- 优先关注抽屉式收纳盒中「带滚轮」细分款，竞争度低且毛利空间好。
- 密封罐类目注意物流破损风险，建议选择带缓冲包装的供应商。`},{id:73,kbId:2,name:"Ozon realFBS 中国至俄罗斯物流线路摘要.md",size:0,createdAt:I(9),updatedAt:I(2),content:`# Ozon realFBS 中国 → 俄罗斯物流线路摘要

realFBS 模式下卖家自发货，物流线路选择直接影响时效与履约评分。

## 主流线路对比

| 线路 | 时效（天） | 参考运费（元/kg） | 计泡比 | 适用品类 |
| --- | --- | --- | --- | --- |
| 空运专线 | 8-12 | 42.0 | 1:8000 | 高客单、小件 |
| 中俄班列 | 18-25 | 18.5 | 1:6000 | 中等体积常规货 |
| 海外仓补货（海运） | 35-45 | 9.8 | 1:5000 | 大件、备货型 |
| 卡航专线 | 14-20 | 22.0 | 1:7000 | 平衡时效与成本 |

## 履约要求

1. realFBS 订单须在 48 小时内交付物流，超时影响店铺评分。
2. 每单需附俄语报关信息，品名与申报价值保持一致。
3. 空运线路禁止含电池、液体类商品。`},{id:74,kbId:2,name:"跨境电商合规检查清单.md",size:0,createdAt:I(20),updatedAt:I(20),content:`# 跨境电商合规检查清单

上架与发货前逐项核对，任一项不通过即暂停流程。

| 检查项 | 适用平台 | 要求 | 责任角色 |
| --- | --- | --- | --- |
| CE / EAC 认证 | Ozon、亚马逊欧站 | 按品类提供证书扫描件 | 供应商 |
| 商品标签双语化 | 全平台 | 俄语/英语必填字段完整 | 运营 |
| 知识产权排查 | 全平台 | 商标与外观专利检索无风险 | 法务 |
| 申报价值一致性 | 全平台 | 报关价与售价逻辑自洽 | 物流 |
| 禁限售词检查 | TikTok、Temu | 标题与详情过滤敏感词 | 运营 |`},{id:75,kbId:3,name:"分销毛利测算公式与示例.md",size:0,createdAt:I(30),updatedAt:I(5),content:`# 分销毛利测算公式与示例

## 公式

> 毛利 = 售价 − 拿货价 − 物流费 − 平台费用（佣金 + 履约）

## 测算示例

| 案例 | 拿货价（元） | 售价（元） | 物流（元） | 平台费用（元） | 毛利（元） | 毛利率 |
| --- | --- | --- | --- | --- | --- | --- |
| 收纳盒 A | 6.8 | 29.9 | 4.5 | 3.6 | 15.0 | 50.2% |
| 调料架 B | 11.2 | 39.9 | 7.8 | 4.8 | 16.1 | 40.4% |
| 密封罐 C | 9.5 | 35.0 | 9.2 | 4.2 | 12.1 | 34.6% |

## 结论约定

毛利率低于 15% 的案例必须输出负向警示，不得隐藏或四舍五入掩盖。`},{id:76,kbId:5,name:"TikTok 爆款视频结构模板.md",size:0,createdAt:I(15),updatedAt:I(15),content:`# TikTok 爆款视频结构模板

## 三段式结构

1. **0-3s 钩子**：痛点提问或效果冲击画面，决定完播率。
2. **3-20s 演示**：产品使用前后对比，字幕同步卖点。
3. **20-30s 转化**：引导点击购物车，附促销信息。

## 钩子类型参考

| 钩子类型 | 示例开场 | 适用场景 |
| --- | --- | --- |
| 痛点提问 | 「厨房永远乱？三秒搞定」 | 家居收纳 |
| 效果冲击 | 使用后 vs 使用前对比 | 清洁、整理 |
| 悬念揭秘 | 「主播们都不说的拿货渠道」 | 分销带货 |
| 数据背书 | 「月销 10 万件的秘密」 | 爆款复刻 |`}],N=["全部 AI 专家与技能","全平台商品分析","数据报表导出","批量选品与监控"],n=[{sort:1,tagline:"每月 1 万 AI 积分",features:[...N],billingCycles:[{cycle:"MONTHLY",price:99},{cycle:"YEARLY",price:990}]},{sort:2,badge:"最受欢迎",tagline:"每月 3 万 AI 积分",features:[...N],billingCycles:[{cycle:"MONTHLY",price:299},{cycle:"YEARLY",price:2990}]},{sort:3,tagline:"每月 10 万 AI 积分",features:[...N],billingCycles:[{cycle:"MONTHLY",price:2999}]}],t=["标准版","高级版","旗舰版"].map((o,s)=>({...e,id:s+2,code:`plan_${s+2}`,name:o,price:[99,299,2999][s],durationDays:30,credits:[1e4,3e4,1e5][s],entitlements:[],planType:"NORMAL",...n[s]}));return{models:Pe(),plans:t,experts:a,skills:i,servers:A,scenarios:_,agents:E,knowledgeBases:C,kbFiles:l,tools:[{id:21,serverId:1,name:"ali_product_search",enabled:!0},{id:22,serverId:1,name:"ali_keyword_trend",enabled:!0},{id:23,serverId:2,name:"dld_product_search",enabled:!0},{id:24,serverId:3,name:"amazon_bsr_ranking",enabled:!0},{id:25,serverId:4,name:"amazon_sales_estimate",enabled:!0},{id:26,serverId:5,name:"echotik_video_search",enabled:!0}],chats:Array.from({length:24},(o,s)=>{const k=Date.now()-(s*37+s%4*5)*36e5,p=P=>new Date(k+P*6e4).toISOString(),c=Ce[s%Ce.length],b={id:s+1,userId:s%8+1,expertId:s%3+1,title:c,createdAt:p(0),deletedAt:s===7?new Date(Date.now()-864e5).toISOString():null,deleteReason:s===7?"用户申请删除，消息含个人联系方式":"",messages:[{role:"user",content:`${c}，预算 50-200 元，帮我分析下竞争和利润，联系 demo${s}@example.com 手机13800138000`,createdAt:p(0)},{role:"assistant",content:`收到，开始分析「${c}」：先按平台检索候选商品，再做价格带与竞争度评估。`,createdAt:p(1)},{role:"assistant",content:"候选商品已检索完成，正在进行销量趋势与毛利率测算…",createdAt:p(2)},{role:"assistant",content:"分析完成：候选对比表格与选品分析报告已生成，可在会话详情中查看。",createdAt:p(4)}]};return je(b),b}).concat([{id:25,userId:1,expertId:1,title:"毛毡制品选品",createdAt:"2026-12-21 07:25:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"想做毛毡相关产品，帮我看看有什么可做的",createdAt:"2026-12-21 07:25:00"},{role:"assistant",content:"请问目标平台是哪个？期望价位区间是多少？补充后我按平台和价位筛选候选商品并出对比结论。",createdAt:"2026-12-21 07:32:00"}]},{id:26,userId:3,expertId:3,title:"汽车方向盘套选品",createdAt:"2026-12-21 20:05:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"汽车方向盘套在 TikTok 美区能推吗",createdAt:"2026-12-21 20:05:00"},{role:"assistant",content:"请问目标车型范围与客单价预期是多少？确认后我拉 TikTok 商品榜做趋势与竞争度对比。",createdAt:"2026-12-21 20:12:00"}]},{id:27,userId:4,expertId:2,title:"OZON 饰品热销 TOP200",createdAt:"2026-12-21 14:30:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"OZON 俄罗斯站饰品热销 TOP200，要价格和销量数据",createdAt:"2026-12-21 14:30:00"},{role:"assistant",content:"已拆解任务：类目树定位 + 分页抓取候选商品。",createdAt:"2026-12-21 14:36:00"},{role:"assistant",content:"抓取中断：OZON 类目接口返回异常，任务失败，本轮已消耗积分不退。",createdAt:"2026-12-21 15:02:00"}]},{id:28,userId:5,expertId:1,title:"Amazon+TikTok 美区 Top30",createdAt:"2026-12-22 17:30:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"Amazon + TikTok 美区连续销量 Top30 帮我拉一份对比清单",createdAt:"2026-12-22 17:30:00"},{role:"assistant",content:"Amazon 部分完成：榜单与候选对比表格已生成；TikTok 部分数据缺失，视频榜接口超时。",createdAt:"2026-12-22 18:02:00"}]},{id:29,userId:6,expertId:3,title:"TikTok 马来银饰抓取",createdAt:"2026-12-22 13:03:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"TikTok 马来站银饰类目热销视频帮我看下",createdAt:"2026-12-22 13:03:00"},{role:"assistant",content:"视频榜抓取中，预计还需 2 分钟…",createdAt:"2026-12-22 13:10:00"},{role:"user",content:"太慢了，不用查了",createdAt:"2026-12-22 13:15:00"},{role:"assistant",content:"任务已停止，本轮终止。",createdAt:"2026-12-22 13:15:30"}]},{id:30,userId:2,expertId:1,title:"1688 办公家具跨境下游选品",createdAt:"2026-12-20 08:05:00",deletedAt:null,deleteReason:"",messages:[]},{id:31,userId:7,expertId:2,title:"亚马逊产品筛选",createdAt:"2026-12-21 16:44:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"亚马逊找重量轻、利润高、上架时间短的产品",createdAt:"2026-12-21 16:44:00"},{role:"assistant",content:"请给出重量上限、价格区间与上架时间范围，确认后我按条件跑候选筛选并输出对比结论。",createdAt:"2026-12-21 16:52:00"}]},{id:32,userId:8,expertId:1,title:"1688 夜灯近 30 天新品",createdAt:"2026-12-21 11:20:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"1688 近 30 天新上架的夜灯，按销量排序",createdAt:"2026-12-21 11:20:00"},{role:"assistant",content:"新品榜接口返回为空，重试仍失败，任务失败。",createdAt:"2026-12-21 11:37:00"}]},{id:33,userId:5,expertId:2,title:"宠物烘干箱快速评估",createdAt:"2026-12-19 09:00:00",deletedAt:null,deleteReason:"",messages:[]},{id:34,userId:2,expertId:3,title:"欧洲热门类目咨询",createdAt:"2026-12-23 09:12:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"欧洲现在什么类目热门",createdAt:"2026-12-23 09:12:00"},{role:"assistant",content:"请问关注哪些国家？倾向大件还是小件？确认范围后我按站点拉热门类目与趋势榜单。",createdAt:"2026-12-23 09:20:00"}]},{id:35,userId:6,expertId:1,title:"宠物烘干箱市场分析",createdAt:"2026-12-20 15:00:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"宠物烘干箱美国站需求与竞争分析，预算 200 元内",createdAt:"2026-12-20 15:00:00"},{role:"assistant",content:"候选商品对比表格与结论已生成：输出价格带、竞争度与 6 个候选，综合推荐指数已排序。",createdAt:"2026-12-20 15:24:00"}]},{id:36,userId:7,expertId:1,title:"DIY 捏捏乐套装评估",createdAt:"2026-12-22 19:10:00",deletedAt:null,deleteReason:"",messages:[{role:"user",content:"DIY 捏捏乐套装这个品能不能做，帮我评估下",createdAt:"2026-12-22 19:10:00"},{role:"assistant",content:"部分完成：需求趋势与竞争度结论已生成；供应商数据缺失，1688 供应链路超时。",createdAt:"2026-12-22 19:40:00"}]}]),promptHistory:Object.fromEntries(a.map(o=>[o.id,[{version:1,systemPrompt:o.systemPrompt,createdAt:o.updatedAt}]])),skillCalls:Array.from({length:24},(o,s)=>({skillId:s%2+11,success:s%5!==0,createdAt:new Date(Date.now()-s*864e5).toISOString()})),expertVersions:Object.fromEntries(a.map(o=>[o.id,[{version:o.version,versionName:"v1（初始种子）",operator:"admin",note:"初始种子数据",createdAt:o.updatedAt,snapshot:structuredClone(o)}]])),skillVersions:Object.fromEntries(i.map(o=>[o.id,[{version:o.version,versionName:"v1（初始种子）",operator:"admin",note:"初始种子数据",createdAt:o.updatedAt,snapshot:structuredClone(o)}]])),mcpVersions:Object.fromEntries(A.map(o=>[o.id,[{version:o.version,versionName:"v1（初始种子）",operator:"admin",note:"初始种子数据",createdAt:o.updatedAt,snapshot:structuredClone(o)}]])),planVersions:Object.fromEntries(t.map(o=>[o.id,[{version:o.version,versionName:"v1（初始种子）",operator:"admin",note:"初始种子数据",createdAt:o.updatedAt,snapshot:structuredClone(o)}]])),creditPackages:qe(),billingSettings:Fe(),creditRecords:[]}}function qe(){const e=ue().format("YYYY-MM-DD HH:mm:ss");return[{id:1,name:"体验包",credits:500,bonusCredits:0,price:45,originalPrice:void 0,sort:1,status:1,remark:"仅有效会员可购买；付费积分有效期 365 天，不随会员到期清零",createdAt:e,updatedAt:e},{id:2,name:"常用包",credits:2e3,bonusCredits:0,price:168,originalPrice:void 0,sort:2,status:1,remark:"仅有效会员可购买；付费积分有效期 365 天，不随会员到期清零",createdAt:e,updatedAt:e},{id:3,name:"专业包",credits:8e3,bonusCredits:0,price:600,originalPrice:void 0,badge:"超值",sort:3,status:1,remark:"仅有效会员可购买；付费积分有效期 365 天，不随会员到期清零",createdAt:e,updatedAt:e}]}function Fe(){return{registerBonus:100,upgradePolicy:"PRORATED",creditSlider:{enabled:!0,min:1e3,max:1e5,step:1e3,defaultValue:1e3,unitPrice:.015,tiers:[{min:1e3,rate:.015},{min:4e4,rate:.0115},{min:5e4,rate:.0095}]}}}function Qe(e){const a=n=>{var t;return(t=e.tools.find(o=>o.id===n))==null?void 0:t.serverId};(!Array.isArray(e.models)||!e.models.length)&&(e.models=Pe()),e.models=e.models.map(n=>({...n,apiKey:typeof n.apiKey=="string"?n.apiKey:void 0,defaultParams:n.defaultParams&&typeof n.defaultParams=="object"&&!Array.isArray(n.defaultParams)?n.defaultParams:{},createdAt:n.createdAt||n.updatedAt||new Date().toISOString()}));const u=()=>e.models.reduce((n,t)=>Math.max(n,t.id),40)+1,i=e.models.find(n=>n.code==="glm-5.3");if(i&&(!i.apiKey||i.apiKey.startsWith("sk-mock-"))&&(i.provider="OpenAI兼容",i.endpoint=Ae,i.apiKey=Ie,i.updatedAt=new Date().toISOString()),!e.models.some(n=>n.endpoint===Ae)){const n=new Date().toISOString();e.models.push({id:u(),code:"deepseek-v4.1-flash",name:"DeepSeek-V4.1-Flash",provider:"OpenAI兼容",endpoint:Ae,apiKey:Ie,defaultParams:{temperature:.5,max_tokens:8192},remark:"演示网关自动注册",status:1,createdAt:n,updatedAt:n})}const A=(n,t)=>{const o=s=>typeof s=="string"&&ke.includes(s);if(Array.isArray(n.platforms)){const s=[...new Set(n.platforms.filter(o))];if(s.length)return s}return o(n.platform)?[n.platform]:n.platform==="ALL"?[...ke]:Re(t)},_=e.experts||[],E=e.skills||[],C=e.servers||[];_.forEach(n=>{var k;const t=n;(t.description===void 0||t.description==="")&&(t.description=n.intro||n.name),t.baseModel||(t.baseModel=String(((k=n.modelParams)==null?void 0:k.model)||"glm-5.3"));const o=e.models.find(p=>p.code===t.baseModel||p.name===t.baseModel);if(o&&(t.baseModel=o.code),!e.models.some(p=>p.code===t.baseModel)){const p=new Date().toISOString();e.models.push({id:u(),code:t.baseModel,name:t.baseModel,provider:"自定义",endpoint:"",defaultParams:{},remark:"旧数据 base_model 自动迁移注册",status:1,createdAt:p,updatedAt:p})}n.platforms=A(n,n),!t.capabilities||typeof t.capabilities!="object"?t.capabilities=me():t.capabilities=me(t.capabilities),Array.isArray(t.suggestedQuestions)||(t.suggestedQuestions=[]),Array.isArray(t.tags)||(t.tags=[]),(!t.visibility||!["PUBLIC","PLAN","PRIVATE"].includes(t.visibility.type))&&(t.visibility={type:"PUBLIC",planIds:[]});const s=(n.mcpToolIds||[]).map(a).filter(p=>typeof p=="number");if((!Array.isArray(t.mcpServerIds)||!t.mcpServerIds.length)&&(t.mcpServerIds=[...new Set(s)]),t.mcpToolSelection&&typeof t.mcpToolSelection=="object"&&!Array.isArray(t.mcpToolSelection)){const p={};for(const[c,b]of Object.entries(t.mcpToolSelection)){const P=Number(c);if(!t.mcpServerIds.includes(P)||!Array.isArray(b))continue;const Z=b.filter(X=>e.tools.some(J=>J.id===X&&J.serverId===P));Z.length&&(p[c]=Z)}Object.keys(p).length?t.mcpToolSelection=p:delete t.mcpToolSelection}else t.mcpToolSelection!==void 0&&delete t.mcpToolSelection;typeof t.titleHtml!="string"&&(t.titleHtml=""),typeof t.introduction!="string"&&(t.introduction=""),typeof t.greeting!="string"&&(t.greeting=""),Array.isArray(t.coreAbilities)||(t.coreAbilities=[]),Array.isArray(t.referencePrompts)||(t.referencePrompts=[]),(!t.nextQuestionConfig||typeof t.nextQuestionConfig!="object")&&(t.nextQuestionConfig={enabled:!0,mode:"default"})}),E.forEach(n=>{const t=n;(!t.content||!String(t.content).trim())&&(t.content=ze(n.name,n.description||"")),Array.isArray(t.files)||(t.files=[]),n.platforms=A(n,n)}),C.forEach(n=>{const t=n;if(t.connType||(t.connType="MCP"),n.transport==="HTTP"&&(n.transport="STREAMABLE_HTTP"),(!t.authConfig||typeof t.authConfig!="object")&&(t.authConfig={type:"NONE"}),!t.path)try{const o=new URL(n.endpoint||"");t.path=o.pathname!=="/"?o.pathname:"/mcp",n.endpoint=o.origin}catch{t.path="/mcp"}Array.isArray(t.toolFilter)||(t.toolFilter=[]),(!t.visibility||!["PUBLIC","PLAN","PRIVATE"].includes(t.visibility.type))&&(t.visibility={type:"PUBLIC",planIds:[]}),n.platforms=A(n,n)});const I=(n,t,o)=>{const s=ue(n),k=s.isValid()?s.format("YYYYMMDDHHmmss"):ue().format("YYYYMMDDHHmmss");if(!t.some(c=>c!==o&&c.versionName===k))return k;let p=2;for(;t.some(c=>c!==o&&c.versionName===`${k}-${p}`);)p++;return`${k}-${p}`},l=n=>{if(n)for(const t of Object.values(n)){const o=t||[];o.forEach(s=>{(!s.versionName||s.versionName==="未命名")&&(s.versionName=I(s.createdAt,o,s)),s.operator||(s.operator="")})}};l(e.expertVersions),l(e.skillVersions),l(e.mcpVersions);const N=(n,t)=>{const o=t||{};return n.forEach(s=>{var k;o[k=String(s.id)]||(o[k]=[{version:s.version,versionName:I(s.updatedAt,[]),operator:"",note:"迁移补记：旧数据迁移初始快照",createdAt:s.updatedAt,snapshot:structuredClone(s)}])}),o};e.expertVersions=N(_,e.expertVersions),e.skillVersions=N(E,e.skillVersions),e.mcpVersions=N(C,e.mcpVersions)}function ae(e){return typeof e=="string"?e.replace(/\bbearer\s+[\w.~+\/-]+=*/gi,"[凭据已移除]").replace(/\b(?:token|password|secret|api[_-]?key|authorization|credential)\b["']?\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^\s,;，；。<>}"']+)/gi,"[凭据已移除]").replace(/\bsk-[a-z0-9_-]+/gi,"[凭据已移除]").replace(new RegExp("(?<!\\d)1[3-9]\\d{9}(?!\\d)","g"),"[手机号已脱敏]").replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,"[邮箱已脱敏]"):Array.isArray(e)?e.map(ae):e&&typeof e=="object"?Object.fromEntries(Object.entries(e).filter(([a])=>!/token|password|secret|credential|authorization|authConfig|execConfig|systemPrompt|messages/i.test(a)).map(([a,u])=>[a,ae(u)])):e}const Ce=["亚马逊厨房硅胶厨具套装选品","Ozon 冬季车载防雪挡风罩选品","TikTok 宠物自动喂食器选品","1688 家用迷你缝纫机选品","Temu 折叠衣物收纳箱选品","虾皮直播补光灯手机支架选品","亚马逊露营折叠桌椅选品","Ozon 车载无线吸尘器选品"],Se=[e=>`再帮我看下 ${e} 里 100 元以内的款，把销量前 3 的利润对比一下`,e=>`${e} 这种品换到 Ozon 平台还卖得动吗？帮我按新平台再评估一轮`,e=>`${e} 这批款如果统一做促销价，毛利率还能保住多少？帮我重算一版对比`];function je(e){var _,E;if(e.messages.filter(C=>C.role==="user").length>=2)return;const a=(((_=e.messages.find(C=>C.role==="user"))==null?void 0:_.content)||"选品咨询").split("，")[0].split("。")[0],u=Se[e.id%Se.length](a),i=((E=e.messages[e.messages.length-1])==null?void 0:E.createdAt)||e.createdAt,A=C=>new Date(new Date(i).getTime()+C*6e4).toISOString();e.messages.push({role:"user",content:u,createdAt:A(6)},{role:"assistant",content:`收到追问，针对「${a}」补充条件重新检索并测算中…`,createdAt:A(7)},{role:"assistant",content:"补充分析完成：新一轮候选对比与结论已生成，可在会话详情中查看。",createdAt:A(9)})}function Oe(e,a,u,i){a=ae(a),i=ae(i||"—");const A=Ee,_=c=>{const b=Math.abs(Math.sin(u+c*13))*1e4;return b-Math.floor(b)},E=12+Math.floor(_(1)*29),C=c=>new Date(new Date(e.createdAt).getTime()+c*6e4).toISOString(),I=[{title:"解析需求",detail:`提取品类「${a}」的关键词与筛选条件：预算区间、目标平台、最低毛利率 ≥ 18%。`,tools:["意图解析"],durationSec:3+Math.floor(_(2)*5),at:C(0)},{title:"检索候选商品",detail:`并行调用商品搜索与趋势接口，命中 ${E} 个候选，去重与黑名单过滤后保留 8 个进入分析。`,tools:["ali_product_search","keyword_trend"],durationSec:8+Math.floor(_(3)*22),at:C(1)},{title:"数据分析",detail:"对候选商品计算价格带分布、月销量趋势、竞品集中度与预估毛利，输出推荐排序。",tools:["sales_estimate","bsr_ranking"],durationSec:15+Math.floor(_(4)*30),at:C(2)},{title:"生成报告",detail:"汇总分析结论，生成候选对比表格与 HTML 选品分析报告。",tools:["report_generator"],durationSec:4+Math.floor(_(5)*6),at:C(3)}],l=["硅胶厨具三件套","折叠收纳箱（3 件装）","车载防雪挡风罩","宠物自动喂食器","迷你缝纫机家用款"],N=["1688","OZON","AMAZON","TEMU","TIKTOK"],n=l.map((c,b)=>{const P=(28+_(10+b)*170).toFixed(2),Z=(300+Math.floor(_(20+b)*8700)).toLocaleString(),X=["低","中","高"][Math.floor(_(30+b)*3)],J=(18+_(40+b)*33).toFixed(1),re=(6.5+_(50+b)*3.4).toFixed(1);return[c,N[Math.floor(_(60+b)*5)],`¥${P}`,`${Z} 件`,X,`${J}%`,re]}).sort((c,b)=>Number(b[6])-Number(c[6])).map((c,b)=>[String(b+1),...c]),t={title:"候选商品对比",columns:["排名","商品","平台","参考价","月销量","竞争度","预估毛利率","推荐指数"],rows:n},o=n[0].map(A),s=n.map(c=>`<tr>${c.map(b=>`<td>${A(b)}</td>`).join("")}</tr>`).join(""),k=n.slice(0,3).map((c,b)=>{const P=c.map(A);return`<li><b>TOP${b+1} ${P[1]}</b>（${P[2]}）：参考价 ${P[3]}，月销 ${P[4]}，竞争度${P[5]}，预估毛利率 ${P[6]}，推荐指数 ${P[7]}。</li>`}).join(""),p=`<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>选品分析报告 · ${A(a)}</title><style>body{font-family:"PingFang SC","Microsoft YaHei",sans-serif;max-width:860px;margin:32px auto;color:#262626;line-height:1.7;padding:0 20px}h1{font-size:22px;border-bottom:3px solid #2563eb;padding-bottom:12px}.meta{color:#8c8c8c;font-size:13px}h2{font-size:17px;margin-top:28px;color:#1d4ed8}table{width:100%;border-collapse:collapse;margin:12px 0;font-size:13px}th{background:#eff6ff;color:#1e40af}th,td{border:1px solid #d9d9d9;padding:8px 10px;text-align:center}.tag{display:inline-block;background:#eff6ff;color:#1d4ed8;border-radius:4px;padding:2px 8px;font-size:12px;margin-right:8px}ul{padding-left:20px}footer{margin-top:32px;color:#8c8c8c;font-size:12px;border-top:1px dashed #d9d9d9;padding-top:12px}</style></head><body><h1>选品分析报告</h1><p class="meta">会话 #${A(e.id)} · 专家 ${A(i)} · ${A(Me(e.createdAt))}（北京时间 UTC+08:00） · <span class="tag">Mock 演示数据</span></p><h2>一、需求概述</h2><p>用户发起「${A(a)}」选品咨询：要求在预算区间内筛选竞争度适中、毛利率不低于 18% 的候选商品，并给出推荐排序。</p><h2>二、候选商品对比</h2><table><thead><tr>${t.columns.map(c=>`<th>${A(c)}</th>`).join("")}</tr></thead><tbody>${s}</tbody></table><h2>三、分析结论</h2><ul>${k}</ul><p>综合推荐：<b>${o[1]}</b>（推荐指数 ${o[7]}），建议先小批量测款，根据转化数据决定是否放量。</p><footer>有维AI 生成 · 数据为 Mock 演示，实盘决策请以真实数据核实</footer></body></html>`;return{steps:I,table:t,reportHtml:p}}function We(e,a){const u=e.messages.filter(i=>i.role==="user").map(i=>ae(i.content).split("，")[0].split("。")[0]);return Oe(e,u.join("；")||"选品咨询",e.id*97,a)}function Xe(e,a,u){const i=e.messages.filter(_=>_.role==="user")[a],A=ae((i==null?void 0:i.content)||"选品咨询").split("，")[0].split("。")[0];return Oe({...e,createdAt:(i==null?void 0:i.createdAt)||e.createdAt},A,e.id*97+(a+1)*131,u)}function Je(e,a,u=[],i=[],A=[],_=[],E=[],C=[]){const{CHANNEL_RULES:I,MODEL_RULE:l,toolCostPrice:N,toolCredits:n,marginOf:t}=Le,o={OZON:{project:"OZON 选品分析",channelKey:"yunqi-ozon",calls:[{tool:"yq_ozon_goods_search",times:1},{tool:"yq_ozon_goods_detail",times:8},{tool:"yq_ozon_mall_detail",times:3},{tool:"yq_dict_lookup",times:2}]},TEMU:{project:"TEMU 选品分析",channelKey:"yunqi-temu",calls:[{tool:"yq_goods_search",times:1},{tool:"yq_goods_detail",times:6},{tool:"yq_mall_detail",times:2}]},亚马逊:{project:"亚马逊选品分析",channelKey:"amazon",calls:[{tool:"product_search",times:1},{tool:"product_detail",times:8},{tool:"similar_product_feature",times:2},{tool:"product_reviews",times:1}]},1688:{project:"1688 分销选品",channelKey:"dld-1688",calls:[{tool:"product_search_list",times:1},{tool:"product_info",times:8},{tool:"ali_offer_sku_prices",times:4},{tool:"get_category_info",times:1}]},TK:{project:"TK 内容选品",channelKey:"fastmoss",calls:[{tool:"echotik_video_search",times:1},{tool:"echotik_influencer_ranklist",times:5},{tool:"echotik_live_list",times:5}]},虾皮:{project:"虾皮选品分析",channelKey:"shopee",calls:[{tool:"shopee_product_search",times:1},{tool:"shopee_shop_search",times:9}]}},s=d=>/Ozon/i.test(d)?o.OZON:/Temu|TEMU/i.test(d)?o.TEMU:/亚马逊/.test(d)?o.亚马逊:/1688/.test(d)?o[1688]:/TikTok|TK/i.test(d)?o.TK:/虾皮|Shopee/i.test(d)?o.虾皮:o.OZON,k=d=>I.find(y=>y.key===d),p=[];let c=1;e.forEach((d,y)=>{const z=a.find(x=>x.id===d.userId)||a[0];if(!z)return;const v=s(d.title),O=k(v.channelKey);d.messages.filter(x=>x.role==="user").map(x=>x.createdAt).forEach((x,T)=>{var Y,ne,se,fe;const h=[];v.calls.forEach(r=>{const f=O.tools.find(Te=>Te.name===r.tool);if(!f)return;const D=T===0?r.times:Math.max(1,Math.round(r.times/3)),pe=D*f.pointsPerCall;if(pe===0)return;const _e=N(O,f,D),ye=n(O,f,D);h.push({name:f.label,code:f.name,type:"MCP_TOOL",channel:O.label,basis:`${D} 次 × ${f.pointsPerCall} 点 = ${pe} 点（单位成本 ¥${O.unitCost}/点，×${O.markup} 倍）`,credits:ye,costPrice:_e,userPrice:Number((ye*S).toFixed(4)),grossMargin:t(_e,ye),markup:O.markup,cost:_e,calls:D,pointsPerCall:f.pointsPerCall,points:pe,quantity:D,unit:"次"})});const L=(d.expertId?((Y=u.find(r=>r.id===d.expertId))==null?void 0:Y.skillIds)||[]:[]).map(r=>i.find(f=>f.id===r)).filter(r=>!!r);(L.length?[L[T%L.length],...L.length>1&&T%3===0?[L[(T+1)%L.length]]:[]]:[]).filter((r,f,D)=>D.findIndex(pe=>pe.id===r.id)===f).forEach(r=>{const f=1+(y+T)%2;h.push({name:r.name,code:`skill-${r.id}`,type:"SKILL",channel:"本地编排",basis:`技能执行 ${f} 次（无第三方接口调用，仅编排开销）`,credits:0,costPrice:0,userPrice:0,grossMargin:void 0,markup:0,cost:0,calls:f,pointsPerCall:0,points:0,quantity:f,unit:"次"})});const K=34e3+(y*431+T*617)%22e3,R=3200+(y*137+T*211)%2100,F=Math.ceil(K/1e3*l.inputCreditsPerKToken),B=Math.ceil(R/1e3*l.outputCreditsPerKToken),V=Number((K/1e6*l.inputCostPerMillion).toFixed(6)),G=Number((R/1e6*l.outputCostPerMillion).toFixed(6));h.push({name:`${l.label} 输入`,code:"deepseek-input",type:"LLM_MODEL",channel:l.label,basis:`${(K/1e3).toFixed(1)}K tokens（¥${l.inputCostPerMillion}/百万，${l.inputCreditsPerKToken} 分/千 tokens）`,credits:F,costPrice:V,userPrice:Number((F*S).toFixed(4)),grossMargin:t(V,F),markup:l.markup,cost:V,quantity:K,unit:"tokens"}),h.push({name:`${l.label} 输出`,code:"deepseek-output",type:"LLM_MODEL",channel:l.label,basis:`${(R/1e3).toFixed(1)}K tokens（¥${l.outputCostPerMillion}/百万，${l.outputCreditsPerKToken} 分/千 tokens）`,credits:B,costPrice:G,userPrice:Number((B*S).toFixed(4)),grossMargin:t(G,B),markup:l.markup,cost:G,quantity:R,unit:"tokens"});const j=h.reduce((r,f)=>r+f.credits,0),ee=Number(h.reduce((r,f)=>r+(f.costPrice||0),0).toFixed(6)),ie=Number((j*S).toFixed(4)),H=(y*7+T)%11===3,U=(y*5+T)%17===5,M=u.find(r=>r.id===d.expertId),Q=(M==null?void 0:M.skillIds)||[],le=(M==null?void 0:M.mcpServerIds)||[],he=Q.map(r=>{var f;return(f=i.find(D=>D.id===r))==null?void 0:f.name}).filter(r=>!!r),de=le.map(r=>{var f;return(f=A.find(D=>D.id===r))==null?void 0:f.name}).filter(r=>!!r),ce={amazon:"AMAZON","yunqi-ozon":"OZON","yunqi-temu":"TEMU","dld-1688":"1688",fastmoss:"TIKTOK",shopee:"SHOPEE"}[v.channelKey],be=ce?[ce]:[],W=Q.map(r=>i.find(f=>f.id===r)).filter(r=>!!r),te=(M==null?void 0:M.scenarioId)??((ne=W.find(r=>typeof r.scenarioId=="number"))==null?void 0:ne.scenarioId),oe=W.length?W[d.id%W.length]:void 0,m=oe&&typeof oe.agentId=="number"?oe.agentId:void 0,g=_.find(r=>r.id===z.id);p.push({id:c++,userId:z.id,phone:z.phone,wechatNickname:z.wechatNickname,chatId:d.id,projectName:v.project,platforms:be,scenarioId:te,scenarioName:te!==void 0?(se=C.find(r=>r.id===te))==null?void 0:se.name:void 0,agentId:m,agentName:m!==void 0?(fe=E.find(r=>r.id===m))==null?void 0:fe.name:void 0,planName:g==null?void 0:g.planName,membershipStatus:g==null?void 0:g.membershipStatus,membershipExpireAt:(g==null?void 0:g.membershipExpireAt)??null,expertId:d.expertId,expertName:(M==null?void 0:M.name)||"—",skillIds:Q,skillNames:he,mcpServerIds:le,mcpServerNames:de,content:String(d.title||"").slice(0,40),createdAt:x,status:U?"REFUNDED":H?"FREE":"CHARGED",credits:U?j:H?0:-j,breakdown:H||U?h.map(r=>({...r,originalCredits:r.credits,credits:0,userPrice:0,grossMargin:void 0})):h,cost:ee,userPriceTotal:H||U?0:ie,originalUserPrice:H||U?ie:void 0,grossMargin:H||U?void 0:t(ee,j),source:"Mock 演示计量（方案 v1 口径）"})})});const b=new Set(p.map(d=>d.userId)),P=a.filter(d=>!b.has(d.id)).sort((d,y)=>d.id-y.id),Z=Object.keys(o),X=["MCP","AGENT","AGENT_MCP","","MCP","AGENT","AGENT_MCP","AGENT",""],J={amazon:"AMAZON","yunqi-ozon":"OZON","yunqi-temu":"TEMU","dld-1688":"1688",fastmoss:"TIKTOK",shopee:"SHOPEE"},re=u.filter(d=>(d.skillIds||[]).length>0),ge=u.filter(d=>(d.mcpServerIds||[]).length>0);return P.forEach((d,y)=>{var W,te,oe;const z=X[y%X.length];if(!z)return;const v=o[Z[y%Z.length]],O=k(v.channelKey),q=[],x=z!=="AGENT",T=z!=="MCP";x&&v.calls.forEach(m=>{const g=O.tools.find(fe=>fe.name===m.tool);if(!g)return;const Y=m.times*g.pointsPerCall;if(Y===0)return;const ne=N(O,g,m.times),se=n(O,g,m.times);q.push({name:g.label,code:g.name,type:"MCP_TOOL",channel:O.label,basis:`${m.times} 次 × ${g.pointsPerCall} 点 = ${Y} 点（单位成本 ¥${O.unitCost}/点，×${O.markup} 倍）`,credits:se,costPrice:ne,userPrice:Number((se*S).toFixed(4)),grossMargin:t(ne,se),markup:O.markup,cost:ne,calls:m.times,pointsPerCall:g.pointsPerCall,points:Y,quantity:m.times,unit:"次"})});const h=T&&re.length?re[y%re.length]:void 0,L=h?(h.skillIds||[]).map(m=>i.find(g=>g.id===m)).filter(m=>!!m):[],w=L.length?L[y%L.length]:void 0,K=T&&!!h&&!!w;K&&h&&w&&q.push({name:w.name,code:`skill-${w.id}`,type:"SKILL",channel:"本地编排",basis:"技能执行 1 次（无第三方接口调用，仅编排开销）",credits:0,costPrice:0,userPrice:0,grossMargin:void 0,markup:0,cost:0,calls:1,pointsPerCall:0,points:0,quantity:1,unit:"次"});const R=26e3+y*389%18e3,F=2600+y*151%1800,B=Math.ceil(R/1e3*l.inputCreditsPerKToken),V=Math.ceil(F/1e3*l.outputCreditsPerKToken),G=Number((R/1e6*l.inputCostPerMillion).toFixed(6)),j=Number((F/1e6*l.outputCostPerMillion).toFixed(6));q.push({name:`${l.label} 输入`,code:"deepseek-input",type:"LLM_MODEL",channel:l.label,basis:`${(R/1e3).toFixed(1)}K tokens（¥${l.inputCostPerMillion}/百万，${l.inputCreditsPerKToken} 分/千 tokens）`,credits:B,costPrice:G,userPrice:Number((B*S).toFixed(4)),grossMargin:t(G,B),markup:l.markup,cost:G,quantity:R,unit:"tokens"}),q.push({name:`${l.label} 输出`,code:"deepseek-output",type:"LLM_MODEL",channel:l.label,basis:`${(F/1e3).toFixed(1)}K tokens（¥${l.outputCostPerMillion}/百万，${l.outputCreditsPerKToken} 分/千 tokens）`,credits:V,costPrice:j,userPrice:Number((V*S).toFixed(4)),grossMargin:t(j,V),markup:l.markup,cost:j,quantity:F,unit:"tokens"});const ee=q.reduce((m,g)=>m+g.credits,0),ie=Number(q.reduce((m,g)=>m+(g.costPrice||0),0).toFixed(6)),H=Number((ee*S).toFixed(4)),U=K&&w&&typeof w.agentId=="number"?w.agentId:void 0,M=ge.length?ge[y%ge.length]:void 0,Q=x?K&&h&&(h.mcpServerIds||[]).length?h:M:h,le=(Q==null?void 0:Q.mcpServerIds)||[],he=le.map(m=>{var g;return(g=A.find(Y=>Y.id===m))==null?void 0:g.name}).filter(m=>!!m),de=(h==null?void 0:h.scenarioId)??((W=L.find(m=>typeof m.scenarioId=="number"))==null?void 0:W.scenarioId),$=_.find(m=>m.id===d.id),ce=J[v.channelKey],be=ue("2026-12-18 09:20:00").add(y*7+3,"hour").format("YYYY-MM-DD HH:mm:ss");p.push({id:c++,userId:d.id,phone:d.phone,wechatNickname:d.wechatNickname,chatId:0,projectName:v.project,platforms:ce?[ce]:[],scenarioId:de,scenarioName:de!==void 0?(te=C.find(m=>m.id===de))==null?void 0:te.name:void 0,agentId:U,agentName:U!==void 0?(oe=E.find(m=>m.id===U))==null?void 0:oe.name:void 0,planName:$==null?void 0:$.planName,membershipStatus:$==null?void 0:$.membershipStatus,membershipExpireAt:($==null?void 0:$.membershipExpireAt)??null,expertId:h==null?void 0:h.id,expertName:(h==null?void 0:h.name)||"—",skillIds:K&&w?[w.id]:[],skillNames:K&&w?[w.name]:[],mcpServerIds:le,mcpServerNames:he,content:x&&T?`${v.project} 专家对话`:T?`${v.project} 专家分析`:`${v.project} MCP 工具调用`,createdAt:be,status:"CHARGED",credits:-ee,breakdown:q,cost:ie,userPriceTotal:H,grossMargin:t(ie,ee),source:"Mock 演示计量（方案 v1 口径）"})}),p.sort((d,y)=>y.createdAt.localeCompare(d.createdAt))}export{Ve as C,Ue as S,Ke as a,Je as b,je as c,me as d,qe as e,Fe as f,Re as g,Xe as h,We as i,S as j,Qe as m,ae as r,Ge as s};
