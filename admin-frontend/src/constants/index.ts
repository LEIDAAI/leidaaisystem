/**
 * 全局常量与枚举（与 docs/api/admin-api.md 契约保持一致）
 */

/** 标签展示项：文案 + el-tag 颜色 */
export interface TagItem {
  label: string
  type: 'primary' | 'success' | 'warning' | 'danger' | 'info'
}

/** 订单状态 */
export const ORDER_STATUS: Record<string, TagItem> = {
  PENDING: { label: '待支付', type: 'warning' },
  PAID: { label: '已支付', type: 'success' },
  CLOSED: { label: '已关闭', type: 'info' }
}

/** 订单状态下拉选项 */
export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS).map(([value, item]) => ({
  value,
  label: item.label
}))

/** 支付方式 */
export const PAY_CHANNEL: Record<string, TagItem> = {
  WECHAT: { label: '微信支付', type: 'success' },
  ALIPAY: { label: '支付宝', type: 'primary' }
}

/** 支付方式下拉选项 */
export const PAY_CHANNEL_OPTIONS = Object.entries(PAY_CHANNEL).map(([value, item]) => ({
  value,
  label: item.label
}))

/** v49 订单来源：线上 / 手工 / 赠送 */
export const ORDER_SOURCE: Record<string, TagItem> = {
  ONLINE: { label: '线上订单', type: 'primary' },
  MANUAL: { label: '手工订单', type: 'warning' },
  GIFT: { label: '赠送订单', type: 'success' }
}

export const ORDER_SOURCE_OPTIONS = Object.entries(ORDER_SOURCE).map(([value, item]) => ({
  value,
  label: item.label
}))

/** v49 购买动作（规则 §08）：首购 / 同档续费 / 升级 / 降级切换 / 增购积分包 */
export const ORDER_CATEGORY: Record<string, TagItem> = {
  FIRST_PURCHASE: { label: '首次购买', type: 'primary' },
  RENEW: { label: '同档续费', type: 'success' },
  UPGRADE: { label: '升级', type: 'warning' },
  SWITCH: { label: '降级/换周期切换', type: 'info' },
  PACK: { label: '增购积分包', type: 'info' }
}

export const ORDER_CATEGORY_OPTIONS = Object.entries(ORDER_CATEGORY).map(([value, item]) => ({
  value,
  label: item.label
}))

/** v49 到期状态筛选：与 formatOrderExpiry 的 status 一一对应 */
export const ORDER_EXPIRY_STATUS: Record<string, TagItem> = {
  ACTIVE: { label: '未到期', type: 'success' },
  EXPIRED: { label: '已到期', type: 'danger' },
  LIFETIME: { label: '长期有效', type: 'primary' },
  INACTIVE: { label: '未生效', type: 'info' },
  UNKNOWN: { label: '期限未知', type: 'info' }
}

export const ORDER_EXPIRY_STATUS_OPTIONS = Object.entries(ORDER_EXPIRY_STATUS)
  .filter(([value]) => value !== 'UNKNOWN')
  .map(([value, item]) => ({ value, label: item.label }))

/** v50 C 端用户到期状态（封禁功能已移除，用户状态列改为到期状态） */
export const USER_EXPIRY_STATUS: Record<string, TagItem> = {
  ACTIVE: { label: '未到期', type: 'success' },
  EXPIRED: { label: '已到期', type: 'danger' },
  LIFETIME: { label: '长期有效', type: 'primary' },
  NONE: { label: '无会员', type: 'info' },
  UNKNOWN: { label: '期限未知', type: 'warning' }
}

export const USER_EXPIRY_STATUS_OPTIONS = Object.entries(USER_EXPIRY_STATUS).map(([value, item]) => ({
  value,
  label: item.label
}))

/** v55 双平台注册比对：该有维AI手机号是否在店雷达注册过（列标签 + el-tag 颜色）。
 * 已注册用 primary 蓝：与紧邻的「到期状态」列未到期 success 绿区分，避免同屏绿标签撞色 */
export const DLD_REGISTERED_STATUS: Record<'registered' | 'unregistered', TagItem> = {
  registered: { label: '已注册', type: 'primary' },
  unregistered: { label: '未注册', type: 'info' }
}

/** v55 店雷达注册筛选下拉选项 */
export const DLD_REGISTERED_OPTIONS = [
  { value: 'registered', label: '店雷达已注册' },
  { value: 'unregistered', label: '店雷达未注册' }
]

/** v57 所属微信号（对齐线上正式版）：用户管理行内多选下拉的固定选项，保存时以英文逗号拼接 */
export const WECHAT_OWNER_OPTIONS = ['有维AI/微', '有维Vivi/微', '达达/企', '官方/微', '栗子/企', '栗子/微', '小白/微'] as const

/** v57 用户类型（账号维度，对齐线上正式版）：normal=有维 AI 用户 / internal=内部人员 / all=全部 */
export type UserKindValue = 'normal' | 'internal' | 'all'
export const USER_KIND_OPTIONS: Array<{ value: UserKindValue; label: string }> = [
  { value: 'normal', label: '有维 AI 用户' },
  { value: 'internal', label: '内部人员' },
  { value: 'all', label: '全部' }
]

/**
 * v58 使用方向（v56「用户类型/能力类型」更名而来）：描述用户在有维 AI 的使用取向——
 * 冲着 Agent（专家/技能对话）来的、只用 MCP（工具接入）的，还是两者都用。
 * 判定口径：人工指定优先；未指定时按消耗明细推导（有 SKILL 执行或 agentId=Agent、有 MCP_TOOL=MCP、两者都有=Agent + MCP、无记录=未设置）。
 */
export type UsageDirection = 'AGENT' | 'MCP' | 'AGENT_MCP' | ''
export const USAGE_DIRECTION_OPTIONS: Array<{ value: Exclude<UsageDirection, ''>; label: string }> = [
  { value: 'AGENT', label: 'Agent 用户' },
  { value: 'MCP', label: 'MCP 用户' },
  { value: 'AGENT_MCP', label: 'Agent + MCP 用户' }
]
/** 使用方向 → 展示文案（'' = 未设置） */
export const USAGE_DIRECTION_LABELS: Record<UsageDirection, string> = {
  AGENT: 'Agent 用户',
  MCP: 'MCP 用户',
  AGENT_MCP: 'Agent + MCP 用户',
  '': '未设置'
}
/** 使用方向 → 标签类型（列表只读展示用，与用户管理行内下拉着色同一视觉语言） */
export const USAGE_DIRECTION_TAGS: Record<UsageDirection, { type: 'success' | 'warning' | 'primary' | 'info'; tip: string }> = {
  AGENT: { type: 'success', tip: '主要使用 Agent（专家/技能对话）' },
  MCP: { type: 'warning', tip: '主要使用 MCP（工具接入）' },
  AGENT_MCP: { type: 'primary', tip: 'Agent 与 MCP 均在使用' },
  '': { type: 'info', tip: '暂无 Agent / MCP 使用记录' }
}

/** 管理员/角色状态：1 启用 0 禁用 */
export const ADMIN_STATUS: Record<string, TagItem> = {
  '1': { label: '启用', type: 'success' },
  '0': { label: '禁用', type: 'danger' }
}

/** 管理员状态下拉选项 */
export const ADMIN_STATUS_OPTIONS = [
  { value: 1, label: '启用' },
  { value: 0, label: '禁用' }
]

/** 权益资源类型 */
export const RESOURCE_TYPE: Record<string, TagItem> = {
  EXPERT: { label: '专家', type: 'primary' },
  SKILL: { label: '技能', type: 'success' },
  MCP_TOOL: { label: 'MCP工具', type: 'warning' }
}

/** 权益资源类型下拉选项 */
export const RESOURCE_TYPE_OPTIONS = Object.entries(RESOURCE_TYPE).map(([value, item]) => ({
  value,
  label: item.label
}))

/** 配额类型 */
export const QUOTA_TYPE: Record<string, string> = {
  CHAT_COUNT: '对话次数'
}

/** 权限点模块 → 中文标题（角色权限编辑按此分组展示） */
export const PERMISSION_MODULE_LABEL: Record<string, string> = {
  dashboard: '仪表盘',
  admin: '系统管理',
  user: '用户',
  order: '订单',
  plan: '套餐',
  expert: '专家',
  skill: '技能',
  mcp: 'MCP',
  chat: '对话'
}

/** localStorage 会话存储 key */
export { AUTH_STORAGE_KEY } from '../utils/constants'
