/** 仅供后台评审。一次请求只有一个结果；事件、报告和导出均由同一批记录派生。 */
import { demoRecords, type DemoRecord, type DemoReport } from './workbenchDemoData.ts'

function profile(id: string, phone: string, nick: string, plan: string, expiry: string, credits: string, tone: string) {
  return { id, phone, nick, plan, exp: `到期 ${expiry}`, cred: `剩余 ${credits} 积分`, tone, internal: tone === 'internal' }
}
export type TrackUser = ReturnType<typeof profile>
const wei = profile('U101', '17689946861', '有维6861', '运营赠送套餐', '2027-01-11（剩 24 天）', '51,709', 'soon')
const wu = profile('U102', '13762429498', '五尺二寸11', '专业版', '2027-02-28', '8,420', 'ok')
const li = profile('U103', '13722107654', '栗子喵', '专业版', '2026-12-31（剩 13 天）', '1,265', 'soon')
const staff = profile('U104', '17607239024', '施昌盛', '内部测试套餐', '长期有效', '9,999', 'internal')
const fiona = profile('U105', '15088378214', 'Fiona', '专业版', '2026-12-25（剩 7 天）', '412', 'soon')
const cheng = profile('U106', '18850649822', '阿澄', '旗舰版', '2027-03-15', '13,900', 'ok')

interface Context {
  user: TrackUser
  platform: string
  expert: string
  record: DemoRecord
}
export interface TrackedReport extends Context {
  id: string
  report: DemoReport
  generated: string
  hasTable: boolean
}
function context(user: TrackUser, platform: string, record: DemoRecord): Context {
  return { user, platform, record, expert: platform === '全平台' ? '—' : `${platform} 选品专家` }
}
function report(id: string, user: TrackUser, platform: string, record: DemoRecord, hasTable: boolean): TrackedReport {
  if (!record.report || !record.convId || !record.msgId) throw new Error(`缺失报告关联信息：${id}`)
  const generated = record.timing?.end ?? `${record.report.generated.slice(0, 16)}:00`
  return { ...context(user, platform, record), id, report: record.report, generated, hasTable }
}
// 旧样例中书桌对话的分析时间与预览日期不一致；只在本页对齐，保留分析耗时。
const deskRecord: DemoRecord = { ...demoRecords[7], timing: { ...demoRecords[7].timing!, start: '2026-12-18 09:04:40', end: '2026-12-18 09:12:22' } }
function sample(key: string, at: string, q: string, platform: string, name: string, summary: string): DemoRecord {
  const generated = '2026-' + at
  const filename = `${name}_${platform}_${generated.slice(0, 10).replace(/-/g, '')}.html`
  return {
    t: at, u: '', e: '报告生成', pg: 'Agent 工作台', src: '会话产出', q,
    convId: `conv-${key}`, msgId: `msg-${key}-u1`, flow: [['用户', q]], costs: [], ai: [summary], timing: null, chain: [],
    report: { name, filename, platform, generated, meta: `${platform} · 生成于 ${at}`, metric: '', period: '', preview: [summary] }
  }
}
const creator = report('R101', wei, 'TikTok', demoRecords[3], true)
const pets = report('R102', wu, 'TEMU', demoRecords[4], true)
const desk = report('R103', cheng, '亚马逊', deskRecord, true)
const live = report('R104', wei, 'TikTok', demoRecords[8], true)
const shop = report('R105', fiona, 'OZON', demoRecords[10], false)
const supplier = report('R106', li, '1688', sample('20261216-1930-1688', '12-16 19:30', '比较轻小件供应商报价和交付条件', '1688', '供应商比价报告', '首单优先比较小批量起订价，复购再按阶梯价与交期筛选。'), true)
const trend = report('R107', staff, '亚马逊', sample('20261217-1505-amazon', '12-17 15:05', '看看宠物用品的近期需求变化', '亚马逊', '亚马逊宠物用品趋势报告', '饮水机与自动喂食器为本期重点，需进一步核对售后与配送成本。'), false)
const hot = report('R108', wu, 'TEMU', sample('20261217-1620-temu-hot', '12-17 16:20', '列出宠物类目的热销趋势', 'TEMU', 'TEMU 宠物用品热销报告', '热销品以日常清洁用品为主，优先关注复购率与价格带。'), true)
export const reports = [creator, pets, desk, live, shop, supplier, trend, hot]

export const eventTypes = ['全部', '对话发送（使用量）', '历史对话点击', '报告生成', '报告卡片点击', '自动展开报告', '报告预览成功', '报告预览失败', '原报告下载', '报告内表格下载', '对话内直接导出', 'MCP 接入操作', '辅助漏斗事件'] as const
type Category = typeof eventTypes[number]
export const sources = ['全部', '当前对话', '历史回看'] as const
type Source = '当前对话' | '历史回看' | '自动展开'
interface Visit { id: string; ctx: Context; time: string }
// 历史对话点击是独立事实。一次进入会话可查看多份报告，也可完全不点报告。
const visits: Visit[] = [
  { id: 'H01', ctx: pets, time: '2026-12-18 09:59:40' },
  { id: 'H02', ctx: live, time: '2026-12-18 08:53:40' },
  { id: 'H03', ctx: creator, time: '2026-12-18 11:14:30' },
  { id: 'H04', ctx: shop, time: '2026-12-18 10:44:00' },
  { id: 'H05', ctx: supplier, time: '2026-12-18 10:48:00' },
  { id: 'H06', ctx: desk, time: '2026-12-18 11:09:45' },
  { id: 'H07', ctx: pets, time: '2026-12-18 11:03:00' }
]
interface Request { click: string; result: string; file?: string; count?: number; error?: string }
interface Opening {
  id: string; doc: TrackedReport; time: string; previewAt: string; source: Source; visitId?: string
  preview: boolean; requests: Request[]
}
// 记录均采用北京时间。仅在构造演示时补齐秒级时间，不用时间或手机号猜测关联。
function at(base: string, seconds: number) {
  return new Date(Date.parse(base.replace(' ', 'T') + 'Z') + seconds * 1000).toISOString().slice(0, 19).replace('T', ' ')
}
function request(click: string, file?: string, count?: number, error?: string): Request {
  return { click, result: at(click, 2), file, count, error }
}
function opening(id: string, doc: TrackedReport, time: string, entry: '当前对话' | '自动展开' | `H${number}`, requests: Request[] = [], preview = true): Opening {
  const historical = entry.startsWith('H')
  const visit = visits.find(v => v.id === entry)
  if (historical && (!visit || visit.ctx.user.id !== doc.user.id || visit.ctx.record.convId !== doc.record.convId || visit.time > time)) throw new Error(`回看来源不匹配：${id}`)
  return { id, doc, time, previewAt: at(time, 2), source: historical ? '历史回看' : entry === '自动展开' ? entry : '当前对话', visitId: visit?.id, preview, requests }
}
export const openings: Opening[] = [
  opening('O01', creator, '2026-12-18 09:47:20', '自动展开'),
  opening('O02', creator, '2026-12-18 09:47:30', '当前对话', [request('2026-12-18 09:47:50')]),
  opening('O03', creator, '2026-12-18 11:15:00', 'H03', [
    request('2026-12-18 11:15:20'),
    request('2026-12-18 11:15:45', '达人带货分析_TikTok_47条.csv', 47),
    request('2026-12-18 11:16:15', '达人带货_热销商品_12条.xlsx', 12),
    request('2026-12-18 11:17:00', '达人带货_高佣商品_8条.xlsx', 8)
  ]),
  opening('O04', pets, '2026-12-17 16:25:03', '当前对话'),
  opening('O05', pets, '2026-12-18 10:00:00', 'H01', [request('2026-12-18 10:02:00', '宠物用品选品报告_TEMU_120条.xlsx', 120)]),
  opening('O06', desk, '2026-12-18 09:12:25', '自动展开'),
  opening('O07', desk, '2026-12-18 11:10:00', 'H06', [], false),
  opening('O08', live, '2026-12-17 20:16:00', '当前对话', [request('2026-12-17 20:17:00', undefined, undefined, '文件生成超时')]),
  opening('O09', live, '2026-12-18 08:54:00', 'H02', [request('2026-12-18 08:55:00', '直播家居选品报告_TikTok_86条.xlsx', 86, 'MCP 超时')]),
  opening('O10', shop, '2026-12-17 17:06:00', '当前对话', [request('2026-12-17 17:22:00')]),
  opening('O11', shop, '2026-12-18 10:44:10', 'H04', [request('2026-12-18 11:14:25')]),
  opening('O12', supplier, '2026-12-16 19:31:00', '当前对话'),
  opening('O13', supplier, '2026-12-18 10:48:10', 'H05', [
    request('2026-12-18 10:49:00', '供应商比价_候选商品_18条.xlsx', 18, '网络超时'),
    request('2026-12-18 10:49:30', '供应商比价_候选商品_18条.xlsx', 18)
  ]),
  opening('O14', trend, '2026-12-17 15:06:00', '当前对话', [request('2026-12-17 15:06:30')]),
  opening('O15', hot, '2026-12-17 16:20:05', '自动展开')
]

export interface TrackEvent extends Context {
  id: string; time: string; category: Category; label: string; note: string; page: string; tone: string
  doc?: TrackedReport; source?: Source; openId?: string; visitId?: string; phase?: '点击' | '结果'; ok?: boolean; requestId?: string
}
export interface ExportRow extends Context {
  id: string; time: string; file: string; ext: 'xlsx' | 'csv'; count: number; ok: boolean; failReason?: string
  doc?: TrackedReport; openId?: string; source: '报告内表格下载' | '对话内直接导出'; attribution: string
}
const workbench = 'Agent 工作台'
export const events: TrackEvent[] = []
export const exportsDemo: ExportRow[] = []
function base(ctx: Context, id: string, time: string, category: Category, note: string, tone = 'aux'): TrackEvent {
  const { user, platform, expert, record } = ctx
  return { user, platform, expert, record, id, time, category, label: category, note, page: workbench, tone }
}
function legacy(index: number, user: TrackUser, platform: string, category: Category) {
  const r = demoRecords[index]
  const evt = base(context(user, platform, r), `legacy-${index}`, `2026-${r.t}:00`, category, r.q, r.pg === 'MCP 接入页' ? 'mcp' : 'aux')
  if (r.pg === 'MCP 接入页') evt.expert = '—'
  events.push({ ...evt, page: r.pg || workbench, label: r.e.split(' · ')[0] })
}
legacy(0, wei, '全平台', 'MCP 接入操作')
legacy(1, staff, 'TikTok', 'MCP 接入操作')
legacy(2, li, '全平台', 'MCP 接入操作')
legacy(6, li, '1688', '辅助漏斗事件')
legacy(11, fiona, '全平台', '辅助漏斗事件')
legacy(12, cheng, '全平台', '辅助漏斗事件')
const amazonChat = context(staff, '亚马逊', demoRecords[5])
const sourcingChat = context(staff, '1688', demoRecords[9])
for (const ctx of [...reports, amazonChat, sourcingChat]) {
  const r = ctx.record
  if (r.timing) events.push({ ...base(ctx, `send-${r.msgId}`, r.timing.start, '对话发送（使用量）', r.q, 'send'), label: '对话发送' })
}
for (const doc of reports) events.push({ ...base(doc, doc.id, doc.generated, '报告生成', doc.report.name, 'gen'), doc })
for (const v of visits) {
  const linked = openings.find(o => o.visitId === v.id)
  events.push({ ...base(v.ctx, v.id, v.time, '历史对话点击', `左侧历史对话 · ${v.ctx.record.q}`, 'dl'), visitId: v.id, source: '历史回看', doc: linked?.doc })
}

export function attribution(o: Opening, r: Request, all: Opening[] = openings) {
  if (o.source === '自动展开') return '自动展开'
  if (!o.preview || r.click < o.previewAt || r.result < r.click) return '无有效预览'
  if (r.file && !o.doc.hasTable) return '无可下载表格'
  if (r.result > at(o.time, 30 * 60)) return '超出 30 分钟'
  if (all.some(n => n.doc.id === o.doc.id && n.doc.user.id === o.doc.user.id && n.time > o.time && n.time <= r.result)) return '已重新打开'
  return r.error ? '请求失败' : '已归因'
}
function download(ctx: Context, id: string, req: Request, o?: Opening) {
  const { file, count, error } = req
  const kind = !o ? '对话内直接导出' : file ? '报告内表格下载' : '原报告下载'
  const result = o ? attribution(o, req) : '不计报告转化'
  const name = file || o!.doc.report.filename
  const common = { doc: o?.doc, source: o?.source, openId: o?.id, requestId: id }
  const click = base(ctx, id + '-click', req.click, kind, name, file ? 'ex' : 'dl')
  events.push({ ...click, ...common, phase: '点击' })
  events.push({ ...click, ...common, id, time: req.result, phase: '结果', ok: !error,
    note: `${name} · ${error || '文件已返回'}${o && !error ? ' · ' + result : ''}` })
  if (file && count !== undefined) exportsDemo.push({ ...ctx, id, time: req.result, file, count, ext: file.endsWith('.csv') ? 'csv' : 'xlsx',
    doc: o?.doc, openId: o?.id, ok: !error, failReason: error, source: o ? '报告内表格下载' : '对话内直接导出', attribution: result })
}
for (const o of openings) {
  const common = { doc: o.doc, openId: o.id, source: o.source, visitId: o.visitId }
  const auto = o.source === '自动展开'
  events.push({ ...base(o.doc, o.id, o.time, auto ? '自动展开报告' : '报告卡片点击', auto ? '系统自动展开，不计主动点击' : '左侧报告卡片 → 右侧预览', auto ? 'aux' : 'send'), ...common })
  events.push({ ...base(o.doc, o.id + '-view', o.previewAt, o.preview ? '报告预览成功' : '报告预览失败', o.preview ? '右侧报告已渲染' : '右侧加载超时', 'gen'), ...common, ok: o.preview })
  o.requests.forEach((r, i) => download(o.doc, `${o.id}-D${i + 1}`, r, o))
}
function directChat(user: TrackUser, platform: string, key: string, question: string): Context {
  return context(user, platform, { t: '', u: '', e: '', pg: workbench, src: '对话内直接导出', q: question,
    convId: `conv-${key}`, msgId: `msg-${key}-u1`, flow: [['用户', question]], costs: [], ai: [], timing: null, report: null, chain: [] })
}
download(directChat(wu, 'TEMU', '20261217-1620-temu', '导出 TEMU 近 30 天热销宠物用品'), 'D01', request('2026-12-17 16:20:00', 'TEMU宠物用品_近30天热销_210条.xlsx', 210))
download(amazonChat, 'D02', request('2026-12-18 10:03:00', '亚马逊宠物用品_销量500-5000_158条.csv', 158))
download(directChat(li, '1688', '20261216-2041-1688', '导出 1688 高客单价货源'), 'D03', request('2026-12-16 20:41:00', '1688高客单价货源_96条.xlsx', 96))
events.sort((a, b) => b.time.localeCompare(a.time))
exportsDemo.sort((a, b) => b.time.localeCompare(a.time))

export function rate(n: number, d: number) { return d ? `${Number((100 * n / d).toFixed(2))}%` : '—' }
export function outcomes(list: Opening[]) {
  const active = list.filter(o => o.source !== '自动展开')
  const seen = new Set<string>()
  let originals = 0, tables = 0, both = 0, previews = 0, eligible = 0, repeat = 0
  for (const o of active) {
    const key = `${o.doc.user.id}:${o.doc.id}`
    if (seen.has(key)) repeat++
    seen.add(key)
    if (o.doc.hasTable) eligible++
    if (!o.preview) continue
    previews++
    const valid = o.requests.filter(r => attribution(o, r) === '已归因')
    const original = valid.some(r => !r.file)
    const table = valid.some(r => !!r.file)
    if (original) originals++
    if (table) tables++
    if (original && table) both++
  }
  const clicks = active.length
  const converted = originals + tables - both
  return { clicks, previews, originals, tables, both, converted, eligible, repeat,
    auto: list.length - clicks, users: new Set(active.map(o => o.doc.user.id)).size,
    history: active.filter(o => o.source === '历史回看').length,
    buckets: [originals - both, tables - both, both, previews - converted, clicks - previews] }
}
export interface Filters {
  userType: string; platform: string; expert: string; page: string; user: string; dateFrom: string; dateTo: string
  eventType: string; source: string; exportSource: string; reportId: string; status: string
  /** v58 使用方向：全部 / Agent 用户 / MCP 用户 / Agent + MCP 用户（公共筛选，跨页签沿用） */
  usageDirection: string
}
export const defaults: Filters = { userType: '有维AI 用户', platform: '全部', expert: '全部', page: '全部', user: '',
  dateFrom: '2026-12-04', dateTo: '2026-12-18', eventType: '全部', source: '全部', exportSource: '全部', reportId: '', status: '全部', usageDirection: '全部' }
/** v58 使用方向判定（演示口径）：与消耗明细静态表按手机号对齐——U104/U103/U101=Agent + MCP，U102/U106=Agent，U105（Fiona）=MCP */
export function usageDirectionOfUser(userId: string): string {
  if (userId === 'U101' || userId === 'U103' || userId === 'U104') return 'AGENT_MCP'
  if (userId === 'U105') return 'MCP'
  return 'AGENT'
}
export function selectTracking(f: Filters) {
  const inRange = (time: string) => (!f.dateFrom || time.slice(0, 10) >= f.dateFrom) && (!f.dateTo || time.slice(0, 10) <= f.dateTo)
  const match = (filter: string, field?: string) => filter === '全部' || field === filter
  /** v58 使用方向：筛选值为中文 label，演示数据字段为枚举（AGENT/AGENT_MCP/MCP），需经 label 映射后再比较 */
  const DIR_ENUM: Record<string, string> = { 'Agent 用户': 'AGENT', 'MCP 用户': 'MCP', 'Agent + MCP 用户': 'AGENT_MCP' }
  const matchDir = (filter: string, userId: string) => filter === '全部' || DIR_ENUM[filter] === usageDirectionOfUser(userId)
  const common = ({ user, platform, expert }: Context, doc?: TrackedReport, page = workbench) =>
    match(f.userType, user.internal ? '内部人员' : '有维AI 用户') && matchDir(f.usageDirection, user.id) && match(f.page, page) && match(f.platform, platform) && match(f.expert, expert) &&
    (!f.reportId || doc?.id === f.reportId) && [user.id, user.phone, user.nick].some(v => v.toLowerCase().includes(f.user.trim().toLowerCase()))
  const eventRows = events.filter(e => common(e, e.doc, e.page) && inRange(e.time) && match(f.eventType, e.category))
  const exportRows = exportsDemo.filter(e => common(e, e.doc) && inRange(e.time) && match(f.exportSource, e.source))
  // 流量按打开日整组归因，即使成功响应在次日；下载次数按实际结果日计。
  const rows = reports.filter(d => common(d, d)).map(doc => {
    const opens = openings.filter(o => o.doc.id === doc.id && inRange(o.time) && match(f.source, o.source))
    const requests = events.filter(e => e.doc?.id === doc.id && e.phase === '结果' && inRange(e.time) && match(f.source, e.source))
    const success = requests.filter(e => e.ok)
    const original = success.filter(e => e.category === '原报告下载').length
    const table = success.length - original
    const status = original && table ? '两者均下载' : original ? '仅报告' : table ? '仅表格' : '未下载'
    const last = opens.filter(o => o.source !== '自动展开' && o.preview).map(o => o.previewAt).sort().pop()
    return { doc, generated: inRange(doc.generated), opens, stats: outcomes(opens), original, table, status, last,
      attempts: requests.length, failures: requests.length - success.length }
  }).filter(r => (r.opens.length || r.attempts || (r.generated && f.source === '全部')) && match(f.status, r.status))
    .sort((a, b) => (b.last || b.doc.generated).localeCompare(a.last || a.doc.generated))
  const stats = outcomes(rows.flatMap(r => r.opens))
  return { eventRows, exportRows, rows, stats, generated: rows.filter(r => r.generated).length,
    originals: rows.reduce((sum, r) => sum + r.original, 0), tables: rows.reduce((sum, r) => sum + r.table, 0),
    failures: rows.reduce((sum, r) => sum + r.failures, 0) }
}
export type TrackingResult = ReturnType<typeof selectTracking>
