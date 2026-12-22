<template>
  <section aria-label="报告转化分析">
    <div class="report-tools">
      <h3>报告使用分析</h3>
      <div class="seg" aria-label="查看来源">
        <button v-for="s in sources" :key="s" :aria-pressed="source === s" @click="source = s">{{ s }}</button>
      </div>
      <span class="guide">自动展开 {{ stats.auto }} 次，不计主动点击</span>
      <button class="link-btn" :aria-expanded="explain" @click="explain = !explain">{{ explain ? '收起口径' : '统计口径' }}</button>
    </div>
    <div v-if="explain" class="rules">
      <p><b>点击归因：</b>以主动点击当日计入分母。成功预览后，同一次打开 30 分钟内至少有一次文件返回成功才算转化；再次打开同一报告后重新计算。超时、失败、自动展开、对话直接导出都不计主动转化。</p>
      <p><b>下载次数：</b>按结果当日累计成功请求，包含超窗成功。原报告和表格分别计次，两者都成功只算一次综合转化。返回成功不代表文件已保存到本地。</p>
      <p><b>筛选范围：</b>报告按生成、打开或下载结果命中日期；生成数只计入选报告中当期生成的份数。重复查看率 = 当前范围内同一用户对同一报告首次以外的主动点击数 ÷ 主动点击数。无分母显示「—」。</p>
    </div>
    <div class="kpi-row tracking-kpis">
      <div v-for="[label, value, note] in cards" :key="label" class="kpi">
        <div class="k-label">{{ label }}</div><div class="k-value">{{ value }}</div><div class="k-sub">{{ note }}</div>
      </div>
    </div>
    <div class="analysis-grid">
      <div class="panel">
        <div class="chart-head"><h3>点击后的结果</h3><span>每次主动点击只计一类</span></div>
        <div v-for="(label, i) in labels" :key="label" class="result-row">
          <span>{{ label }}</span><span class="rail"><i :style="bar(stats.buckets[i], stats.clicks, colors[i])"></i></span>
          <b>{{ stats.buckets[i] }} 次</b><span class="pct">{{ rate(stats.buckets[i], stats.clicks) }}</span>
        </div>
        <div class="chart-foot">重复查看率 <b>{{ rate(stats.repeat, stats.clicks) }}</b>（{{ stats.repeat }} 次） · 预览后下载率 <b>{{ rate(stats.converted, stats.previews) }}</b></div>
      </div>
      <div class="panel">
        <div class="chart-head"><h3>综合下载转化率</h3>
          <div class="seg"><button :aria-pressed="group === 'platform'" @click="group = 'platform'">按平台</button><button :aria-pressed="group === 'expert'" @click="group = 'expert'">按专家</button></div>
        </div>
        <div class="compare">
          <div v-for="g in groups" :key="g.name" class="result-row" :title="`${g.name}：${g.converted} 次转化 / ${g.clicks} 次主动点击`">
            <span>{{ g.name }}</span><span class="rail"><i :style="bar(g.converted, g.clicks, 'var(--green)')"></i></span>
            <b>{{ g.converted }} / {{ g.clicks }}</b><span class="pct">{{ rate(g.converted, g.clicks) }}</span>
          </div>
          <div v-if="!groups.length" class="guide">当前条件下暂无可对比的报告</div>
        </div>
        <div class="chart-foot">转化次数 / 主动点击次数 · 含可下载表格的点击转化率 <b>{{ rate(stats.tables, stats.eligible) }}</b>（{{ stats.tables }}/{{ stats.eligible }}）</div>
      </div>
    </div>
    <div class="table-panel">
      <div class="panel-head">
        <h3>报告明细 <small class="guide">{{ data.rows.length }} 份 · 点击名称预览</small></h3>
        <span class="guide">{{ data.failures }} 次下载失败 · 成功次数按文件返回计，转化按打开去重</span>
      </div>
      <div class="table-scroll">
        <table class="tracking-table">
          <thead><tr><th>报告名称 / 生成时间</th><th>用户</th><th>平台 / 所属专家</th><th>点击 / 回看</th><th>预览成功</th><th>原报告 / 表格下载</th><th>下载状态</th><th>综合转化率</th><th>最后查看</th><th class="ops">操作</th></tr></thead>
          <tbody>
            <tr v-for="r in data.rows" :key="r.doc.id" :class="{internal: r.doc.user.internal}">
              <td><button class="file-link" @click="emit('preview', r.doc.report)">{{ r.doc.report.name }}</button>
                <small>{{ r.doc.report.filename.split('.').pop()?.toUpperCase() }} · {{ r.doc.generated.slice(5, 16) }}</small></td>
              <td><TrackingUserCell :user="r.doc.user" /></td>
              <td><span class="plat-tag">{{ r.doc.platform }}</span><small>{{ r.doc.expert }}</small></td>
              <td>{{ r.stats.clicks }} / {{ r.stats.history }}<small v-if="r.stats.auto">自动展开 {{ r.stats.auto }}</small></td>
              <td>{{ r.stats.previews }} 次</td>
              <td>{{ r.original }} / {{ r.doc.hasTable ? r.table : '无可下载表格' }}<small v-if="r.failures" class="error">另有 {{ r.failures }} 次失败</small></td>
              <td><span class="evt-tag" :class="r.status === '未下载' ? 'evt-aux' : 'evt-send'">{{ r.status }}</span></td>
              <td><b>{{ rate(r.stats.converted, r.stats.clicks) }}</b><small>{{ r.stats.converted }} / {{ r.stats.clicks }}</small></td>
              <td>{{ r.last?.slice(5, 16) || '—' }}</td>
              <td class="ops"><button class="link-btn" @click="emit('trace', r.doc)">行为明细</button><button class="link-btn" @click="emit('chat', r.doc)">对话 ↗</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!data.rows.length" class="tracking-empty">暂无符合条件的报告，请调整筛选条件。</div>
      <div v-else class="table-foot">共 {{ data.rows.length }} 份报告 · 回看指从历史对话主动打开报告，最后查看取最近一次主动预览成功时间。</div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { DemoReport } from '@/constants/workbenchDemoData'
import { sources, rate, type TrackingResult, type TrackedReport } from '@/constants/reportTracking'
import TrackingUserCell from './TrackingUserCell.vue'
const props = defineProps<{ data: TrackingResult }>()
const source = defineModel<string>('source', { required: true })
const emit = defineEmits<{ preview: [report: DemoReport]; trace: [doc: TrackedReport]; chat: [doc: TrackedReport] }>()
const explain = ref(false)
const group = ref<'platform' | 'expert'>('platform')
const stats = computed(() => props.data.stats)
const labels = ['仅下载原报告', '仅下载表格', '两者都下载', '预览后未转化', '预览失败']
const colors = ['#246b60', '#5387c1', '#886ac1', '#94a9a6', '#c57557']
function bar(n: number, d: number, background: string) { return { width: d ? `${100 * n / d}%` : '0%', background } }
const cards = computed(() => {
  const s = stats.value
  return [
    ['报告生成数', `${props.data.generated} 份`, `当前范围共 ${props.data.rows.length} 份报告`],
    ['报告点击次数', `${s.clicks} 次`, `点击用户 ${s.users} 人 · 历史回看 ${s.history} 次`],
    ['预览成功率', rate(s.previews, s.clicks), `成功 ${s.previews} 次 · 失败 ${s.clicks - s.previews} 次`],
    ['原报告下载', `${props.data.originals} 次`, `转化 ${s.originals} 次 · ${rate(s.originals, s.clicks)}`],
    ['报告内表格下载', `${props.data.tables} 次`, `转化 ${s.tables} 次 · ${rate(s.tables, s.clicks)}`],
    ['综合下载转化率', rate(s.converted, s.clicks), `成功转化 ${s.converted} / ${s.clicks} 次点击`]
  ]
})
const groups = computed(() => {
  const map = new Map<string, { name: string; clicks: number; converted: number }>()
  for (const { doc, stats: s } of props.data.rows) {
    const name = doc[group.value]
    const item = map.get(name) || { name, clicks: 0, converted: 0 }
    item.clicks += s.clicks
    item.converted += s.converted
    map.set(name, item)
  }
  return [...map.values()].sort((a, b) => (b.converted / b.clicks || 0) - (a.converted / a.clicks || 0) || b.clicks - a.clicks)
})
</script>

<style scoped>
.report-tools,.chart-head,.seg {display:flex;align-items:center;gap:10px}
.report-tools {margin-bottom:12px;flex-wrap:wrap}
.report-tools .guide {margin-left:auto}
.report-tools h3,.chart-head h3 {font-size:14px;color:var(--green-deep);margin:0}
.seg {gap:2px;padding:3px;background:#ebf1ef;border-radius:8px}
.seg button {font:inherit;font-size:12px;color:#536863;padding:5px 12px;cursor:pointer;border:0;border-radius:6px;background:transparent}
.seg button[aria-pressed=true] {background:#fff;color:var(--green);font-weight:600;box-shadow:0 1px 3px #153a301c}
.rules {font-size:12px;line-height:1.8;background:#f8fcfb;padding:10px 14px;margin-bottom:12px;border-left:3px solid var(--green)}
.tracking-kpis .kpi:last-child {background:var(--green-deep);border-color:var(--green-deep)}
.tracking-kpis .kpi:last-child>* {color:#d1ebe3}
.tracking-kpis .kpi:last-child .k-value {color:white}
.analysis-grid {display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}
.analysis-grid .panel {min-width:0;display:flex;flex-direction:column;padding:12px 16px}
.chart-head {justify-content:space-between;min-height:32px;margin-bottom:4px;font-size:11px;color:var(--muted)}
.result-row {display:grid;grid-template-columns:118px 1fr 46px 55px;gap:8px;align-items:center;min-height:27px;font-size:12px;font-variant-numeric:tabular-nums}
.result-row b,.pct {text-align:right;color:var(--green-deep)}
.rail {background:#edf2f0;height:8px;border-radius:6px;overflow:hidden}
.rail i {display:block;height:100%;border-radius:6px}
.compare {overflow-y:auto;max-height:135px;flex:1}
.chart-foot {margin-top:9px;border-top:1px solid var(--border);padding-top:9px;font-size:11px;color:var(--muted)}
.chart-foot b {color:var(--green-deep)}
.error {color:#af412c}
@media(max-width:1150px){.analysis-grid{grid-template-columns:1fr}.compare{flex:auto}}
</style>
