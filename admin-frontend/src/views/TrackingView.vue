<template>
  <div class="wb-page wb-track">
    <div class="sub-head">
      <p class="page-desc">记录 Agent 工作台的对话、报告查看与下载行为。仅「开始查询」发送计入使用量；对话内容仅管理员可见。</p>
      <span class="demo-tag">演示数据 · 正式版接入真实埋点 API</span>
    </div>

    <div class="tabs" style="margin-bottom:12px">
      <button class="tab" :class="{ active: trackTab === 'evt' }" @click="switchTrackTab('evt')">事件明细<span class="t-cnt">{{ data.eventRows.length }} 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'skl' }" @click="switchTrackTab('skl')">技能明细<span class="t-cnt">310 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'mcpd' }" @click="switchTrackTab('mcpd')">MCP明细<span class="t-cnt">128 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'rdl' }" @click="switchTrackTab('rdl')">报告明细<span class="t-cnt">{{ data.rows.length }} 份</span></button>
      <button class="tab" :class="{ active: trackTab === 'exp' }" @click="switchTrackTab('exp')">专家明细<span class="t-cnt">402 条</span></button>
      <button class="tab" :class="{ active: trackTab === 'rex' }" @click="switchTrackTab('rex')">导出明细<span class="t-cnt">{{ data.exportRows.length }} 条</span></button>
    </div>

    <div class="filter-bar">
      <div class="f-item"><label>用户类型</label><select v-model="trackFilters.userType"><option>全部</option><option>有维AI 用户</option><option>内部人员</option></select></div>
      <!-- v58 使用方向：用户是冲着 Agent（专家/技能对话）还是只用 MCP（工具接入）；公共筛选，跨页签沿用 -->
      <div class="f-item"><label>使用方向</label><select v-model="trackFilters.usageDirection"><option>全部</option><option>Agent 用户</option><option>MCP 用户</option><option>Agent + MCP 用户</option></select></div>
      <div v-if="trackTab === 'evt'" class="f-item"><label>事件类型</label><select v-model="trackFilters.eventType"><option v-for="e in eventTypes" :key="e">{{ e }}</option></select></div>
      <div v-if="trackTab === 'rdl'" class="f-item"><label>下载状态</label><select v-model="trackFilters.status"><option>全部</option><option>未下载</option><option>仅报告</option><option>仅表格</option><option>两者均下载</option></select></div>
      <div v-if="trackTab === 'rex'" class="f-item"><label>导出来源</label><select v-model="trackFilters.exportSource"><option>全部</option><option>对话内直接导出</option><option>报告内表格下载</option></select></div>
      <div class="f-item"><label>页面</label><select v-model="trackFilters.page"><option>全部</option><option>Agent 工作台</option><option>MCP 接入页</option><option>定价页</option></select></div>
      <div class="f-item"><label>平台</label><select v-model="trackFilters.platform"><option>全部</option><option>全平台</option><option>1688</option><option>亚马逊</option><option>TEMU</option><option>TikTok</option><option>OZON</option></select></div>
      <div class="f-item"><label>专家</label><select v-model="trackFilters.expert"><option>全部</option><option>全平台选品总专家</option><option>1688 选品专家</option><option>亚马逊选品专家</option><option>TikTok 选品专家</option><option>TEMU 选品专家</option><option>OZON 选品专家</option></select></div>
      <div class="f-item"><label>用户</label><input v-model="trackFilters.user" placeholder="手机号 / 微信昵称 / ID" @keyup.enter="trackSearch"></div>
      <div class="f-item"><label>日期</label><input type="date" v-model="trackFilters.dateFrom"><span style="color:var(--muted)">至</span><input type="date" v-model="trackFilters.dateTo"></div>
      <span class="f-actions">
        <button class="btn btn-primary" @click="trackSearch">查询</button>
        <button class="btn btn-ghost" @click="trackReset">重置</button>
      </span>
    </div>
    <div class="filter-echo">
      <span class="fe-dot"></span><span><b>{{ echoPrefix }}</b>：{{ echoBody }}</span>
      <button v-if="focusDoc && linkedTab" class="focus-doc" @click="trackFilters.reportId = ''">{{ focusDoc.report.name }} × 取消限定</button>
      <span v-if="invalidDate" class="stt-fail">开始日期不能晚于结束日期</span>
      <span v-else class="fe-sub">切换页签保留公共条件，专项筛选仅作用于对应页签</span>
    </div>
    <div v-if="trackTab !== 'rdl'" class="kpi-row tracking-kpis">
      <div v-for="[label, value, note] in summaryCards" :key="label" class="kpi">
        <div class="k-label">{{ label }}</div><div class="k-value">{{ value }}</div><div class="k-sub">{{ note }}</div>
      </div>
    </div>

    <!-- ① 事件明细 -->
    <div v-if="trackTab === 'evt'" class="table-panel">
      <div class="panel-head"><h3>事件明细 <small class="guide">{{ data.eventRows.length }} 条 · 时间倒序</small></h3>
        <span class="guide">按钮点击与请求结果分别记录，只有成功结果计入下载次数</span>
      </div>
      <div class="table-scroll">
        <table class="tracking-table">
          <thead><tr><th>时间</th><th>用户</th><th>使用方向</th><th>事件 / 结果</th><th>对象 / 平台</th><th>页面 / 专家</th><th>对话内容 / 行为说明</th><th class="ops">操作</th></tr></thead>
          <tbody>
            <tr v-for="e in pageEvents" :key="e.id" :class="{internal: e.user.internal}">
              <td>{{ e.time.slice(5) }}<small v-if="e.openId || e.visitId">{{ e.openId || e.visitId }}</small></td>
              <td><TrackingUserCell :user="e.user" /></td>
              <td><span class="dir-tag" :class="dirClass(e.user.id)" :title="`使用方向：${dirLabel(e.user.id)}`">{{ dirLabel(e.user.id) }}</span></td>
              <td>
                <span class="evt-tag" :class="e.ok === false ? 'stt-fail' : 'evt-' + e.tone">{{ e.label }}</span>
                <small :class="{ 'failure-text': e.ok === false }">{{ [e.source, phaseText(e)].filter(Boolean).join(' · ') }}</small>
              </td>
              <td>
                <button v-if="e.doc" class="file-link" @click="locate('rdl', e.doc)">{{ e.doc.report.name }}</button>
                <span v-else>{{ eventObject(e) }}</span>
                <small>{{ e.platform }}</small>
              </td>
              <td>{{ e.page }}<small>{{ e.expert }}</small></td>
              <td class="qtext" :title="e.note">{{ e.note }}</td>
              <td class="ops">
                <button class="link-btn" @click="openDrawer(e)">{{ e.record.convId ? '对话' : '详情' }}</button>
                <button v-if="e.doc" class="link-btn" @click="showTrace(e.doc, e.openId)">行为明细</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!pageEvents.length" class="tracking-empty">暂无符合条件的事件，请调整筛选条件。</div>
      <div v-else class="table-foot">
        <span>第 {{ (eventPage - 1) * pageSize + 1 }}–{{ (eventPage - 1) * pageSize + pageEvents.length }} 条 / 共 {{ data.eventRows.length }} 条</span>
        <div class="pager">
          <button class="pg-btn" :disabled="eventPage === 1" @click="eventPage--">上一页</button>
          <button v-for="n in pageCount" :key="n" class="pg-num" :class="{active: n === eventPage}" @click="eventPage = n">{{ n }}</button>
          <button class="pg-btn" :disabled="eventPage === pageCount" @click="eventPage++">下一页</button>
        </div>
      </div>
    </div>

    <!-- ② 技能明细 -->
    <div v-show="trackTab === 'skl'">
      <div class="panel funnel" style="margin-bottom:12px">
        <div class="name-head">
          <h3>技能使用明细<small>近 14 天 · 按技能名称统计 · 共 310 次</small></h3>
          <span class="name-note">漏斗：点击「使用技能」310 · 弹窗选定专家 245 · 开始查询 256</span>
        </div>
        <div class="name-scroll">
          <div v-for="(s, si) in skillBreakdown" :key="s.name" class="name-row" :title="`${s.name} · ${s.expert} · ${s.count} 次`">
            <span class="name-idx">{{ si + 1 }}</span>
            <span class="name-title">{{ s.name }}<em>{{ s.expert }} · {{ s.platform }}</em></span>
            <div class="name-track"><div class="name-fill" :style="{ width: s.pct + '%', background: s.color }"></div></div>
            <span class="name-count">{{ s.count }} 次</span>
          </div>
        </div>
      </div>
      <div class="table-panel">
        <div class="panel-head"><h3>技能明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 310 条 · 展示最近 8 条</small></h3><span style="font-size:11px;color:var(--muted)">每行可看：技能名称 / 所属专家 / 平台 / 用户 / 行为 / 结果</span></div>
        <div class="table-scroll">
          <table>
          <thead><tr><th>时间</th><th>用户</th><th>使用方向</th><th>技能名称</th><th>所属专家</th><th>平台</th><th>行为</th><th>结果</th></tr></thead>
          <tbody>
            <tr><td>12-18 10:21</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>达人带货分析</b></td><td>TikTok 选品专家</td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 10:20</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>达人带货分析</b></td><td>TikTok 选品专家</td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-aux">选定专家</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 10:19</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>达人带货分析</b></td><td>TikTok 选品专家</td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-dl">点击「使用技能」</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:31</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>图搜寻源</b></td><td>1688 选品专家</td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-aux">选定专家</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:30</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>图搜寻源</b></td><td>1688 选品专家</td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-dl">点击「使用技能」</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><b>竞品分析</b></td><td>亚马逊选品专家</td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-18 08:40</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>商品筛选</b></td><td>亚马逊选品专家</td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-17 18:40</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>供应商分析</b></td><td>1688 选品专家</td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td><span class="stt-ok">成功</span></td></tr>
          </tbody>
        </table>
        </div>
        <div class="table-foot"><span class="tf-info">近 14 天共 310 次技能触达（点击 310 · 选定 245 · 开始查询 256）</span><div class="pager"><span class="pg-total">共 31 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">31</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- ③ MCP明细 -->
    <div class="table-panel" v-show="trackTab === 'mcpd'">
      <div class="panel-head"><h3>MCP明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 128 条 · 展示最近 8 条</small></h3><span style="font-size:11px;color:var(--muted)">每行可看：平台 / 操作类型 / 接入方式 / 用户 / 说明 / 结果</span></div>
      <div class="table-scroll">
        <table>
        <thead><tr><th>时间</th><th>用户</th><th>使用方向</th><th>平台</th><th>操作类型</th><th>接入方式</th><th>说明</th><th>结果</th></tr></thead>
        <tbody>
          <tr><td>12-18 11:02</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="plat-tag">全平台</span></td><td><span class="evt-tag evt-mcp">复制密钥</span></td><td>聚合接入</td><td class="qtext">复制访问密钥 m2_1p80ed…（全平台授权）</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 10:48</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td>单平台接入</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/tiktok</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 10:31</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="plat-tag">全平台</span></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td>聚合接入</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/all</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 09:55</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-mcp">复制配置</span></td><td>单平台接入</td><td class="qtext">复制 Claude Desktop 配置 JSON</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-18 09:34</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><span class="plat-tag">TEMU</span></td><td><span class="evt-tag evt-aux">查看接入文档</span></td><td>—</td><td class="qtext">查看「Cursor 接入」指引</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-17 17:05</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15088378214</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><span class="dir-tag dir-mcp" title="使用方向：MCP 用户">MCP 用户</span></td><td><span class="plat-tag">OZON</span></td><td><span class="evt-tag evt-mcp">生成密钥</span></td><td>单平台接入</td><td class="qtext">新建访问密钥 m2_7c31aa…</td><td><span class="stt-ok">成功</span></td></tr>
          <tr class="internal"><td>12-17 16:48</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><span class="plat-tag">全平台</span></td><td><span class="evt-tag evt-mcp">复制地址</span></td><td>聚合接入</td><td class="qtext">复制 https://mcp.youweiai.net/mcp/all</td><td><span class="stt-ok">成功</span></td></tr>
          <tr><td>12-17 15:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-aux">查看接入文档</span></td><td>—</td><td class="qtext">查看「Dify 接入」指引</td><td><span class="stt-ok">成功</span></td></tr>
        </tbody>
      </table>
      </div>
      <div class="table-foot"><span class="tf-info">近 14 天共 128 次 MCP 接入操作（复制密钥 36 · 复制地址 58 · 文档/配置 34）</span><div class="pager"><span class="pg-total">共 13 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">13</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
    </div>

    <!-- ④ 报告明细 -->
    <ReportAnalysis v-if="trackTab === 'rdl'" v-model:source="trackFilters.source" :data="data"
      @preview="openReport" @trace="showTrace" @chat="openChat" />

    <!-- ⑤ 专家明细 -->
    <div v-show="trackTab === 'exp'">
      <div class="panel funnel" style="margin-bottom:12px">
        <div class="name-head">
          <h3>专家使用明细<small>近 14 天 · 按专家名称统计 · 共 402 次</small></h3>
          <span class="name-note">漏斗：点击专家卡片 402 · 点「立即使用」193 · 开始查询 217</span>
        </div>
        <div class="name-scroll">
          <div v-for="(s, si) in expertBreakdown" :key="s.name" class="name-row" :title="`${s.name} · ${s.count} 次`">
            <span class="name-idx">{{ si + 1 }}</span>
            <span class="name-title">{{ s.name }}<em>{{ s.platform }}</em></span>
            <div class="name-track"><div class="name-fill" :style="{ width: s.pct + '%', background: s.color }"></div></div>
            <span class="name-count">{{ s.count }} 次</span>
          </div>
        </div>
      </div>
      <div class="table-panel">
        <div class="panel-head"><h3>专家明细<small style="color:var(--muted);font-weight:normal;font-size:11px;margin-left:8px">近 14 天 · 共 402 条 · 展示最近 8 条</small></h3><span style="font-size:11px;color:var(--muted)">每行可看：专家名称 / 平台 / 用户 / 行为 / 说明 / 结果</span></div>
        <div class="table-scroll">
          <table>
          <thead><tr><th>时间</th><th>用户</th><th>使用方向</th><th>专家名称</th><th>平台</th><th>行为</th><th>说明</th><th>结果</th></tr></thead>
          <tbody>
            <tr><td>12-18 10:21</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17689946861</span><span class="unick">有维6861</span></div><div class="u-line2"><span class="uplan">运营赠送套餐</span><span class="uexp soon">到期 2027-01-11（剩 24 天）</span><span class="ucred">剩余 51,709 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>TikTok 选品专家</b></td><td><span class="plat-tag">TikTok</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">技能「达人带货分析」发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 10:02</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13762429498</span><span class="unick">五尺二寸11</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp ok">到期 2027-02-28</span><span class="ucred">剩余 8,420 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><b>TEMU 选品专家</b></td><td><span class="plat-tag">TEMU</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">直接输入发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-18 09:58</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>亚马逊选品专家</b></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">直接输入发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:12</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><b>亚马逊选品专家</b></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-aux">点「立即使用」</span></td><td class="qtext">从专家卡片进入</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-18 09:10</td><td><div class="ucell"><div class="u-line1"><span class="uphone">18850649822</span><span class="unick">阿澄</span></div><div class="u-line2"><span class="uplan">旗舰版</span><span class="uexp ok">到期 2027-03-15</span><span class="ucred">剩余 13,900 积分</span></div></div></td><td><span class="dir-tag dir-agent" title="使用方向：Agent 用户">Agent 用户</span></td><td><b>亚马逊选品专家</b></td><td><span class="plat-tag">亚马逊</span></td><td><span class="evt-tag evt-dl">点击专家卡片</span></td><td class="qtext">工作台推荐位</td><td><span class="stt-ok">成功</span></td></tr>
            <tr class="internal"><td>12-17 18:40</td><td><div class="ucell"><div class="u-line1"><span class="uphone">17607239024</span><span class="unick">施昌盛</span></div><div class="u-line2"><span class="uplan">内部测试套餐</span><span class="uexp internal">到期 长期有效</span><span class="ucred">剩余 9,999 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>1688 选品专家</b></td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-send">开始查询</span></td><td class="qtext">技能「供应商分析」发起对话</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-17 17:20</td><td><div class="ucell"><div class="u-line1"><span class="uphone">15088378214</span><span class="unick">Fiona</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-25（剩 7 天）</span><span class="ucred">剩余 412 积分</span></div></div></td><td><span class="dir-tag dir-mcp" title="使用方向：MCP 用户">MCP 用户</span></td><td><b>OZON 选品专家</b></td><td><span class="plat-tag">OZON</span></td><td><span class="evt-tag evt-aux">点「立即使用」</span></td><td class="qtext">从专家卡片进入</td><td><span class="stt-ok">成功</span></td></tr>
            <tr><td>12-17 16:55</td><td><div class="ucell"><div class="u-line1"><span class="uphone">13722107654</span><span class="unick">栗子喵</span></div><div class="u-line2"><span class="uplan">专业版</span><span class="uexp soon">到期 2026-12-31（剩 13 天）</span><span class="ucred">剩余 1,265 积分</span></div></div></td><td><span class="dir-tag dir-agent-mcp" title="使用方向：Agent + MCP 用户">Agent + MCP 用户</span></td><td><b>1688 选品专家</b></td><td><span class="plat-tag">1688</span></td><td><span class="evt-tag evt-dl">点击专家卡片</span></td><td class="qtext">工作台推荐位</td><td><span class="stt-ok">成功</span></td></tr>
          </tbody>
        </table>
        </div>
        <div class="table-foot"><span class="tf-info">近 14 天共 402 次专家触达（点击卡片 402 · 立即使用 193 · 开始查询 217）</span><div class="pager"><span class="pg-total">共 41 页</span><button class="pg-btn" disabled title="首页">«</button><button class="pg-btn" disabled title="上一页">‹</button><button class="pg-num active">1</button><button class="pg-num">2</button><button class="pg-num">3</button><span class="pg-ellipsis">…</span><button class="pg-num">41</button><button class="pg-btn" title="下一页">›</button><button class="pg-btn" title="末页">»</button></div></div>
      </div>
    </div>

    <!-- ⑥ 导出明细 -->
    <div v-if="trackTab === 'rex'" class="table-panel">
      <div class="panel-head"><h3>导出明细 <small class="guide">共 {{ data.exportRows.length }} 次请求</small></h3>
        <span class="guide">点击文件名下载演示文件，点击所属报告查看转化</span>
      </div>
      <div class="table-scroll">
        <table class="tracking-table">
          <thead><tr><th>导出时间</th><th>导出文件名</th><th>导出来源 / 所属报告</th><th>平台 / 专家</th><th>使用方向</th><th>导出人</th><th>条数</th><th>状态</th><th class="ops">操作</th></tr></thead>
          <tbody>
            <tr v-for="r in data.exportRows" :key="r.id" :class="{internal: r.user.internal}">
              <td>{{ r.time.slice(5) }}<small>{{ r.openId || '直接导出' }}</small></td>
              <td><button class="file-link" :class="{ 'is-failed': !r.ok }" :title="r.ok ? `点击下载 ${r.file}` : `导出失败（${r.failReason}），未生成文件`" @click="downloadExport(r)">
                <span class="file-ext" :class="r.ext">{{ r.ext.toUpperCase() }}</span>{{ r.file }}<span v-if="r.ok" class="file-dl">↓</span>
              </button></td>
              <td><span class="evt-tag" :class="r.doc ? 'evt-ex' : 'evt-aux'">{{ r.source }}</span>
                <small v-if="r.doc"><button class="file-link" @click="locate('rdl', r.doc)">{{ r.doc.report.name }}</button></small>
              </td>
              <td>{{ r.platform }}<small>{{ r.expert }}</small></td>
              <td><span class="dir-tag" :class="dirClass(r.user.id)" :title="`使用方向：${dirLabel(r.user.id)}`">{{ dirLabel(r.user.id) }}</span></td>
              <td><TrackingUserCell :user="r.user" /></td>
              <td>{{ r.count }} 条</td>
              <td><span :class="r.ok ? 'stt-ok' : 'stt-fail'">{{ r.ok ? '成功' : '失败' }}</span><small>{{ r.failReason || r.attribution }}</small></td>
              <td class="ops"><button v-if="r.doc" class="link-btn" @click="showTrace(r.doc, r.openId)">行为明细</button>
                <button class="link-btn" @click="openChat(r)">对话明细 ↗</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!data.exportRows.length" class="tracking-empty">暂无符合条件的导出记录，请调整筛选条件。</div>
      <div v-else class="table-foot">成功 {{ successfulExports.length }} 次 · 共 {{ exportedCount }} 条商品 · 失败 {{ data.exportRows.length - successfulExports.length }} 次（失败行展示申请条数）</div>
    </div>

    <!-- 报告行为时间线：不截断用户的完整历史，来源和打开编号可核对到请求。 -->
    <template v-if="traceDoc">
      <div class="drawer-mask show" @click="traceDoc = null"></div>
      <aside class="drawer open report-trace" role="dialog" aria-label="报告行为明细">
        <div class="drawer-head"><h3>报告行为明细</h3><button class="drawer-close" aria-label="关闭行为明细" @click="traceDoc = null">×</button></div>
        <div class="drawer-body">
          <div class="trace-card">
            <button class="file-link" @click="openReport(traceDoc.report)">{{ traceDoc.report.name }} · 预览报告</button>
            <p>{{ traceDoc.id }} · {{ traceDoc.user.nick }} · {{ traceDoc.expert }}</p>
            <div class="trace-links">
              <button class="link-btn" @click="locate('evt', traceDoc)">查看关联事件</button>
              <button class="link-btn" @click="locate('rex', traceDoc)">查看关联导出</button>
              <button class="link-btn" @click="openChat(traceDoc)">对话跳转 ↗</button>
            </div>
          </div>
          <p class="guide">完整历史 · 按时间正序，不受列表日期限制。相同打开编号只计一次转化。</p>
          <ol class="timeline">
            <li v-for="e in timeline" :key="e.id" :class="{highlight: traceOpen && e.openId === traceOpen, failed: e.ok === false}">
              <div><time>{{ e.time.slice(5) }}</time><b>{{ e.label }}</b> {{ phaseText(e) }}</div>
              <div class="trace-meta">{{ [e.source, e.visitId, e.openId, e.requestId].filter(Boolean).join(' · ') }}</div>
              <div>{{ e.note }}</div>
            </li>
          </ol>
        </div>
      </aside>
    </template>

    <!-- ===== 对话内容追溯抽屉 ===== -->
    <div class="drawer-mask" :class="{ show: drawerOpen }" @click="closeDrawer"></div>
    <aside class="drawer" :class="{ open: drawerOpen }">
      <div class="drawer-head"><h3>对话内容追溯</h3><button class="drawer-close" @click="closeDrawer">×</button></div>
      <div class="drawer-body">
        <div class="d-meta">
          <span><b>时间：</b>{{ drawerView.time }}</span>
          <span><b>用户：</b>{{ drawerView.user }}</span>
          <span><b>事件：</b>{{ drawerView.event }}</span>
          <span><b>来源：</b>{{ drawerView.source }}</span>
        </div>
        <div v-if="drawerView.hasFlow" class="d-section">
          <h4>分析过程与结果</h4>
          <div class="d-flow">
            <div class="d-flow-inner">
              <template v-for="(st, si) in drawerView.flowItems" :key="si">
                <div v-if="st.user" class="fd-user-row">
                  <div class="fd-user">{{ st.text }}</div>
                  <button v-if="drawerView.canJump && si === 0" class="dialog-jump-btn" title="新标签页打开前台该用户这次对话，并定位到这条消息" @click="jumpToDialogMessage">对话跳转 ↗</button>
                </div>
                <div v-else class="fd-step"><span class="fd-no">✓</span><div class="fd-body"><b>分析：</b>{{ st.text }}</div></div>
              </template>
              <div v-if="drawerView.aiLines.length" class="fd-result">
                <div class="fr-h">分析结果</div>
                <div v-for="(line, li) in drawerView.aiLines" :key="li">{{ line }}</div>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="d-section">
          <h4>事件说明</h4>
          <div class="d-ai">{{ drawerView.eventText }}</div>
        </div>
        <div v-if="drawerView.timingItems.length" class="d-timebar">
          <div v-for="(tb, ti) in drawerView.timingItems" :key="ti" class="tb">
            <div class="t-label">{{ tb.label }}</div><div class="t-val">{{ tb.value }}</div>
          </div>
        </div>
        <div v-if="drawerView.hasReport" class="d-section">
          <h4>产出报告（可直接预览）</h4>
          <div class="report-card">
            <div class="rc-head"><span class="type-tag type-report">报告</span><span class="rc-title">{{ drawerView.reportName }}</span></div>
            <div style="font-size:11px;color:var(--muted)">{{ drawerView.reportMeta }}</div>
            <div style="font-size:12px;line-height:1.8;margin-top:6px;color:var(--text)">
              <div v-for="(line, li) in drawerView.reportPreview" :key="li">{{ line }}</div>
            </div>
            <div class="rc-actions">
              <button class="rc-btn primary" @click="openReport(drawerReport)">预览报告</button>
              <button class="rc-btn" @click="notify('正式版行为：下载报告原件，演示环境不真实下载')">下载原件</button>
            </div>
          </div>
        </div>
        <div v-if="drawerView.costRows.length" class="d-section">
          <h4>消耗积分明细</h4>
          <table class="cost-table">
            <thead><tr><th>类型 / 模型</th><th>工具</th><th>输入 Token</th><th>倍数</th><th>分摊积分</th><th>成本</th><th>折算金额</th></tr></thead>
            <tbody>
              <tr v-for="(c, ci) in drawerView.costRows" :key="ci"><td v-for="(x, xi) in c" :key="xi">{{ x }}</td></tr>
            </tbody>
          </table>
          <div class="cost-note">合计：{{ drawerView.costTotal }}。口径与「消耗明细」页一致；金额为模型/服务成本折算，非用户扣费。</div>
        </div>
        <div class="d-section">
          <h4>行为链路</h4>
          <div class="d-chain">
            <div v-for="(c, ci) in drawerView.chainItems" :key="ci" :class="c.ok ? 'c-ok' : 'c-no'">{{ c.ok ? '● ' : '○ ' }}{{ c.text }}</div>
          </div>
        </div>
        <div style="text-align:right">
          <button class="btn btn-ghost" @click="closeDrawer">关闭</button>
          <button class="btn btn-primary" @click="goFrontend">到前台查看完整会话 ↗</button>
        </div>
      </div>
    </aside>

    <!-- ===== 报告预览弹窗（仿前台报告样式） ===== -->
    <div v-if="reportView" class="rpt-mask show" @click.self="closeReport">
      <div class="rpt-modal" style="display:flex">
        <div class="rpt-modal-head">
          <span class="rt">{{ reportView.filename }}</span>
          <button class="drawer-close" @click="closeReport">×</button>
        </div>
        <div class="rpt-modal-body">
          <div class="rpt-title">{{ reportView.title }}</div>
          <div class="rpt-sub">{{ reportView.sub }}</div>
          <div class="rpt-tags"><span v-for="(t, ti) in reportView.tags" :key="ti" class="rpt-tag">{{ t }}</span></div>
          <div class="rpt-kpis">
            <div v-for="(k, ki) in reportView.kpis" :key="ki" class="rpt-kpi">
              <div class="rk-label">{{ k[0] }}</div>
              <div class="rk-value">{{ k[1] }}</div>
              <div class="rk-sub">{{ k[2] }}<template v-if="k[3]"><br>{{ k[3] }}</template></div>
            </div>
          </div>
          <div class="rpt-conclusion">
            <div class="rc-h">{{ reportView.conclHead }}</div>
            <div v-for="(t, ti) in reportView.tier" :key="ti" class="rc-tier"><b>{{ t[0] }}</b>：{{ t[1] }}</div>
          </div>
          <div v-if="reportView.rows.length" class="rpt-sec-h">TOP 商品明细（节选 {{ reportView.rows.length }} 行）</div>
          <table v-if="reportView.rows.length" class="rpt-table">
            <thead><tr><th v-for="(c, ci) in reportView.cols" :key="ci">{{ c }}</th></tr></thead>
            <tbody><tr v-for="(r, ri) in reportView.rows" :key="ri"><td v-for="(c, ci) in r" :key="ci">{{ c }}</td></tr></tbody>
          </table>
          <div style="text-align:center;margin-top:18px">
            <button class="btn btn-ghost" @click="closeReport">关闭预览</button>
            <button class="btn btn-primary" @click="notify('正式版行为：下载报告原件，演示环境不真实下载')">下载原件</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 轻提示 ===== -->
    <div class="track-toast" :class="{ show: !!toast }">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
/**
 * 功能埋点（从《功能埋点-后台效果演示.html》移植）：
 * 6 个明细 Tab（事件 / 技能 / MCP / 报告 / 专家 / 导出）+ 筛选条件跨 Tab 沿用回显；
 * 事件明细行可打开「对话内容追溯」抽屉，抽屉内可预览报告原文、查看积分明细与行为链路。
 * 当前为内嵌演示数据，正式版接入真实埋点 API 后替换取数即可。
 */
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { demoRecords, demoReportData, type DemoRecord, type DemoReport } from '@/constants/workbenchDemoData'
import { createExcelBlob } from '@/utils/excel'
import ReportAnalysis from '@/components/ReportAnalysis.vue'
import TrackingUserCell from '@/components/TrackingUserCell.vue'
import { defaults, events, eventTypes, rate, reports, selectTracking, usageDirectionOfUser, type TrackEvent, type ExportRow, type TrackedReport } from '@/constants/reportTracking'

type TrackTabKey = 'evt' | 'skl' | 'mcpd' | 'rdl' | 'exp' | 'rex'
const TRACK_TAB_NAMES: Record<TrackTabKey, string> = {
  evt: '事件明细', skl: '技能明细', mcpd: 'MCP明细', rdl: '报告明细', exp: '专家明细', rex: '导出明细'
}

const trackTab = ref<TrackTabKey>('evt')
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string): void {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2600)
}
onBeforeUnmount(() => { if (toastTimer) clearTimeout(toastTimer) })

const trackFilters = reactive({ ...defaults })
const linkedTab = computed(() => ['evt', 'rdl', 'rex'].includes(trackTab.value))
const focusDoc = computed(() => reports.find(d => d.id === trackFilters.reportId))
const invalidDate = computed(() => !!trackFilters.dateTo && trackFilters.dateFrom > trackFilters.dateTo)
const data = computed(() => selectTracking(trackFilters))
const eventPage = ref(1)
const pageSize = 12
const pageCount = computed(() => Math.ceil(data.value.eventRows.length / pageSize))
const pageEvents = computed(() => data.value.eventRows.slice((eventPage.value - 1) * pageSize, eventPage.value * pageSize))
const successfulExports = computed(() => data.value.exportRows.filter(e => e.ok))
const exportedCount = computed(() => successfulExports.value.reduce((sum, e) => sum + e.count, 0))
const summaryCards = computed(() => {
  if (trackTab.value === 'rex') {
    const rows = data.value.exportRows
    const ok = successfulExports.value.length
    const tables = rows.filter(e => e.doc)
    return [
      ['导出请求', rows.length, '含失败请求'], ['报告内表格下载', tables.length, `成功 ${tables.filter(e => e.ok).length} 次`],
      ['对话内直接导出', rows.length - tables.length, '不计入报告转化'], ['成功导出', ok, `共 ${exportedCount.value} 条商品`],
      ['导出失败', rows.length - ok, '不生成下载文件'], ['导出成功率', rate(ok, rows.length), '成功请求 / 全部请求']
    ] as const
  }
  const rows = linkedTab.value ? data.value.eventRows : events
  const count = (category: string) => rows.filter(e => e.category === category).length
  const downloads = rows.filter(e => e.phase === '结果' && e.ok)
  return [
    [linkedTab.value ? '事件数' : '全部演示事件', rows.length, `活跃用户 ${new Set(rows.map(e => e.user.id)).size} 人`],
    ['对话发送（使用量）', count('对话发送（使用量）'), '仅统计开始查询'], ['历史对话点击', count('历史对话点击'), '仅打开会话不计使用量'],
    ['报告卡片点击', count('报告卡片点击'), `另有自动展开 ${count('自动展开报告')} 次`],
    ['原报告下载', downloads.filter(e => e.category === '原报告下载').length, '仅统计成功返回'],
    ['报告内表格下载', downloads.filter(e => e.category === '报告内表格下载').length, `另有直接导出成功 ${downloads.filter(e => e.category === '对话内直接导出').length} 次`]
  ] as const
})
/** v58 使用方向：行内只读标签（与用户管理同一着色语义），演示数据按用户 ID 确定性判定 */
function dirOf(userId: string): string { return usageDirectionOfUser(userId) }
const DIR_STYLE: Record<string, string> = { 'AGENT_MCP': 'dir-agent-mcp', 'AGENT': 'dir-agent', 'MCP': 'dir-mcp' }
function dirClass(userId: string): string { return DIR_STYLE[dirOf(userId)] || 'dir-none' }
const DIR_LABELS: Record<string, string> = { 'AGENT_MCP': 'Agent + MCP 用户', 'AGENT': 'Agent 用户', 'MCP': 'MCP 用户' }
function dirLabel(userId: string): string { return DIR_LABELS[dirOf(userId)] || '未设置' }
function phaseText(e: TrackEvent) {
  return e.phase === '点击' ? '按钮点击' : e.phase === '结果' ? (e.ok ? '请求成功' : '请求失败') : ''
}
function eventObject(e: TrackEvent) {
  if (e.category === '历史对话点击') return '历史对话'
  if (e.page === '定价页') return '专业版套餐'
  if (e.category === '对话内直接导出') return '对话内表格'
  return e.record.src.split(' → ').pop() || '—'
}
const echoPrefix = ref('当前筛选')
watch(trackFilters, () => { eventPage.value = 1; echoPrefix.value = '当前筛选' }, { flush: 'sync' })
const trackParts = computed<string[]>(() => {
  const f = trackFilters
  const parts: string[] = []
  if (f.userType !== '全部') parts.push('用户类型=' + f.userType)
  if (f.usageDirection !== '全部') parts.push('使用方向=' + f.usageDirection)
  if (trackTab.value === 'evt' && f.eventType !== '全部') parts.push('事件类型=' + f.eventType)
  if (trackTab.value === 'rdl' && f.status !== '全部') parts.push('下载状态=' + f.status)
  if (trackTab.value === 'rdl' && f.source !== '全部') parts.push('查看来源=' + f.source)
  if (trackTab.value === 'rex' && f.exportSource !== '全部') parts.push('导出来源=' + f.exportSource)
  if (f.page !== '全部') parts.push('页面=' + f.page)
  if (f.platform !== '全部') parts.push('平台=' + f.platform)
  if (f.expert !== '全部') parts.push('专家=' + f.expert)
  if (f.user.trim()) parts.push('用户=' + f.user.trim())
  if (f.dateFrom || f.dateTo) parts.push(`日期 ${f.dateFrom || '不限'} ~ ${f.dateTo || '不限'}`)
  return parts
})
const echoBody = computed<string>(() => {
  const parts = trackParts.value
  return parts.length ? parts.join(' · ') : '全部条件'
})

function switchTrackTab(t: TrackTabKey): void {
  const prev = trackTab.value
  trackTab.value = t
  if (prev !== t) {
    echoPrefix.value = `已沿用「${TRACK_TAB_NAMES[prev]}」的筛选条件`
    showToast(`已沿用「${TRACK_TAB_NAMES[prev]}」的筛选条件，正在查询「${TRACK_TAB_NAMES[t]}」`)
  } else {
    echoPrefix.value = '当前筛选'
  }
}
function trackSearch(): void {
  if (invalidDate.value) { showToast('开始日期不能晚于结束日期'); return }
  eventPage.value = 1
  echoPrefix.value = '已按筛选条件查询'
  const parts = trackParts.value
  showToast(`已按「${TRACK_TAB_NAMES[trackTab.value]}」筛选条件查询：${parts.length ? parts.join(' · ') : '全部条件'}`)
}
function trackReset(): void {
  Object.assign(trackFilters, defaults)
  eventPage.value = 1
  echoPrefix.value = '当前筛选'
  showToast('已重置筛选条件')
}

/* ---------- 技能 / 专家使用明细（顶部面板：按名称统计，超出高度上下滚动） ---------- */
interface BreakdownRow { name: string; expert: string; platform: string; count: number; pct: number; color: string }
const BREAKDOWN_PALETTE = ['#0E5E52', '#1F7265', '#3E9084', '#5CA79B', '#7FB9AF', '#9BC8C0']
function withBar(items: Array<{ name: string; expert?: string; platform: string; count: number }>): BreakdownRow[] {
  const max = Math.max(...items.map((it) => it.count))
  return items.map((it, i) => ({
    name: it.name,
    expert: it.expert || '',
    platform: it.platform,
    count: it.count,
    pct: Math.max(4, Math.round((it.count / max) * 100)),
    color: BREAKDOWN_PALETTE[Math.min(i, BREAKDOWN_PALETTE.length - 1)]
  }))
}
/** 技能使用明细：近 14 天按技能名称聚合，合计 310 次（与漏斗「点击『使用技能』310」口径一致） */
const skillBreakdown = withBar([
  { name: '达人带货分析', expert: 'TikTok 选品专家', platform: 'TikTok', count: 86 },
  { name: '图搜寻源', expert: '1688 选品专家', platform: '1688', count: 64 },
  { name: '竞品分析', expert: '亚马逊选品专家', platform: '亚马逊', count: 52 },
  { name: '商品筛选', expert: '亚马逊选品专家', platform: '亚马逊', count: 47 },
  { name: '供应商分析', expert: '1688 选品专家', platform: '1688', count: 31 },
  { name: '店铺诊断', expert: 'OZON 选品专家', platform: 'OZON', count: 18 },
  { name: '热销榜', expert: 'TEMU 选品专家', platform: 'TEMU', count: 12 }
])
/** 专家使用明细：近 14 天按专家名称聚合，合计 402 次（与漏斗「点击专家卡片 402」口径一致） */
const expertBreakdown = withBar([
  { name: 'TikTok 选品专家', platform: 'TikTok', count: 96 },
  { name: '亚马逊选品专家', platform: '亚马逊', count: 84 },
  { name: '1688 选品专家', platform: '1688', count: 72 },
  { name: 'TEMU 选品专家', platform: 'TEMU', count: 61 },
  { name: 'OZON 选品专家', platform: 'OZON', count: 48 },
  { name: '全平台选品总专家', platform: '全平台', count: 41 }
])

/* ---------- 导出明细：导出文件下载 + 跳转前台对话明细 ---------- */
const FRONTEND_CHAT_URL = 'https://www.youweiai.net/agent/draft'
function openChat(item: TrackedReport | ExportRow) {
  const { convId, msgId } = item.record
  if (!convId) { showToast('未关联前台会话'); return }
  const query = new URLSearchParams({ conversationId: convId })
  if (msgId) query.set('msgId', msgId)
  window.open(`${FRONTEND_CHAT_URL}?${query}`, '_blank', 'noopener')
  showToast('已请求新标签页打开对应前台对话')
}
const traceDoc = ref<TrackedReport | null>(null)
const traceOpen = ref('')
const timeline = computed(() => events.filter(e => e.doc?.id === traceDoc.value?.id).reverse())
function showTrace(doc: TrackedReport, openId = '') {
  traceDoc.value = doc
  traceOpen.value = openId
}
function locate(tab: 'evt' | 'rdl' | 'rex', doc: TrackedReport) {
  traceDoc.value = null
  trackFilters.reportId = doc.id
  if (tab === 'evt') trackFilters.eventType = '全部'
  if (tab === 'rdl') { trackFilters.status = '全部'; trackFilters.source = '全部' }
  if (tab === 'rex') trackFilters.exportSource = '全部'
  eventPage.value = 1
  switchTrackTab(tab)
  showToast(`已定位到「${doc.report.name}」的${TRACK_TAB_NAMES[tab]}`)
}

const EXPORT_COLS: Array<{ header: string; width: number; kind?: 'text' | 'integer' | 'money' }> = [
  { header: '序号', width: 8, kind: 'integer' },
  { header: '商品标题', width: 42 },
  { header: '平台', width: 10 },
  { header: '价格（元）', width: 12, kind: 'money' },
  { header: '近30天销量', width: 12, kind: 'integer' },
  { header: '评分', width: 8 },
  { header: '店铺 / 供应商', width: 24 },
  { header: '商品链接', width: 46 }
]
const EXPORT_TITLES: Record<string, string[]> = {
  TEMU: ['宠物自动喂食器 2.5L 智能定时定量', '可折叠宠物航空箱 加厚透气', '猫咪自动饮水机 静音循环', '宠物梳毛神器 一键除浮毛', '狗狗牵引绳套装 防爆冲', '宠物智能恒温窝 冬季保暖', '猫咪瓦楞纸抓板 耐磨加大', '宠物除臭喷雾 生物酶分解'],
  TikTok: ['桌面抽屉收纳盒 透明亚克力', '厨房水槽沥水架 不锈钢伸缩', '真空压缩收纳袋 加厚防漏', '车载后备箱收纳箱 折叠款', '衣柜悬挂式收纳袋 六格', '浴室免打孔置物架 太空铝', '旅行压缩收纳包 防水耐磨', '儿童玩具收纳架 多层落地'],
  亚马逊: ['可调节高度书桌 电动升降 120cm', '人体工学办公椅 网布透气', '宠物自动喂食器 APP 远程控制', '不锈钢保温杯 500ml 车载款', '无线蓝牙降噪耳机 40h 续航', '厨房多功能切菜器 12 件套', '瑜伽垫 加厚防滑 10mm', 'LED 化妆镜 三色调光'],
  '1688': ['高客单价不锈钢保温壶 2L 家用', '轻小件免 EAC 折叠收纳凳', '跨境专供硅胶厨具 12 件套', '源头工厂宠物梳毛刷 OEM', '加厚亚克力桌面收纳盒', '便携折叠露营椅 铝合金', '跨境爆款无线充电宝 10000mAh', '免认证轻小件硅胶折叠水杯'],
  全平台: ['多平台热销便携收纳好物', '跨平台爆款选品合集']
}
function productLink(platform: string, i: number): string {
  if (platform === '亚马逊') return `https://www.amazon.com/dp/DEMO${100000 + i}`
  if (platform === 'TEMU') return `https://www.temu.com/goods.html?goods_id=${600000000 + i}`
  if (platform === 'TikTok') return `https://shop.tiktok.com/view/product/${1000000 + i}`
  if (platform === '1688') return `https://detail.1688.com/offer/${700000000 + i}.html`
  return `https://www.youweiai.net/product/${1000 + i}`
}
/** 按文件名/平台/条数即时生成演示导出数据（列结构与前台导出的商品明细一致） */
function buildExportRows(r: ExportRow): unknown[][] {
  const pool = EXPORT_TITLES[r.platform] || EXPORT_TITLES['全平台']
  const out: unknown[][] = []
  for (let i = 0; i < r.count; i++) {
    const base = pool[i % pool.length]
    const title = i < pool.length ? base : `${base}（${Math.floor(i / pool.length) + 1}）`
    out.push([
      i + 1,
      title,
      r.platform,
      Number((19.9 + ((i * 37) % 480) / 10).toFixed(2)),
      200 + ((i * 53) % 4800),
      (4 + ((i * 7) % 10) / 10).toFixed(1),
      `${r.platform}优选卖家 ${String.fromCharCode(65 + (i % 26))}${(i % 97) + 1}号`,
      productLink(r.platform, i)
    ])
  }
  return out
}
function csvCell(v: unknown): string {
  const s = String(v ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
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
/** 点击导出文件名：演示版按文件名格式（xlsx / csv）与导出条数即时生成文件并触发浏览器下载；失败行提示无文件 */
async function downloadExport(r: ExportRow): Promise<void> {
  if (!r.ok) {
    showToast(`该次导出失败（${r.failReason || '未知原因'}），未生成文件，无法下载`)
    return
  }
  const rows = buildExportRows(r)
  try {
    if (r.ext === 'csv') {
      const lines = [EXPORT_COLS.map((c) => csvCell(c.header)).join(',')]
        .concat(rows.map((row) => row.map(csvCell).join(',')))
      downloadBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), r.file)
    } else {
      const blob = await createExcelBlob(`${r.platform}商品明细`, EXPORT_COLS, rows)
      downloadBlob(blob, r.file)
    }
    showToast(`已开始下载：${r.file}（${r.count} 条）`)
  } catch {
    showToast('生成演示文件失败，请稍后重试')
  }
}

/* ---------- 对话内容追溯抽屉 ---------- */
const drawerOpen = ref(false)
const activeRecord = ref<DemoRecord>(demoRecords[0])
function openDrawer(e: TrackEvent): void {
  const { record: d, user } = e
  const linked = d.convId ? events.filter(item => item.record.convId === d.convId && item.record.msgId === d.msgId && item.user.id === user.id).reverse() : []
  activeRecord.value = {
    ...d, t: e.time.slice(5), u: `${user.internal ? '内部-' : ''}${user.nick}（${user.phone.slice(0, 3)}****${user.phone.slice(-4)}）`,
    e: [e.label, phaseText(e)].filter(Boolean).join(' · '), pg: e.page,
    src: [e.source, e.openId, e.doc ? e.note : d.src].filter(Boolean).join(' · '),
    chain: linked.length ? linked.map(a => `${a.time.slice(5)} ${a.label} ${phaseText(a)} ${a.openId || ''}${a.label === '对话发送' ? ' 使用量 +1' : ''}`) : d.chain
  }
  drawerOpen.value = true
}
function closeDrawer(): void { drawerOpen.value = false }
function goFrontend(): void {
  const { convId } = drawerView.value
  closeDrawer()
  if (convId) {
    window.open(`${FRONTEND_CHAT_URL}?conversationId=${convId}`, '_blank')
    showToast('已在新标签页打开前台完整会话')
  } else {
    ElMessage.info('正式版行为：新标签页打开前台会话深链 https://www.youweiai.net/agent/draft?conversationId=<该会话ID>（该事件无对话内容，无会话可跳转）')
  }
}

/** 抽屉视图模型：模板只读平铺后的字段，避免空值判断散落在模板里 */
const drawerView = computed(() => {
  const d = activeRecord.value
  return {
    time: d.t,
    user: d.u,
    event: d.e,
    source: (d.pg ? d.pg + ' · ' : '') + d.src,
    hasFlow: d.flow.length > 0,
    flowItems: d.flow.map((st) => ({ user: st[0] === '用户', text: st[1] || '' })),
    aiLines: d.ai,
    eventText: d.q,
    /** 有前台会话 ID 才显示「对话跳转」按钮（交互类事件无对话不可跳） */
    canJump: !!d.convId,
    convId: d.convId || '',
    msgId: d.msgId || '',
    timingItems: d.timing
      ? [
          { label: '分析开始', value: d.timing.start.slice(11) },
          { label: '分析结束', value: d.timing.end.slice(11) },
          { label: '总耗时', value: d.timing.dur },
          { label: '消耗积分', value: String(d.timing.credits) }
        ]
      : [],
    hasReport: !!d.report,
    reportName: d.report ? d.report.name : '',
    reportMeta: d.report ? d.report.meta : '',
    reportPreview: d.report ? d.report.preview : [],
    costRows: d.costs,
    costTotal: d.timing ? `${d.timing.credits} 积分（分摊 ${d.timing.credits}，按统一计价折算）` : '',
    chainItems: d.chain.map((l) => ({ ok: /使用量|成功|生成/.test(l), text: l }))
  }
})

/**
 * 「对话跳转」：新标签页打开前台该用户这次对话的深链，并通过 msgId 定位到用户发起这次对话的那条消息。
 * 深链格式（与前台约定）：/agent/draft?conversationId=<会话ID>&msgId=<消息ID>，前台打开后滚动到该消息并高亮。
 */
function jumpToDialogMessage(): void {
  const { convId, msgId } = drawerView.value
  if (!convId) return
  window.open(`${FRONTEND_CHAT_URL}?conversationId=${convId}&msgId=${msgId}`, '_blank')
  showToast(`已在新标签页打开前台对话 ${convId}，并定位到用户发起这次对话的消息`)
}
const drawerReport = computed<DemoReport | null>(() => activeRecord.value.report)

/* ---------- 报告预览弹窗 ---------- */
const activeReport = ref<DemoReport | null>(null)
const reportView = computed(() => {
  const rep = activeReport.value
  if (!rep) return null
  const detail = demoReportData[rep.filename]
  if (!detail) return {
    filename: rep.filename, title: rep.name, sub: rep.meta, tags: [rep.platform, '演示摘要'], kpis: [],
    conclHead: '报告摘要', tier: rep.preview.map((text, i) => [`要点 ${i + 1}`, text]), cols: [], rows: []
  }
  return { filename: rep.filename, ...detail }
})
function openReport(rep: DemoReport | null): void { if (rep) activeReport.value = rep }
function closeReport(): void { activeReport.value = null }
function notify(msg: string): void { ElMessage.info(msg) }
</script>

<style>
.wb-track .tabs{overflow-x:auto}
.wb-track .tabs .tab{white-space:nowrap;padding:9px clamp(10px,1.25vw,22px);margin-bottom:0}
.wb-track .filter-echo,.wb-track .panel-head{flex-wrap:wrap;gap:6px}
.wb-track .guide,.wb-track .tracking-table small{font-size:11px;font-weight:400;color:var(--muted)}
.wb-track .tracking-kpis{grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin-bottom:12px}
.wb-track .tracking-kpis .kpi{padding:12px 13px}
.wb-track .tracking-kpis .k-value{font-variant-numeric:tabular-nums}
.wb-track .tracking-table{white-space:nowrap;font-variant-numeric:tabular-nums}
.wb-track .tracking-table small:not(:empty){display:block;margin-top:4px}
.wb-track .tracking-table small.failure-text,.wb-track .tracking-table small.error{color:#b64635}
.wb-track .tracking-table .qtext{min-width:160px;max-width:260px}
.wb-track .tracking-table td,.wb-track .tracking-table th{padding:10px}
.wb-track .tracking-table tbody tr:nth-child(odd){background:white}
.wb-track .tracking-table tbody tr:hover{background:var(--green-light)}
.wb-track .tracking-table .ops{position:sticky;right:0;background:inherit;box-shadow:-6px 0 9px -7px #26463d55;z-index:2}
.wb-track .tracking-table th.ops{background:#f7faf9}
.wb-track .tracking-table .link-btn{white-space:nowrap}
.wb-track .tracking-empty{padding:38px 16px;text-align:center;color:var(--muted)}
.wb-track .focus-doc{background:white;border:1px solid #bbd4ce;border-radius:6px;padding:3px 6px;color:var(--green);cursor:pointer;font:inherit}
.wb-track .report-trace{max-width:96vw}
.wb-track .trace-card{padding:14px 16px;background:var(--green-light);border-radius:10px;margin-bottom:14px}
.wb-track .trace-card .file-link{font-size:15px}
.wb-track .trace-card p{font-size:12px;margin:7px 0}
.wb-track .trace-links{display:flex;flex-wrap:wrap;gap:10px}
.wb-track .timeline{list-style:none;padding:0 0 0 12px;margin:16px 0;font-size:12px}
.wb-track .timeline li{position:relative;padding:6px 14px 12px;border-left:1px solid #cce0db;line-height:1.65;overflow-wrap:anywhere}
.wb-track .timeline li:before{content:'';position:absolute;left:-5px;top:11px;width:9px;height:9px;border-radius:50%;background:var(--green)}
.wb-track .timeline li.highlight{background:#f1f8f6}
.wb-track .timeline li.failed,.wb-track .timeline li.failed b{color:#af412c}
.wb-track .timeline li.failed:before{background:#af412c}
.wb-track .timeline time,.wb-track .trace-meta{color:var(--muted);font-size:11px;margin-right:10px;font-variant-numeric:tabular-nums}
.wb-track .timeline b{color:var(--green-deep);margin-right:6px}
@media(max-width:1280px){.wb-track .tracking-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:740px){.wb-track .tracking-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
