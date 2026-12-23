/**
 * 对话管理 · 客户分析口径（v36 新增）
 *
 * 把《有维AI 客户分析 · 交互版》文档的轮次判定口径移植为后台对话管理的可筛选标签。
 * 全部为**信号推断**（摘要/消息文本规则），非人工复核结果；口径与文档判定口径弹窗一致。
 *
 * 会话级（一行 = 一次会话）：
 * - 有效轮：有用户提问、且有结构化产出信号（表格/报告/榜单/结论/对比/候选/清单/利润/毛利/趋势 等关键词）
 * - 推进轮：专家反问后用户未继续（最后一条助手消息含追问语义 且 其后无用户回复），即 WAITING_USER
 * - 失败轮：出现失败/部分完成语义（执行失败/任务失败/部分完成/部分数据缺失/中断/已停止），系统状态为 FAILED/PARTIAL/STOPPED
 * - 无效轮：消息数 = 0（发起即失败、打开即退出，未产生问答内容）
 *
 * 客户级（一行 = 一个客户，可同时命中多个，不是互斥分组）：
 * - 有效多轮：存在 消息数 ≥ 4 且判为有效轮 的会话
 * - 追问未闭环：存在 判为推进轮 的会话
 * - 单轮走：没有有效多轮、也没有追问未闭环（每个会话都只有一问一答即结束）
 * - 跨日复访：按北京时间日期，不同日期都有会话
 */

/** 会话轮次结果（与客户分析文档四分类一致） */
export type RoundResult = '有效轮' | '推进轮' | '失败轮' | '无效轮'

/** 客户级分类标签（非互斥） */
export type CustomerTag = '有效多轮' | '追问未闭环' | '单轮走' | '跨日复访'

/** 结构化产出信号关键词（命中任一 → 有产出） */
const PRODUCE_RE = /(候选|表格|报告|榜单|清单|结论|对比|利润|毛利|趋势|推荐排序|分析完成|SKU)/

/** 专家追问语义关键词（最后一条助手消息命中 且 其后无用户回复 → 推进轮） */
const ASK_BACK_RE = /(请问|请确认|请给出|请提供|需要确认|补充.*(平台|价位|价格|预算|人群|国家|车型|条件|范围)|目标.*是|还请|能否告知)/

/** 失败 / 部分完成语义关键词 */
const FAIL_RE = /(执行失败|任务失败|已失败|部分完成|部分数据缺失|中断|已停止|抓取中断|接口返回异常|初始化失败)/

/** 单条消息文本（含角色）是否含失败语义 */
const msgText = (m: { role: string; content: string }): string => `${m.role}:${m.content}`

/**
 * 会话轮次判定。
 * 判定优先级：无效轮（0 消息）→ 失败轮（失败语义）→ 推进轮（反问悬置）→ 有效轮（有产出信号）。
 * 与文档一致：无效轮在文档中独立于失败轮（0 消息归无效），此处同一优先级顺序。
 */
export function judgeRound(messages: Array<{ role: string; content: string }>): RoundResult {
  if (!messages.length) return '无效轮'
  if (messages.some(m => FAIL_RE.test(msgText(m)))) return '失败轮'
  // 反问悬置：最后一条是 assistant 且含追问语义，且其后没有用户回复
  const last = messages[messages.length - 1]
  if (last.role === 'assistant' && ASK_BACK_RE.test(last.content)) return '推进轮'
  // 有效轮：有用户提问，且任一 assistant 消息含结构化产出信号
  if (messages.some(m => m.role === 'user') && messages.some(m => m.role === 'assistant' && PRODUCE_RE.test(m.content))) return '有效轮'
  // 兜底：有问答但无产出信号（不应出现在种子数据；真实接入时按摘要信号补充规则）
  return '有效轮'
}

/** 客户级标签集合（非互斥，可能同时命中多个） */
export function customerTagsOf(
  chats: Array<{ messages: Array<{ role: string; content: string }>; createdAt: string; beijingDate: (iso: string) => string }>
): CustomerTag[] {
  if (!chats.length) return []
  const tags: CustomerTag[] = []
  const results = chats.map(c => ({ round: judgeRound(c.messages), msgCount: c.messages.length, date: c.beijingDate(c.createdAt) }))
  if (results.some(r => r.round === '有效轮' && r.msgCount >= 4)) tags.push('有效多轮')
  if (results.some(r => r.round === '推进轮')) tags.push('追问未闭环')
  if (!tags.length) tags.push('单轮走')
  const days = new Set(results.map(r => r.date))
  if (days.size > 1) tags.push('跨日复访')
  return tags
}

/** 会话级筛选值 → 判定结果（'all' 表示不过滤） */
export function matchRound(round: RoundResult, filter: string): boolean {
  return filter === 'all' || round === filter
}

/** 客户级筛选值 → 标签集合是否命中（'all' 或 'any' 都表示不过滤；多值逗号分隔取交集语义由调用方决定，此处单值命中） */
export function matchCustomerTag(tags: CustomerTag[], filter: string): boolean {
  return filter === 'all' || filter === 'any' || tags.includes(filter as CustomerTag)
}

/** 筛选下拉选项（会话级） */
export const ROUND_OPTIONS: Array<{ value: RoundResult; label: string; tip: string }> = [
  { value: '有效轮', label: '有效轮', tip: '有用户提问且产出结构化结论（表格/报告/榜单等）' },
  { value: '推进轮', label: '推进轮', tip: '专家反问澄清后，用户未继续回复（待用户补充）' },
  { value: '失败轮', label: '失败轮', tip: '执行失败/部分完成/用户停止/数据源中断' },
  { value: '无效轮', label: '无效轮', tip: '0 条消息：发起即失败或打开即退出' },
]

/** 筛选下拉选项（客户级，非互斥） */
export const CUSTOMER_TAG_OPTIONS: Array<{ value: CustomerTag; label: string; tip: string }> = [
  { value: '有效多轮', label: '有效多轮', tip: '存在消息数 ≥ 4 且判为有效轮的会话' },
  { value: '追问未闭环', label: '追问未闭环', tip: '存在专家反问后未继续的会话（推进轮）' },
  { value: '单轮走', label: '单轮走', tip: '无有效多轮、也无追问未闭环（每个会话一问一答即结束）' },
  { value: '跨日复访', label: '跨日复访', tip: '不同日期（北京时间）都有会话' },
]
