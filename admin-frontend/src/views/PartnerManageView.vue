<template>
  <div class="wb-page wb-agent wb-partner">
    <div class="sub-head">
      <p class="page-desc">维护前台「生态合作」页（<b>/partner</b>）的<b>合作商目录</b>展示内容：分组 + 合作商卡片，支持新增 / 编辑 / 停用 / 删除。前台按分组顺序与组内排序展示，停用的分组 / 合作商不在前台出现。</p>
      <span class="demo-tag">演示数据 · 对齐前台 /partner 页面</span>
    </div>

    <!-- ===== 合作商目录 ===== -->
    <div>
      <div class="kpi-row pt-kpi">
        <div class="kpi"><div class="k-label">合作商总数</div><div class="k-value">{{ partners.length }}</div><div class="k-sub">覆盖 {{ groups.length }} 个分组 · 与前台目录同源</div></div>
        <div class="kpi"><div class="k-label">已启用（前台展示）</div><div class="k-value">{{ enabledCount }}</div><div class="k-sub">启用率 {{ enabledRate }}%</div></div>
        <div class="kpi"><div class="k-label">已停用（前台隐藏）</div><div class="k-value">{{ partners.length - enabledCount }}</div><div class="k-sub">停用后前台目录不展示该卡片</div></div>
        <div class="kpi"><div class="k-label">合作分组</div><div class="k-value">{{ groups.length }}</div><div class="k-sub">可新增 / 编辑 / 排序 / 删除</div></div>
      </div>

      <div class="pt-layout">
        <aside class="pt-groups">
          <div class="pt-groups-head"><span>合作分组</span><button class="pt-mini-add" @click="openGroupModal()">＋ 新增分组</button></div>
          <button class="pt-group-item" :class="{ active: filterGroup === 'all' }" @click="pickGroup('all')">
            <span class="pt-g-name">全部合作商</span><span class="pt-g-cnt">{{ partners.length }}</span>
          </button>
          <div v-for="g in sortedGroups" :key="g.id" class="pt-group-wrap">
            <button class="pt-group-item" :class="{ active: filterGroup === g.id, off: !g.enabled }" :title="g.desc" @click="pickGroup(g.id)">
              <span class="pt-g-name">{{ g.name }}<i v-if="!g.enabled" class="pt-g-off">停用</i></span><span class="pt-g-cnt">{{ groupCount(g.id) }}</span>
            </button>
            <span class="pt-g-ops">
              <button class="pt-g-op" @click.stop="openGroupModal(g)">编辑</button>
              <button class="pt-g-op danger" @click.stop="removeGroup(g)">删除</button>
            </span>
          </div>
          <p class="pt-groups-tip">点击分组筛选右侧列表；分组顺序即前台目录左侧分类顺序。</p>
        </aside>

        <section class="pt-main">
          <div class="filter-bar ag-filter pt-filter">
            <div class="f-item"><label>所属分组</label><div class="f-ctrl"><select v-model="filterGroup"><option value="all">全部分组</option><option v-for="g in sortedGroups" :key="g.id" :value="g.id">{{ g.name }}{{ g.enabled ? '' : '（已停用）' }}</option></select></div></div>
            <div class="f-item"><label>展示状态</label><div class="f-ctrl"><select v-model="filterStatus"><option value="all">全部</option><option value="on">已启用</option><option value="off">已停用</option></select></div></div>
            <div class="f-item pt-f-search"><label>搜索</label><div class="f-ctrl"><input v-model="kwInput" placeholder="合作商名称 / 简介 / 跳转链接" @keyup.enter="applySearch"></div></div>
            <span class="f-actions">
              <button class="btn btn-ghost" @click="resetFilter">重置</button>
              <button class="btn btn-primary" @click="applySearch">搜索</button>
              <button class="btn btn-ghost" @click="exportPartners">导出EXCEL</button>
              <button class="btn btn-primary" @click="openPartnerModal()">新增合作商</button>
            </span>
          </div>

          <div class="table-panel">
            <div class="table-scroll">
              <table class="dense">
                <thead><tr><th>排序</th><th>Logo</th><th>合作商名称</th><th>简介</th><th>所属分组</th><th>跳转链接</th><th>状态</th><th>更新时间</th><th class="op-col">操作</th></tr></thead>
                <tbody>
                  <tr v-for="r in pagedPartners" :key="r.id">
                    <td class="pt-sort">{{ r.sort }}</td>
                    <td>
                      <span class="pt-logo">
                        <img v-if="r.logo && !logoErr[r.id]" :src="r.logo" alt="" @error="logoErr[r.id] = true">
                        <i v-else>{{ r.name.slice(0, 1) }}</i>
                      </span>
                    </td>
                    <td class="pt-name">{{ r.name }}</td>
                    <td class="pt-desc">{{ r.desc || '—' }}</td>
                    <td><span class="pt-gtag">{{ groupName(r.groupId) }}</span></td>
                    <td class="ctime pt-href"><span v-if="r.href" class="link-a" :title="r.href">{{ r.href }}</span><span v-else class="op-none">—</span></td>
                    <td><span :class="r.enabled ? 'stt-ok' : 'stt-warn'">{{ r.enabled ? '已启用' : '已停用' }}</span></td>
                    <td class="ctime">{{ r.updatedAt }}</td>
                    <td class="op-col">
                      <button class="op-btn" @click="openPartnerModal(r)">编辑</button>
                      <button class="op-btn" :class="{ warn: r.enabled }" @click="togglePartner(r)">{{ r.enabled ? '停用' : '启用' }}</button>
                      <button class="op-btn warn" @click="removePartner(r)">删除</button>
                    </td>
                  </tr>
                  <tr v-if="!pagedPartners.length"><td colspan="9" class="pt-empty">没有符合条件的合作商，试试调整筛选条件，或点击右上角「新增合作商」添加</td></tr>
                </tbody>
              </table>
            </div>
            <div class="table-foot">
              <span class="tf-info">本页 {{ pagedPartners.length }} 条 · 共 {{ filteredPartners.length }} 家{{ filterSummary }}</span>
              <div class="pager">
                <span class="pg-total">共 {{ pageCount }} 页</span>
                <button class="pg-btn" :disabled="page === 1" title="首页" @click="goPage(1)">«</button>
                <button class="pg-btn" :disabled="page === 1" title="上一页" @click="goPage(page - 1)">‹</button>
                <template v-for="(it, i) in pageItems" :key="i">
                  <span v-if="it === '…'" class="pg-ellipsis">…</span>
                  <button v-else class="pg-num" :class="{ active: it === page }" @click="goPage(it)">{{ it }}</button>
                </template>
                <button class="pg-btn" :disabled="page === pageCount" title="下一页" @click="goPage(page + 1)">›</button>
                <button class="pg-btn" :disabled="page === pageCount" title="末页" @click="goPage(pageCount)">»</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- ===== 新增 / 编辑合作商弹窗 ===== -->
    <div v-if="pm.open" class="ag-modal" style="display:flex" @click.self="closePartnerModal">
      <div class="ag-modal-box" style="width:620px">
        <div class="ag-modal-head">
          <span class="tt">{{ pm.editId ? '编辑合作商' : '新增合作商' }}</span>
          <button class="drawer-close" @click="closePartnerModal">×</button>
        </div>
        <div class="ag-modal-body">
          <div class="ag-form-row">
            <div class="ag-field"><label>合作商名称<span class="req">*</span></label><input v-model="pm.name" placeholder="如：1688 / 亚马逊"></div>
            <div class="ag-field"><label>所属分组<span class="req">*</span></label><select v-model="pm.groupId"><option v-for="g in sortedGroups" :key="g.id" :value="g.id">{{ g.name }}{{ g.enabled ? '' : '（已停用）' }}</option></select></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>一句话简介</label><textarea v-model="pm.desc" rows="2" maxlength="80" placeholder="如：全球知名的B2B电子商务网上贸易平台（前台卡片展示 2 行，建议 30 字以内）"></textarea></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field">
              <label>Logo 地址</label>
              <input v-model="pm.logo" placeholder="https://…（留空时前台显示名称首字占位）">
              <div class="pt-logo-prev">
                <span class="pt-logo">
                  <img v-if="pm.logo.trim() && !pmLogoErr" :src="pm.logo.trim()" alt="" @error="pmLogoErr = true">
                  <i v-else>{{ (pm.name.trim() || '合').slice(0, 1) }}</i>
                </span>
                <span>前台卡片 Logo 预览（36 × 36，加载失败时回退名称首字）</span>
              </div>
            </div>
            <div class="ag-field"><label>跳转链接</label><input v-model="pm.href" placeholder="https://…（留空则前台卡片不可点击）"></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>组内排序</label><input v-model="pm.sort" inputmode="numeric" placeholder="留空自动排到组内末尾（数字越小越靠前）"></div>
            <div class="ag-field">
              <label>展示状态</label>
              <div class="pt-radio-row">
                <label class="pt-radio"><input v-model="pm.enabled" type="radio" :value="true"><span>启用（前台展示）</span></label>
                <label class="pt-radio"><input v-model="pm.enabled" type="radio" :value="false"><span>停用（前台隐藏）</span></label>
              </div>
            </div>
          </div>
          <div v-if="pm.tip" class="pt-form-tip">{{ pm.tip }}</div>
          <div class="ag-rules">
            <b>规则说明</b><br>
            1. 合作商名称在同一分组内不可重复；<br>
            2. 跳转链接 / Logo 地址需以 http:// 或 https:// 开头；留空时与前台一致：链接留空卡片不可点击、Logo 留空显示名称首字占位；<br>
            3. 组内排序数字越小越靠前，留空自动排到该分组末尾；<br>
            4. 停用后前台「合作商目录」不展示该卡片，可随时重新启用。
          </div>
        </div>
        <div class="ag-modal-foot">
          <button class="btn btn-ghost" @click="closePartnerModal">取消</button>
          <button class="btn btn-primary" @click="savePartnerModal">确定</button>
        </div>
      </div>
    </div>

    <!-- ===== 新增 / 编辑分组弹窗 ===== -->
    <div v-if="gm.open" class="ag-modal" style="display:flex" @click.self="closeGroupModal">
      <div class="ag-modal-box" style="width:540px">
        <div class="ag-modal-head">
          <span class="tt">{{ gm.editId ? '编辑合作分组' : '新增合作分组' }}</span>
          <button class="drawer-close" @click="closeGroupModal">×</button>
        </div>
        <div class="ag-modal-body">
          <div class="ag-form-row">
            <div class="ag-field"><label>分组名称<span class="req">*</span></label><input v-model="gm.name" placeholder="如：跨境物流 / 支付收款"></div>
            <div class="ag-field"><label>分组标识<span class="req">*</span></label><input v-model="gm.id" :disabled="!!gm.editId" placeholder="英文，如 logistics（创建后不可改）"></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>分组描述</label><textarea v-model="gm.desc" rows="2" placeholder="如：头程物流、海外仓与尾程派送服务商"></textarea></div>
          </div>
          <div class="ag-form-row">
            <div class="ag-field"><label>分组排序</label><input v-model="gm.sort" inputmode="numeric" placeholder="留空自动排到最后（数字越小越靠前）"></div>
            <div class="ag-field">
              <label>展示状态</label>
              <div class="pt-radio-row">
                <label class="pt-radio"><input v-model="gm.enabled" type="radio" :value="true"><span>启用（前台展示）</span></label>
                <label class="pt-radio"><input v-model="gm.enabled" type="radio" :value="false"><span>停用（前台隐藏）</span></label>
              </div>
            </div>
          </div>
          <div v-if="gm.tip" class="pt-form-tip">{{ gm.tip }}</div>
          <div class="ag-rules">
            <b>规则说明</b><br>
            1. 分组名称与分组标识均必填，标识仅可包含小写字母、数字与短横线（如 logistics），创建后不可修改；<br>
            2. 分组排序即前台目录左侧分类顺序，数字越小越靠前；<br>
            3. 分组下仍有合作商时不可删除，需先移出或删除合作商。
          </div>
        </div>
        <div class="ag-modal-foot">
          <button class="btn btn-ghost" @click="closeGroupModal">取消</button>
          <button class="btn btn-primary" @click="saveGroupModal">确定</button>
        </div>
      </div>
    </div>

    <!-- ===== 轻提示 ===== -->
    <div class="track-toast" :class="{ show: !!toast }">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
/**
 * 合作管理（对齐前台 /partner「生态合作」页）：
 * 合作商目录：左侧 7 个分组（可新增 / 编辑 / 排序 / 删除）+ 右侧合作商表（筛选 / 搜索 / 分页 / 导出EXCEL / 新增 / 编辑 / 停用启用 / 删除）。
 * 演示数据取自前台 PartnerPage 与 partnerDirectory.js（见 src/constants/partnerDemoData.ts），正式版接入真实合作管理接口后替换取数即可。
 */
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createExcelBlob } from '@/utils/excel'
import { PARTNER_GROUP_SEEDS, PARTNER_SEEDS } from '@/constants/partnerDemoData'

const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string): void {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2600)
}
onBeforeUnmount(() => { if (toastTimer) clearTimeout(toastTimer) })

function pad2(n: number): string { return String(n).padStart(2, '0') }
function nowStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}
function stampStr(): string {
  const d = new Date()
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`
}

/* ---------- 合作商目录：分组 + 合作商演示数据（124 家 / 7 分组，取自前台 partnerDirectory.js） ---------- */
interface PtGroup { id: string; name: string; desc: string; sort: number; enabled: boolean }
interface PtPartner {
  id: number; groupId: string; name: string; desc: string; logo: string; href: string
  sort: number; enabled: boolean; updatedAt: string
}

const groups = reactive<PtGroup[]>(PARTNER_GROUP_SEEDS.map((g, i) => ({ ...g, sort: (i + 1) * 10, enabled: true })))
const partners = reactive<PtPartner[]>([])

/** 演示数据默认停用 2 家（前台目录不展示，用于演示「已停用」状态与启停切换） */
const DEFAULT_OFF = new Set(['LiliBrowser免费指纹浏览器', '锦品出海'])
let partnerSeq = 1000
function seedUpdatedAt(i: number): string {
  return `2026-12-${pad2(1 + (i % 27))} ${pad2(9 + (i % 9))}:${pad2((i * 7) % 60)}:${pad2((i * 13) % 60)}`
}
let seedIdx = 0
PARTNER_GROUP_SEEDS.forEach(g => {
  ;(PARTNER_SEEDS[g.id] || []).forEach((p, i) => {
    partners.push({
      id: ++partnerSeq, groupId: g.id, name: p.name, desc: p.desc, logo: p.logo, href: p.href,
      sort: i + 1, enabled: !DEFAULT_OFF.has(p.name), updatedAt: seedUpdatedAt(seedIdx++)
    })
  })
})

const sortedGroups = computed(() => [...groups].sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id)))
function groupName(id: string): string { return groups.find(g => g.id === id)?.name || '未分组' }
function groupCount(id: string): number { return partners.filter(p => p.groupId === id).length }
const enabledCount = computed(() => partners.filter(p => p.enabled).length)
const enabledRate = computed(() => (partners.length ? (enabledCount.value / partners.length * 100).toFixed(1) : '0.0'))

/* ---------- 合作商目录：筛选 / 分页 ---------- */
const filterGroup = ref('all')
const filterStatus = ref<'all' | 'on' | 'off'>('all')
const kwInput = ref('')
const kwApplied = ref('')
const page = ref(1)
const PAGE_SIZE = 10

const groupOrder = computed<Record<string, number>>(() => Object.fromEntries(sortedGroups.value.map((g, i) => [g.id, i])))
/** 与前台一致的展示顺序：先按分组排序，再按组内排序 */
const orderedPartners = computed(() => [...partners].sort((a, b) =>
  (groupOrder.value[a.groupId] ?? 99) - (groupOrder.value[b.groupId] ?? 99) || a.sort - b.sort || a.id - b.id))
const filteredPartners = computed(() => {
  const kw = kwApplied.value.trim().toLowerCase()
  return orderedPartners.value.filter(p => {
    if (filterGroup.value !== 'all' && p.groupId !== filterGroup.value) return false
    if (filterStatus.value === 'on' && !p.enabled) return false
    if (filterStatus.value === 'off' && p.enabled) return false
    if (kw && !`${p.name} ${p.desc} ${p.href}`.toLowerCase().includes(kw)) return false
    return true
  })
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredPartners.value.length / PAGE_SIZE)))
watch([filterGroup, filterStatus, kwApplied], () => { page.value = 1 })
watch(pageCount, n => { if (page.value > n) page.value = n })
const pagedPartners = computed(() => filteredPartners.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const pageItems = computed<(number | '…')[]>(() => {
  const n = pageCount.value
  if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1)
  const cur = page.value
  const nums = [...new Set([1, n, cur - 1, cur, cur + 1])].filter(x => x >= 1 && x <= n).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  nums.forEach((x, i) => {
    if (i && x - nums[i - 1] > 1) out.push('…')
    out.push(x)
  })
  return out
})
const filterSummary = computed(() => {
  const parts: string[] = []
  if (filterGroup.value !== 'all') parts.push(`分组：${groupName(filterGroup.value)}`)
  if (filterStatus.value !== 'all') parts.push(filterStatus.value === 'on' ? '仅已启用' : '仅已停用')
  if (kwApplied.value.trim()) parts.push(`关键词「${kwApplied.value.trim()}」`)
  return parts.length ? ` · 筛选：${parts.join(' / ')}` : ''
})
function goPage(n: number): void { page.value = Math.min(Math.max(1, n), pageCount.value) }
function pickGroup(id: string): void { filterGroup.value = id }
function applySearch(): void {
  kwApplied.value = kwInput.value.trim()
  showToast(kwApplied.value ? `已按关键词「${kwApplied.value}」筛选：共 ${filteredPartners.value.length} 家合作商` : `已刷新列表：共 ${filteredPartners.value.length} 家合作商`)
}
function resetFilter(): void {
  filterGroup.value = 'all'
  filterStatus.value = 'all'
  kwInput.value = ''
  kwApplied.value = ''
  showToast('已重置筛选条件')
}

/* ---------- 合作商目录：导出EXCEL（按当前筛选结果） ---------- */
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
async function exportPartners(): Promise<void> {
  if (!filteredPartners.value.length) { ElMessage.warning('当前筛选条件下没有可导出的合作商'); return }
  const rows = filteredPartners.value.map(p => [
    groupName(p.groupId), p.sort, p.name, p.desc, p.logo, p.href, p.enabled ? '已启用' : '已停用', p.updatedAt
  ])
  const blob = await createExcelBlob('合作商目录', [
    { header: '所属分组', width: 14 }, { header: '排序', width: 8, kind: 'integer' }, { header: '合作商名称', width: 24 },
    { header: '简介', width: 42 }, { header: 'Logo 地址', width: 46 }, { header: '跳转链接', width: 42 },
    { header: '状态', width: 10 }, { header: '更新时间', width: 21, kind: 'datetime' }
  ], rows)
  const file = `合作商目录_${stampStr()}.xlsx`
  downloadBlob(blob, file)
  showToast(`已导出 ${rows.length} 家合作商：${file}`)
}

/* ---------- 合作商目录：行操作（停用 / 启用 / 删除） ---------- */
const logoErr = reactive<Record<number, boolean>>({})
function togglePartner(r: PtPartner): void {
  r.enabled = !r.enabled
  r.updatedAt = nowStr()
  showToast(r.enabled ? `已启用「${r.name}」，前台目录恢复展示` : `已停用「${r.name}」，前台目录不再展示该卡片`)
}
async function removePartner(r: PtPartner): Promise<void> {
  try {
    await ElMessageBox.confirm(`删除合作商「${r.name}」？删除后前台「${groupName(r.groupId)}」分组不再展示该卡片，且不可恢复。`, '确认删除', {
      type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消'
    })
  } catch { return }
  const i = partners.findIndex(p => p.id === r.id)
  if (i >= 0) partners.splice(i, 1)
  showToast(`已删除合作商「${r.name}」，前台「${groupName(r.groupId)}」分组同步移除该卡片`)
}

/* ---------- 合作商目录：新增 / 编辑合作商弹窗 ---------- */
const pm = reactive<{
  open: boolean; editId: number; groupId: string; name: string; desc: string; logo: string; href: string; sort: string; enabled: boolean; tip: string
}>({ open: false, editId: 0, groupId: '', name: '', desc: '', logo: '', href: '', sort: '', enabled: true, tip: '' })
const pmLogoErr = ref(false)
watch(() => pm.logo, () => { pmLogoErr.value = false })
watch(() => [pm.name, pm.groupId, pm.href, pm.logo, pm.sort], () => { if (pm.tip) pm.tip = '' })

function openPartnerModal(row?: PtPartner): void {
  pm.tip = ''
  pmLogoErr.value = false
  if (row) {
    pm.editId = row.id; pm.groupId = row.groupId; pm.name = row.name; pm.desc = row.desc; pm.logo = row.logo
    pm.href = row.href; pm.sort = String(row.sort); pm.enabled = row.enabled
  } else {
    // 新增：输入框默认全空（仅占位），所属分组默认带出左侧当前选中的分组
    pm.editId = 0
    pm.groupId = filterGroup.value !== 'all' ? filterGroup.value : (sortedGroups.value[0]?.id || '')
    pm.name = ''; pm.desc = ''; pm.logo = ''; pm.href = ''; pm.sort = ''; pm.enabled = true
  }
  pm.open = true
}
function closePartnerModal(): void { pm.open = false }
function savePartnerModal(): void {
  const name = pm.name.trim()
  const desc = pm.desc.trim()
  const logo = pm.logo.trim()
  const href = pm.href.trim()
  if (!name) { pm.tip = '请填写合作商名称'; return }
  if (!pm.groupId) { pm.tip = '请选择所属分组'; return }
  if (href && !/^https?:\/\//i.test(href)) { pm.tip = '跳转链接需以 http:// 或 https:// 开头（留空则前台卡片不可点击）'; return }
  if (logo && !/^https?:\/\//i.test(logo)) { pm.tip = 'Logo 地址需以 http:// 或 https:// 开头（留空则前台显示名称首字占位）'; return }
  if (partners.some(p => p.groupId === pm.groupId && p.name === name && p.id !== pm.editId)) {
    pm.tip = `「${groupName(pm.groupId)}」分组下已存在同名合作商「${name}」，请修改名称或更换分组`
    return
  }
  const sortNum = Number(pm.sort)
  const validSort = pm.sort.trim() !== '' && Number.isInteger(sortNum) && sortNum > 0
  const editing = pm.editId ? partners.find(p => p.id === pm.editId) : undefined
  if (editing) {
    editing.groupId = pm.groupId
    editing.name = name
    editing.desc = desc
    editing.logo = logo
    editing.href = href
    editing.enabled = pm.enabled
    if (validSort) editing.sort = sortNum
    editing.updatedAt = nowStr()
    logoErr[editing.id] = false
    pm.open = false
    ElMessage.success(`已保存合作商「${name}」：所属分组「${groupName(editing.groupId)}」、排序 ${editing.sort}、状态 ${editing.enabled ? '已启用' : '已停用'}`)
    return
  }
  const maxSort = Math.max(0, ...partners.filter(p => p.groupId === pm.groupId).map(p => p.sort))
  const row: PtPartner = {
    id: ++partnerSeq, groupId: pm.groupId, name, desc, logo, href,
    sort: validSort ? sortNum : maxSort + 1, enabled: pm.enabled, updatedAt: nowStr()
  }
  partners.push(row)
  logoErr[row.id] = false
  pm.open = false
  // 清掉可能遮挡新行的筛选条件，并翻到新合作商所在页
  kwInput.value = ''
  kwApplied.value = ''
  filterStatus.value = 'all'
  if (filterGroup.value !== 'all' && filterGroup.value !== row.groupId) filterGroup.value = 'all'
  void nextTick(() => {
    const idx = filteredPartners.value.findIndex(p => p.id === row.id)
    if (idx >= 0) page.value = Math.floor(idx / PAGE_SIZE) + 1
  })
  ElMessage.success(`已新增合作商「${name}」，排入「${groupName(row.groupId)}」第 ${row.sort} 位（${row.enabled ? '已启用，前台展示' : '已停用，前台不展示'}）`)
}

/* ---------- 合作商目录：新增 / 编辑分组弹窗 ---------- */
const gm = reactive<{ open: boolean; editId: string; id: string; name: string; desc: string; sort: string; enabled: boolean; tip: string }>({
  open: false, editId: '', id: '', name: '', desc: '', sort: '', enabled: true, tip: ''
})
watch(() => [gm.name, gm.id, gm.sort], () => { if (gm.tip) gm.tip = '' })
function openGroupModal(g?: PtGroup): void {
  gm.tip = ''
  if (g) {
    gm.editId = g.id; gm.id = g.id; gm.name = g.name; gm.desc = g.desc; gm.sort = String(g.sort); gm.enabled = g.enabled
  } else {
    gm.editId = ''; gm.id = ''; gm.name = ''; gm.desc = ''; gm.sort = ''; gm.enabled = true
  }
  gm.open = true
}
function closeGroupModal(): void { gm.open = false }
function saveGroupModal(): void {
  const name = gm.name.trim()
  const id = gm.id.trim().toLowerCase()
  if (!name) { gm.tip = '请填写分组名称'; return }
  if (!gm.editId) {
    if (!id) { gm.tip = '请填写分组标识（英文，如 logistics）'; return }
    if (!/^[a-z][a-z0-9-]*$/.test(id)) { gm.tip = '分组标识需以小写字母开头，仅可包含小写字母、数字与短横线'; return }
    if (groups.some(g => g.id === id)) { gm.tip = `分组标识「${id}」已存在，请更换`; return }
  }
  const sortNum = Number(gm.sort)
  const validSort = gm.sort.trim() !== '' && Number.isInteger(sortNum) && sortNum > 0
  if (gm.editId) {
    const g = groups.find(x => x.id === gm.editId)
    if (g) {
      g.name = name; g.desc = gm.desc.trim(); g.enabled = gm.enabled
      if (validSort) g.sort = sortNum
    }
    gm.open = false
    ElMessage.success(`已保存分组「${name}」：${gm.enabled ? '已启用，前台目录展示该分类' : '已停用，前台目录隐藏该分类'}`)
    return
  }
  const maxSort = Math.max(0, ...groups.map(g => g.sort))
  groups.push({ id, name, desc: gm.desc.trim(), sort: validSort ? sortNum : maxSort + 10, enabled: gm.enabled })
  gm.open = false
  ElMessage.success(`已新增分组「${name}」，前台目录左侧新增「${name}」分类入口`)
}
async function removeGroup(g: PtGroup): Promise<void> {
  const cnt = groupCount(g.id)
  if (cnt > 0) {
    ElMessage.warning(`「${g.name}」分组下还有 ${cnt} 家合作商，请先移出或删除合作商后再删除分组`)
    return
  }
  try {
    await ElMessageBox.confirm(`删除分组「${g.name}」？删除后前台目录左侧不再展示该分类入口。`, '确认删除', {
      type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消'
    })
  } catch { return }
  const i = groups.findIndex(x => x.id === g.id)
  if (i >= 0) groups.splice(i, 1)
  if (filterGroup.value === g.id) filterGroup.value = 'all'
  showToast(`已删除分组「${g.name}」`)
}
</script>
